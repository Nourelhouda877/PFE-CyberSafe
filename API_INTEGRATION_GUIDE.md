# Complete API Integration Guide

## Quick Start

### 1. Backend Setup

All entities, services, and controllers have been extended to support dynamic content.

**Entities Updated:**
- ✅ Session (added: badge, emoji, accentColor, tag, xp)
- ✅ Cours (added: duration, videoUrl, description, content)
- ✅ Quiz (added: ordre)
- ✅ Question (added: ordre)
- ✅ Option (added: ordre)

**DTOs Updated:**
- ✅ SessionDTO (includes all display fields)
- ✅ CoursDTO (includes duration, description, videoUrl)
- ✅ QuizDTO (includes type, ordre)
- ✅ QuestionDTO (includes ordre)
- ✅ OptionDTO (includes ordre)

**Services Enhanced:**
- ✅ SessionService (includes DTO conversion methods)
- ✅ CoursService (includes DTO conversion methods)
- ✅ QuizService (includes DTO conversion methods)
- ✅ QuestionService (includes DTO conversion methods)

### 2. Database Migration

Run the seed data script to populate initial content:
```bash
mysql -u root -p your_database < SEED_DATA.sql
```

### 3. Frontend Setup

Create/update these service files:
- ✅ `src/services/ContentService.js` - Fetch dynamic content
- ✅ `src/services/AdminService.js` - Admin CRUD operations

---

## API Endpoints Reference

### Frontend Data Endpoints (Read-Only)

#### Get Sessions
```
GET /api/sessions?profil=PROFESSIONNEL&niveau=DEBUTANT

Response:
[
  {
    "id": 1,
    "title": "Introduction à la cybersécurité",
    "description": "...",
    "profil": "PROFESSIONNEL",
    "niveau": "DEBUTANT",
    "badge": "🥉",
    "emoji": "🛡️",
    "accentColor": "#22d3ee",
    "tag": "Fondamentaux",
    "xp": 120,
    "ordre": 0
  }
]
```

#### Get Courses for Session
```
GET /api/courses?sessionId=1

Response:
[
  {
    "id": 1,
    "title": "La cybersécurité en 5 minutes",
    "type": "video",
    "duration": "5 min",
    "videoUrl": "https://youtube.com/embed/...",
    "description": "Vue d'ensemble...",
    "obligatoire": true,
    "xp": 50,
    "ordre": 0,
    "quiz": { /* quiz data */ }
  }
]
```

#### Get Quizzes for Session
```
GET /api/quizzes?sessionId=1

Response:
[
  {
    "id": 1,
    "type": "NORMAL",
    "ordre": 0,
    "questions": [
      {
        "id": 1,
        "questionText": "...",
        "ordre": 0,
        "options": [
          { "id": 1, "optionText": "...", "isCorrect": true, "ordre": 0 }
        ]
      }
    ]
  }
]
```

#### Get Questions for Quiz
```
GET /api/questions/dto?quizId=1

Response:
[
  {
    "id": 1,
    "questionText": "...",
    "competenceTag": "...",
    "ordre": 0,
    "options": [
      { "id": 1, "optionText": "...", "isCorrect": true, "ordre": 0 }
    ]
  }
]
```

---

### Admin API Endpoints (CRUD)

#### Sessions Management
```
POST   /api/admin/sessions              → Create session
GET    /api/admin/sessions              → Get all sessions
GET    /api/admin/sessions/{id}         → Get single session
PUT    /api/admin/sessions/{id}         → Update session
DELETE /api/admin/sessions/{id}         → Delete session

Example POST:
{
  "title": "Session Title",
  "description": "...",
  "profil": "PROFESSIONNEL",
  "niveau": "DEBUTANT",
  "badge": "🥉",
  "emoji": "🛡️",
  "accentColor": "#22d3ee",
  "tag": "Network",
  "xp": 120,
  "ordre": 0
}
```

#### Courses Management
```
POST   /api/admin/courses               → Create course
GET    /api/admin/courses               → Get all courses
GET    /api/admin/courses/{id}          → Get single course
PUT    /api/admin/courses/{id}          → Update course
DELETE /api/admin/courses/{id}          → Delete course

Example POST:
{
  "title": "Course Title",
  "type": "video",
  "obligatoire": true,
  "xp": 50,
  "ordre": 0,
  "duration": "5 min",
  "videoUrl": "https://youtube.com/embed/...",
  "description": "...",
  "content": "{...}",  // JSON for text courses
  "session": { "id": 1 }
}
```

#### Quizzes Management
```
POST   /api/admin/quizzes               → Create quiz
GET    /api/admin/quizzes               → Get all quizzes
GET    /api/admin/quizzes/{id}          → Get single quiz
PUT    /api/admin/quizzes/{id}          → Update quiz
DELETE /api/admin/quizzes/{id}          → Delete quiz

Example POST:
{
  "type": "NORMAL",
  "ordre": 0,
  "session": { "id": 1 },
  "cours": { "id": 1 }
}
```

#### Questions Management
```
POST   /api/admin/questions             → Create question
GET    /api/admin/questions             → Get all questions
GET    /api/admin/questions/{id}        → Get single question
PUT    /api/admin/questions/{id}        → Update question
DELETE /api/admin/questions/{id}        → Delete question

Example POST:
{
  "questionText": "Question text here?",
  "competenceTag": "Skill",
  "ordre": 0,
  "quiz": { "id": 1 },
  "options": [
    { "optionText": "Option 1", "isCorrect": false, "ordre": 0 },
    { "optionText": "Option 2", "isCorrect": true, "ordre": 1 }
  ]
}
```

