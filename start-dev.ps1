================================================================
#  start-dev.ps1  -  Lance ngrok + Backend Spring Boot + Frontend
#  Usage : .\start-dev.ps1
# ================================================================

$BACKEND_PORT  = 8686
$FRONTEND_PORT = 5173
$ScriptDir     = Split-Path -Parent $MyInvocation.MyCommand.Path
$FrontendEnv   = "$ScriptDir\frontend\frontend\.env"
$BackendProps  = "$ScriptDir\backend\backend\demo\src\main\resources\application.properties"

function Log  { param($msg) Write-Host "[start-dev] $msg" -ForegroundColor Cyan   }
function Ok   { param($msg) Write-Host "[OK] $msg"        -ForegroundColor Green  }
function Warn { param($msg) Write-Host "[!]  $msg"        -ForegroundColor Yellow }
function Err  { param($msg) Write-Host "[ERR] $msg"       -ForegroundColor Red; exit 1 }

# -- Verifications --
if (-not (Get-Command ngrok -ErrorAction SilentlyContinue)) { Err "ngrok non trouve." }
if (-not (Get-Command java  -ErrorAction SilentlyContinue)) { Err "Java non trouve."  }
if (-not (Get-Command npm   -ErrorAction SilentlyContinue)) { Err "npm non trouve."   }

# -- Config ngrok temporaire --
$NgrokConfig = @"
version: "3"
tunnels:
  backend:
    addr: $BACKEND_PORT
    proto: http
  frontend:
    addr: $FRONTEND_PORT
    proto: http
"@
$NgrokConfigPath = "$env:TEMP\ngrok-tunnels.yml"
$NgrokConfig | Set-Content $NgrokConfigPath -Encoding UTF8

# Tuer anciens ngrok
Get-Process -Name ngrok -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 1

# -- Demarrer ngrok --
Log "Demarrage de ngrok..."
$NgrokProc = Start-Process -FilePath "ngrok" `
    -ArgumentList "start --config=`"$NgrokConfigPath`" --all" `
    -PassThru -WindowStyle Hidden

Ok "ngrok lance (PID: $($NgrokProc.Id))"

# Attendre API ngrok
Log "Attente de l'API ngrok..."
$maxWait = 20
$waited  = 0
$ready   = $false
do {
    Start-Sleep -Seconds 1
    $waited++
    try {
        $r = Invoke-RestMethod "http://localhost:4040/api/tunnels" -ErrorAction Stop
        $ready = $true
    } catch {
        $ready = $false
    }
} while (-not $ready -and $waited -lt $maxWait)

if (-not $ready) { Err "ngrok n'a pas demarre dans les temps." }

# -- Extraire les URLs --
$tunnels     = (Invoke-RestMethod "http://localhost:4040/api/tunnels").tunnels
$BackendUrl  = ($tunnels | Where-Object { $_.config.addr -match $BACKEND_PORT  -and $_.proto -eq "https" }).public_url
$FrontendUrl = ($tunnels | Where-Object { $_.config.addr -match $FRONTEND_PORT -and $_.proto -eq "https" }).public_url

if (-not $BackendUrl)  { Err "URL ngrok backend introuvable."  }
if (-not $FrontendUrl) { Err "URL ngrok frontend introuvable." }

Ok "Backend  -> $BackendUrl"
Ok "Frontend -> $FrontendUrl"

# -- Ecrire .env frontend --
@"
VITE_API_BASE_URL=$BackendUrl
VITE_FRONTEND_URL=$FrontendUrl
"@ | Set-Content $FrontendEnv -Encoding UTF8
Ok ".env frontend mis a jour"

# -- Mettre a jour application.properties --
if (Test-Path $BackendProps) {
    $content = Get-Content $BackendProps -Raw -Encoding UTF8
    $content = $content -replace "(?m)^app\.frontend\.url=.*$", "app.frontend.url=$FrontendUrl"

    $ngrokBlock = "`napp.ngrok.backend.url=$BackendUrl`napp.ngrok.frontend.url=$FrontendUrl`n"

    if ($content -match "app\.ngrok\.backend\.url") {
        $content = $content -replace "(?m)^app\.ngrok\.backend\.url=.*$", "app.ngrok.backend.url=$BackendUrl"
        $content = $content -replace "(?m)^app\.ngrok\.frontend\.url=.*$", "app.ngrok.frontend.url=$FrontendUrl"
    } else {
        $content += $ngrokBlock
    }

    $content | Set-Content $BackendProps -Encoding UTF8 -NoNewline
    Ok "application.properties mis a jour"
}

# -- Demarrer le backend --
$BackendDir = "$ScriptDir\backend\backend\demo"
Log "Demarrage du backend Spring Boot..."
$BackendProc = Start-Process -FilePath "cmd" `
    -ArgumentList "/c mvnw.cmd spring-boot:run" `
    -WorkingDirectory $BackendDir -PassThru -WindowStyle Normal
Ok "Backend lance (PID: $($BackendProc.Id))"

# -- Demarrer le frontend --
$FrontendDir = "$ScriptDir\frontend\frontend"
Log "Demarrage du frontend Vite..."
$FrontendProc = Start-Process -FilePath "cmd" `
    -ArgumentList "/c npm run dev" `
    -WorkingDirectory $FrontendDir -PassThru -WindowStyle Normal
Ok "Frontend lance (PID: $($FrontendProc.Id))"

# -- Resume --
Write-Host ""
Write-Host "================================================" -ForegroundColor Green
Write-Host "  Environnement de dev demarre avec succes !"    -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Write-Host "  Backend  (HTTPS public) : $BackendUrl"         -ForegroundColor Cyan
Write-Host "  Frontend (HTTPS public) : $FrontendUrl"        -ForegroundColor Cyan
Write-Host "  Backend  (local)        : http://localhost:$BACKEND_PORT"  -ForegroundColor Yellow
Write-Host "  Frontend (local)        : http://localhost:$FRONTEND_PORT" -ForegroundColor Yellow
Write-Host "  ngrok dashboard         : http://localhost:4040"           -ForegroundColor Yellow
Write-Host "================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Appuyez sur Entree pour tout arreter..." -ForegroundColor Yellow
Read-Host

# -- Cleanup --
$BackendProc.Kill()
$FrontendProc.Kill()
$NgrokProc.Kill()

