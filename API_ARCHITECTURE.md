# Dynamic Content Architecture - API & Database Design

## Overview
Transform all static dashboard data into dynamic, database-driven content while maintaining 100% UI/UX compatibility.

---

## 1. DATABASE SCHEMA

### Entity Relationships
```
Session (1) ──────→ (N) Cours
  ├─ id (PK)        ├─ id (PK)
  ├─ title          ├─ title
  ├─ description    ├─ type (video|text|game)
  ├─ niveau         ├─ duration
  ├─ profil         ├─ videoUrl (nullable)
  ├─ ordre          ├─ content (nullable, for text)
  └─ (badges)       ├─ obligatoire
                    ├─ xp
                    ├─ ordre
                    └─ session_id (FK)

Session (1) ──────→ (N) Quiz
  └─ (Session)      ├─ id (PK)
                    ├─ type (NORMAL|FINAL)
                    ├─ session_id (FK)
                    ├─ cours_id (FK, nullable for session quiz)
                    ├─ ordre
                    └─ questions list

Quiz (1) ──────→ (N) Question
  └─ (Quiz)         ├─ id (PK)
                    ├─ questionText
                    ├─ competenceTag
                    ├─ order
                    ├─ quiz_id (FK)
                    └─ options list

Question (1) ──────→ (N) Option
  └─ (Question)     ├─ id (PK)
                    ├─ text
                    ├─ isCorrect
                    ├─ ordre
                    └─ question_id (FK)
```

### Key Fields to Add to Existing Entities

**Session:**
- `badge` (String) - emoji badge (🥉|🥈|🥇|⭐)
- `module_id` (Long, FK) - reference to module/category
- `emoji` (String) - module emoji
- `accent_color` (String) - hex color code
- `tag` (String) - category tag

**Cours:**
- `duration` (String) - "5 min", "7 min", etc.
- `videoUrl` (String, nullable) - YouTube URL for videos
- `description` (String) - detailed course description
- `content` (JSON/TEXT, nullable) - structured content for text courses
- `obligatoire` (Boolean)

**Quiz:**
- `ordre` (Integer) - display order
- `type` (Enum: NORMAL|FINAL) - quiz type

**Question:**
- `order` (Integer) - question order in quiz

---

## 2. API ENDPOINTS

### Frontend Data Endpoints (Dashboard)

```
GET /api/sessions?profil=PROFESSIONNEL&niveau=INTERMEDIAIRE
Response:
[
  {
    id: 1,
    title: "Sécurité des réseaux",
    emoji: "🌐",
    badge: "🥉",  
    accent_color: "#22d3ee",
    tag: "Network",
    xp: 120,
    description: "...",
    order: 0
  }
]

GET /api/courses?sessionId=1
Response:
[
  {
    id: 1,
    title: "TCP/IP et modèle OSI",
    type: "video",
    duration: "7 min",
    videoUrl: "https://youtube.com/embed/...",
    description: "...",
    obligatoire: true,
    order: 0
  }
]

GET /api/quizzes?sessionId=1&coursId=1
Response:
[
  {
    id: 1,
    type: "NORMAL",
    order: 0,
    questions: [
      {
        id: 1,
        questionText: "...",
        order: 0,
        options: [
          { id: 1, text: "Option 1", isCorrect: false },
          { id: 2, text: "Option 2", isCorrect: true }
        ]
      }
    ]
  }
]

GET /api/questions?quizId=1
Response:
[
  {
    id: 1,
    questionText: "...",
    order: 0,
    options: [...]
  }
]
```

### Admin Management Endpoints

```
# Sessions
POST /api/admin/sessions
{
  title: "...",
  description: "...",
  niveau: "INTERMEDIAIRE",
  profil: "PROFESSIONNEL",
  badge: "🥉",
  emoji: "🌐",
  accent_color: "#22d3ee",
  tag: "Network",
  xp: 120,
  ordre: 0
}

PUT /api/admin/sessions/{id}
DELETE /api/admin/sessions/{id}
GET /api/admin/sessions (all sessions)

# Courses
POST /api/admin/courses
{
  title: "...",
  type: "video|text|game",
  duration: "7 min",
  videoUrl: "...",  
  description: "...",
  content: {...JSON structure...},
  obligatoire: true,
  xp: 50,
  ordre: 0,
  session_id: 1
}

PUT /api/admin/courses/{id}
DELETE /api/admin/courses/{id}

# Quizzes
POST /api/admin/quizzes
{
  type: "NORMAL|FINAL",
  session_id: 1,
  cours_id: 1,
  ordre: 0
}

PUT /api/admin/quizzes/{id}
DELETE /api/admin/quizzes/{id}

# Questions
POST /api/admin/questions
{
  questionText: "...",
  competenceTag: "...",
  quiz_id: 1,
  ordre: 0,
  options: [
    { text: "Option 1", isCorrect: false },
    { text: "Option 2", isCorrect: true }
  ]
}

PUT /api/admin/questions/{id}
DELETE /api/admin/questions/{id}

# Options
POST /api/admin/options
{
  text: "...",
  isCorrect: true,
  question_id: 1,
  ordre: 0
}

PUT /api/admin/options/{id}
DELETE /api/admin/options/{id}
```