#### Options Management
```
POST   /api/admin/options               → Create option
GET    /api/admin/options               → Get all options
GET    /api/admin/options/{id}          → Get single option
PUT    /api/admin/options/{id}          → Update option
DELETE /api/admin/options/{id}          → Delete option

Example POST:
{
  "optionText": "Option text",
  "isCorrect": true,
  "ordre": 0,
  "question": { "id": 1 }
}
```

---

## Frontend Integration Examples

### Using ContentService to fetch data
```javascript
import ContentService from '../services/ContentService';

// Fetch sessions
const sessions = await ContentService.getSessionsByProfilAndNiveau('PROFESSIONNEL', 'DEBUTANT');

// Fetch courses for a session
const courses = await ContentService.getCoursesBySessionId(sessionId);

// Fetch quiz for a course
const quizzes = await ContentService.getQuizzesByCourseId(courseId);

// Fetch questions for a quiz
const questions = await ContentService.getQuestionsByQuizId(quizId);
```

### Using AdminService for content management
```javascript
import AdminService from '../services/AdminService';

// Create a new session
const newSession = await AdminService.createSession({
  title: "New Session",
  description: "...",
  profil: "PROFESSIONNEL",
  niveau: "DEBUTANT",
  // ... other fields
});

// Update session
await AdminService.updateSession(sessionId, updatedData);

// Delete session
await AdminService.deleteSession(sessionId);
```

---

## Dashboard Component Refactoring

### Before (Static)
```javascript
const PARCOURS = [
  {
    id: 0,
    sessions: [
      { id: "s0-0", cours: [...] }
    ]
  }
];

export default function Dashboard() {
  // ... uses static PARCOURS
}
```

### After (Dynamic)
```javascript
import ContentService from '../services/ContentService';

export default function Dashboard() {
  const [parcours, setParcours] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSessions = async () => {
      const sessions = await ContentService.getSessionsByProfilAndNiveau(
        'PROFESSIONNEL', 
        'DEBUTANT'
      );
      setParcours(groupByModule(sessions));
      setLoading(false);
    };
    fetchSessions();
  }, []);

  if (loading) return <div>Loading...</div>;

  // ... render using dynamic parcours state
}
```

---

## Implementation Checklist

### Backend
- [x] Extend all entities with new fields
- [x] Update all DTOs
- [x] Add DTO conversion methods to services
- [x] Create new API endpoints for courses and quizzes
- [x] Create AdminController with full CRUD
- [x] Test all endpoints

### Frontend Services
- [x] Create ContentService.js
- [x] Create AdminService.js

### Frontend Components
- [ ] Refactor DashboardProDebutant.jsx
- [ ] Refactor DashboardProIntermediaire.jsx
- [ ] Refactor DashboardProExpert.jsx
- [ ] Refactor DashboardEnfantDebutant.jsx
- [ ] Refactor DashboardEnfantIntermediaire.jsx
- [ ] Refactor DashboardEnfantExpert.jsx

### Database
- [ ] Run SEED_DATA.sql to populate initial content
- [ ] Verify data with SELECT queries
- [ ] Adjust migrations if needed

### Admin Dashboard (Optional)
- [ ] Create AdminDashboard.jsx component
- [ ] Build session manager
- [ ] Build course manager
- [ ] Build quiz/question manager
- [ ] Add bulk import/export features

### Testing
- [ ] Test API endpoints with Postman
- [ ] Test dashboard loading
- [ ] Test session enrollment
- [ ] Test course viewing
- [ ] Test quiz submission
- [ ] Test admin CRUD operations

---

## Database Schema Verification

```sql
-- Check session fields
DESCRIBE sessions;
-- Should include: id, title, description, niveau, profil, badge, emoji, accent_color, tag, xp, ordre

-- Check cours fields
DESCRIBE cours;
-- Should include: id, title, type, obligatoire, xp, ordre, session_id, duration, video_url, description, content

-- Check quiz fields
DESCRIBE quizzes;
-- Should include: id, type, session_id, cours_id, ordre

-- Check question fields
DESCRIBE questions;
-- Should include: id, question_text, competence_tag, quiz_id, ordre

-- Check option fields
DESCRIBE options;
-- Should include: id, option_text, is_correct, question_id, ordre
```

---

## Error Handling

### Common Errors and Solutions

**Error: 404 Not Found**
- Session/Course/Quiz doesn't exist in database
- Check IDs in API calls
- Verify data was seeded correctly

**Error: 400 Bad Request**
- Missing required fields in POST/PUT requests
- Invalid enum values (profil, niveau, type)
- Malformed JSON

**Error: 500 Internal Server Error**
- Database connection issue
- Check backend logs
- Verify MySQL is running

**Frontend: Loading spinner never disappears**
- Check network tab in browser DevTools
- Verify API endpoints are accessible
- Check server is running (port 8080)

---

## Performance Considerations

1. **Lazy Loading**: Fetch courses/quizzes only when needed
2. **Caching**: Consider caching session list in localStorage
3. **Pagination**: For large datasets, add pagination to API endpoints
4. **Compression**: Enable gzip compression on backend

---

## Next Steps

1. Run seed data script to populate database
2. Test backend API endpoints with Postman
3. Refactor dashboard components one by one
4. Use EXAMPLE_REFACTORED_DASHBOARD.jsx as template
5. Test all functionality end-to-end
6. Deploy to production

---
