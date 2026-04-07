# 🚀 QUICK START CHECKLIST

## Phase 1: Database Setup (30 minutes)

### Step 1: Backup existing database
```bash
mysqldump -u root -p your_database > backup.sql
```

### Step 2: Run seed data script
```bash
mysql -u root -p your_database < SEED_DATA.sql
```

### Step 3: Verify data
```sql
-- In MySQL client, run these to verify:
SELECT COUNT(*) FROM sessions;    -- Should show count
SELECT COUNT(*) FROM cours;       -- Should show count
SELECT COUNT(*) FROM quizzes;     -- Should show count
SELECT COUNT(*) FROM questions;   -- Should show count
SELECT COUNT(*) FROM options;     -- Should show count

-- Check specific data
SELECT id, title, profil, niveau FROM sessions LIMIT 5;
SELECT id, title, type, session_id FROM cours LIMIT 5;
```

### Step 4: Expand seed data (RECOMMENDED)
- Edit SEED_DATA.sql to include ALL existing static content
- Or manually insert content via admin panel (after frontend is ready)
- See SEED_DATA.sql for template

---

## Phase 2: Backend Testing (1 hour)

### Step 1: Start backend
```bash
cd backend/demo
./mvnw spring-boot:run
# Or if on Windows:
mvnw.cmd spring-boot:run
```

### Step 2: Test endpoints with Postman

**Test Session Endpoint:**
```
GET http://localhost:8080/api/sessions?profil=PROFESSIONNEL&niveau=DEBUTANT
Status: 200 OK
Response: Array of sessions with all fields
```

**Test Courses Endpoint:**
```
GET http://localhost:8080/api/courses?sessionId=1
Status: 200 OK
Response: Array of courses with duration, videoUrl, description
```

**Test Quizzes Endpoint:**
```
GET http://localhost:8080/api/quizzes?sessionId=1
Status: 200 OK
Response: Array of quizzes with questions and options
```

**Test Questions Endpoint:**
```
GET http://localhost:8080/api/questions/dto?quizId=1
Status: 200 OK
Response: Array of questions with options
```

**Test Admin Endpoints:**
```
POST http://localhost:8080/api/admin/sessions
{
  "title": "Test Session",
  "description": "Description",
  "profil": "PROFESSIONNEL",
  "niveau": "DEBUTANT",
  "badge": "🥉",
  "emoji": "🛡️",
  "accentColor": "#22d3ee",
  "tag": "Test",
  "xp": 100,
  "ordre": 0
}
Status: 201 Created
```

---

## Phase 3: Frontend Services (30 minutes)

### Step 1: Verify ContentService.js exists
```bash
ls frontend/src/services/ContentService.js
# Should exist
```

### Step 2: Verify AdminService.js exists
```bash
ls frontend/src/services/AdminService.js
# Should exist
```

### Step 3: Test in browser console
```javascript
// First, start frontend with: npm start (in frontend directory)

// Then in browser console, test a call:
import ContentService from './services/ContentService';

ContentService.getSessionsByProfilAndNiveau('PROFESSIONNEL', 'DEBUTANT')
  .then(data => console.log('Sessions:', data))
  .catch(err => console.error('Error:', err));
```

---

## Phase 4: Dashboard Refactoring (2-3 days)

### Step 1: Choose first dashboard to refactor
Recommended order (from simplest to most complex):
1. DashboardProDebutant.jsx
2. DashboardProIntermediaire.jsx
3. DashboardProExpert.jsx
4. DashboardEnfantDebutant.jsx
5. DashboardEnfantIntermediaire.jsx
6. DashboardEnfantExpert.jsx

### Step 2: Follow template
Open: `EXAMPLE_REFACTORED_DASHBOARD.jsx`
Copy the pattern exactly:
- Import ContentService
- Add state: parcours, loading, error
- Add useEffect to fetch data
- Keep all rendering logic identical

### Step 3: Test refactored dashboard
```bash
npm start  # in frontend directory
# Test the specific dashboard route
# Verify data loads
# Verify all interactions work
```