---

## 3. FRONTEND CHANGES

### Data Fetching Pattern

**Before (Static):**
```javascript
const PARCOURS = [
  {
    id: 0,
    sessions: [{
      id: "s0-0",
      cours: [...]
    }]
  }
];
```

**After (Dynamic):**
```javascript
const [sessions, setSessions] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);

useEffect(() => {
  axios.get('/api/sessions', {
    params: { profil: 'PROFESSIONNEL', niveau: 'INTERMEDIAIRE' }
  })
    .then(res => setSessions(res.data))
    .catch(err => setError(err))
    .finally(() => setLoading(false));
}, []);
```

### Service Layer

**LearningService.js** - Add methods:
```javascript
// Fetch sessions for a profile and level
getSessionsByProfilAndNiveau(profil, niveau)

// Fetch courses for a session
getCoursesBySession(sessionId)

// Fetch quizzes for a session/course
getQuizzesBySession(sessionId, coursId?)

// Fetch questions for a quiz
getQuestionsByQuiz(quizId)
```

**AdminService.js** - New service:
```javascript
// Create/Update/Delete sessions
createSession(sessionData)
updateSession(id, sessionData)
deleteSession(id)

// Create/Update/Delete courses
createCourse(courseData)
updateCourse(id, courseData)
deleteCourse(id)

// Similar for quizzes and questions
```

---

## 4. ADMIN DASHBOARD FEATURES

### Components
- Session Manager (List, Create, Edit, Delete)
- Course Manager (List, Create, Edit, Delete with rich text)
- Quiz Manager (List, Create, Edit, Delete)
- Question Manager (Embedded in Quiz)
- Content Preview (Preview before publish)
- Data Import/Export (Seed initial data)

### Layout
```
AdminDashboard
├─ Sidebar (Navigation)
├─ Sessions Panel
│   ├─ Session List
│   ├─ Create/Edit Form
│   └─ Bulk Actions
├─ Courses Panel
│   ├─ Course List (by session)
│   ├─ Create/Edit Form (with video embed)
│   └─ Content Editor
├─ Quizzes Panel
│   ├─ Quiz List
│   ├─ Create/Edit Form
│   └─ Question Builder
└─ Settings
    ├─ Data Import
    └─ Data Export
```

---

## 5. IMPLEMENTATION STEPS

### Phase 1: Backend Enhancement
1. Add missing fields to entities (badges, emoji, colors, URLs)
2. Create DTOs for API responses
3. Create service methods for fetching data
4. Create API controllers for frontend endpoints
5. Create Admin API endpoints with CRUD operations

### Phase 2: Frontend Refactoring
1. Create services for data fetching
2. Update dashboard components to use useEffect + axios
3. Add loading/error states
4. Replace static PARCOURS with dynamic data
5. Maintain all existing functions and UI

### Phase 3: Admin Dashboard
1. Create admin layout component
2. Build session manager
3. Build course manager
4. Build quiz/question manager
5. Add data import/export

### Phase 4: Migration
1. Create data migration scripts (SQL)
2. Seed database with existing content
3. Test all endpoints
4. Test dashboard integration
5. Validate UI remains unchanged

---

## 6. DATA VALIDATION & ERROR HANDLING

### Frontend
- Loading states during API calls
- Error messages for failed requests
- Fallback UI for missing data
- Retry mechanisms

### Backend
- Input validation (JSR-303)
- Proper HTTP status codes
- Descriptive error messages
- Transaction management

---

## 7. BACKWARDS COMPATIBILITY

- All existing functions preserved
- All existing props maintained
- Same component structure
- Same styling/CSS
- Same user experience

---

## 8. TIMELINE

| Phase | Duration | Status |
|-------|----------|--------|
| Phase 1 (Backend) | 2-3 days | TODO |
| Phase 2 (Frontend) | 3-4 days | TODO |
| Phase 3 (Admin) | 2-3 days | TODO |
| Phase 4 (Migration) | 1-2 days | TODO |
| Testing | 1-2 days | TODO |
| **Total** | **9-14 days** | **TODO** |

---
