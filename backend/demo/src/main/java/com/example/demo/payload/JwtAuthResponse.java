package com.example.demo.payload;

public class JwtAuthResponse {
    private String accessToken;
    private String tokenType = "Bearer";
    private String userLevel;
    private String userProfil;
    private String userRole;

    // ✅ Constructeur complet (utilisé par login)
    public JwtAuthResponse(String accessToken, String userLevel, String userProfil, String userRole) {
        this.accessToken = accessToken;
        this.userLevel   = userLevel;
        this.userProfil  = userProfil;
        this.userRole    = userRole;
    }

    // ✅ Constructeur minimal (utilisé par register) — était manquant → 500
    public JwtAuthResponse(String accessToken) {
        this.accessToken = accessToken;
    }

    public String getAccessToken() { return accessToken; }
    public void setAccessToken(String accessToken) { this.accessToken = accessToken; }
    public String getTokenType() { return tokenType; }
    public void setTokenType(String tokenType) { this.tokenType = tokenType; }
    public String getUserLevel() { return userLevel; }
    public void setUserLevel(String userLevel) { this.userLevel = userLevel; }
    public String getUserProfil() { return userProfil; }
    public void setUserProfil(String userProfil) { this.userProfil = userProfil; }
    public String getUserRole() { return userRole; }
    public void setUserRole(String userRole) { this.userRole = userRole; }
}