### Step 4: Repeat for remaining dashboards
- Copy the pattern from Step 2
- Test each dashboard
- Commit changes

### Step 5: Full integration test
```
1. Login to application
2. Navigate to each dashboard (Pro Beginner, Pro Intermediate, etc.)
3. Verify sessions load from API
4. Click on session → verify courses load
5. Click on course → verify quiz loads
6. Submit quiz → verify scoring works
7. Enroll in session → verify enrollment works
```

---

## Phase 5: Final Testing (1-2 days)

### Test Checklist

#### Dashboard Loading
- [ ] Pro Beginner dashboard loads sessions
- [ ] Pro Intermediate dashboard loads sessions
- [ ] Pro Expert dashboard loads sessions
- [ ] Child Beginner dashboard loads sessions
- [ ] Child Intermediate dashboard loads sessions
- [ ] Child Expert dashboard loads sessions
- [ ] Loading spinner shows while fetching
- [ ] Error message shows on API failure

#### Session Interaction
- [ ] Click session → courses load
- [ ] Loading state appears
- [ ] All courses display
- [ ] Course type icons correct (video, text, game)

#### Quiz & Completion
- [ ] Click course → quiz loads
- [ ] Quiz questions display with options
- [ ] Select answer → option highlights
- [ ] Submit quiz → scoring works
- [ ] Score saved to database
- [ ] Session completion tracked

#### User Flow
- [ ] Login → Dashboard loads
- [ ] Enroll in session → updated in database
- [ ] Complete course → progression saved
- [ ] Submit quiz → results saved
- [ ] Logout → data persists

#### Admin Operations (if admin panel built)
- [ ] Create session → appears in dashboard
- [ ] Edit session → changes reflected
- [ ] Delete session → removed from dashboard
- [ ] Create course → appears in session
- [ ] Create quiz → appears in course
- [ ] Create questions → appear in quiz

#### Edge Cases
- [ ] Empty session list → shows message
- [ ] Failed API call → error message shown
- [ ] No courses → message displayed
- [ ] Invalid session ID → handled gracefully
- [ ] Network timeout → retry option shown

---

## Useful Commands

### Backend
```bash
# Start backend
cd backend/demo && mvnw spring-boot:run

# Build without running
mvnw clean package

# Run tests
mvnw test
```

### Frontend
```bash
# Start frontend
cd frontend && npm start

# Build for production
npm run build

# Run tests
npm test

# Lint check
npm run lint
```

### Database
```bash
# Connect to MySQL
mysql -u root -p

# Show databases
SHOW DATABASES;

# Use specific database
USE your_database;

# Show tables
SHOW TABLES;

# Describe table structure
DESCRIBE sessions;

# Backup database
mysqldump -u root -p your_database > backup.sql

# Restore from backup
mysql -u root -p your_database < backup.sql
```

---

## Troubleshooting

### Issue: API Returns 404
**Solution:**
- Verify backend is running on localhost:8080
- Check endpoint URL spelling
- Verify data exists in database

### Issue: CORS Error in Browser
**Solution:**
- Verify @CrossOrigin annotation on controllers
- Check allowed origins in security config
- Clear browser cache

### Issue: Sessions Load But Courses Don't
**Solution:**
- Verify courses exist in database for session
- Check query `SELECT * FROM cours WHERE session_id = X;`
- Verify session ID is correct

### Issue: Mock Data Doesn't Appear
**Solution:**
- Run SEED_DATA.sql script
- Verify with: `SELECT COUNT(*) FROM sessions;`
- Check data: `SELECT * FROM sessions LIMIT 5;`

### Issue: Frontend Can't Connect to Backend
**Solution:**
- Verify backend running: `curl http://localhost:8080/api/sessions`
- Check console errors in DevTools
- Verify .env or axios configuration
- Try CORS preflight request

### Issue: Quiz Answers Not Saving
**Solution:**
- Verify user is authenticated
- Check UserAnswerController endpoints
- Verify quiz ID and user ID are correct
- Check database permissions

---

## File Decision Tree

### Need to check backend code?
```
backend/demo/src/main/java/com/example/demo/
├── entity/          ← Check here for data models
├── service/         ← Check here for business logic
├── controller/      ← Check here for API endpoints
├── dto/            ← Check here for API response objects
└── repository/     ← Check here for database queries
```

### Need to check frontend code?
```
frontend/src/
├── services/       ← FetchAPI calls (ContentService, AdminService)
├── pages/          ← Dashboard components (DashboardPro*, DashboardEnfant*)
├── components/     ← Reusable UI components
├── hooks/          ← Custom React hooks (useDashboardBDD)
├── context/        ← React context (AuthContext)
├── api/            ← HTTP client config (axios.js)
└── utils/          ← Helper functions (token, validation)
```

### Need to check Documentation?
```
Project Root/
├── API_ARCHITECTURE.md              ← Full schema design
├── API_INTEGRATION_GUIDE.md         ← Endpoint reference
├── QUICK_REFERENCE_API_MAPPING.md   ← Static→Dynamic mapping
├── IMPLEMENTATION_SUMMARY.md        ← Status report
├── EXAMPLE_REFACTORED_DASHBOARD.jsx ← Refactoring template
└── SEED_DATA.sql                    ← Database population
```

---

## Success Criteria

✅ **You've succeeded when:**

1. **Backend:** All API endpoints return correct data
2. **Database:** Data populated and verified
3. **Services:** ContentService and AdminService working
4. **Dashboards:** All 6 dashboards load data from API (not static)
5. **UI:** No visual changes, same layout/styling/interactions
6. **Testing:** All test flows pass (see test checklist)
7. **Admin:** CRUD operations work (optional, can be skipped initially)

---

## Estimated Timeline

- Phase 1 (Database): **30 minutes**
- Phase 2 (Backend Testing): **1 hour**
- Phase 3 (Frontend Services): **30 minutes**
- Phase 4 (Dashboard Refactoring): **2-3 days** (batch work on multiple dashboards)
- Phase 5 (Testing): **1-2 days**

**Total Estimated Time: 4-6 days**

---

## Next Action: Choose Your Path

### Option A: Full Implementation (Recommended)
1. Run SEED_DATA.sql
2. Test all API endpoints
3. Refactor all 6 dashboards
4. Run comprehensive tests
5. Deploy

### Option B: Gradual Implementation
1. Run SEED_DATA.sql
2. Refactor 1-2 dashboards as proof of concept
3. Get stakeholder approval
4. Refactor remaining dashboards
5. Deploy

### Option C: Admin-First Implementation
1. Build admin dashboard first
2. Use it to manage content
3. Then deploy to users
4. No need for seed data if admin adds all content

---

## 💡 Pro Tips

1. **Use Postman**: Test all API endpoints before writing frontend code
2. **Start Small**: Refactor one dashboard, test thoroughly, then scale
3. **Keep Git History**: Commit after each dashboard refactoring
4. **Use Browser DevTools**: Network tab shows all API calls
5. **Check Logs**: Backend logs + browser console show all issues
6. **Document As You Go**: Note any customizations or issues
7. **Test Production-Like**: Use real database, not mock data
8. **Backup Database**: Before running any scripts
9. **Version Your API**: In case you need to support multiple versions
10. **Monitor Performance**: Check load times for large datasets

---

## 🎯 Key Files You'll Touch

### Must Modify (For Refactoring)
1. DashboardProDebutant.jsx
2. DashboardProIntermediaire.jsx
3. DashboardProExpert.jsx
4. DashboardEnfantDebutant.jsx
5. DashboardEnfantIntermediaire.jsx
6. DashboardEnfantExpert.jsx

### Reference (For Copy-Paste)
- EXAMPLE_REFACTORED_DASHBOARD.jsx

### Don't Touch (Already Done)
- All backend files (entities, services, controllers)
- Frontend services (ContentService, AdminService)
- All documentation files

---

Ready to start? ➡️ **Begin with Phase 1: Database Setup**

Questions? Check the relevant documentation file listed above.
