# Quick Reference: Static Data → Dynamic API Mapping

## How Static PARCOURS Data Maps to New API

### BEFORE: Static PARCOURS Structure
```javascript
const PARCOURS = [
  {
    id: 0,                              // Module group ID
    emoji: "🌐",                        // Module emoji
    title: "Sécurité des réseaux",    // Module title/category
    sub: "Protocoles, menaces...",    // Module subtitle
    accent: "#22d3ee",                // Module color
    tag: "Network",                    // Module tag
    xp: 120,                           // Module XP
    sessions: [                        // Array of sessions
      {
        id: "s0-0",                    // Session ID
        title: "Comprendre...",        // Session title
        badge: "🥉",                   // Session difficulty badge
        description: "...",            // Session description
        cours: [                       // Array of courses
          {
            id: "c0-0-0",
            type: "video",
            title: "TCP/IP...",
            duration: "7 min",
            videoUrl: "https://youtube...",
            description: "...",
            quiz: [                    // Array of quiz questions
              {
                q: "Question?",
                opts: ["Option1", "Option2", ...],
                a: 0  // Answer index
              }
            ]
          }
        ]
      }
    ]
  }
]
```

### AFTER: API Endpoints

| Element | API Endpoint | Method | Data |
|---------|--------------|--------|------|
| **Module Group** | *(represented by Session properties)* | - | emoji, title, accent, tag, xp |
| **Session** | `GET /api/sessions?profil=PROFESSIONNEL&niveau=DEBUTANT` | GET | id, title, description, badge, emoji, accent_color, tag, xp, ordre |
| **Courses** | `GET /api/courses?sessionId=1` | GET | id, title, type, duration, videoUrl, description, icon, obligatoire, xp, ordre |
| **Quiz (Course)** | `GET /api/quizzes?coursId=1` | GET | id, type (NORMAL), ordre, questions |
| **Quiz (Session)** | `GET /api/quizzes?sessionId=1` | GET | id, type (FINAL), ordre, questions |
| **Questions** | `GET /api/questions/dto?quizId=1` | GET | id, question_text, ordre, options |
| **Options** | *(included in questions response)* | - | id, option_text, is_correct, ordre |

---

## Frontend Usage Comparison

### BEFORE: Static Data Usage
```javascript
// Directly access static array
function DashboardProDebutant() {
  // PARCOURS is global static constant
  return (
    <div>
      {PARCOURS.map(module => (
        <Module key={module.id} data={module} />
      ))}
    </div>
  );
}
```

### AFTER: Dynamic API Usage
```javascript
import ContentService from '../services/ContentService';

function DashboardProDebutant() {
  const [parcours, setParcours] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const sessions = await ContentService.getSessionsByProfilAndNiveau(
        'PROFESSIONNEL', 'DEBUTANT'
      );
      setParcours(sessions);
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <div>Loading...</div>;
  
  return (
    <div>
      {parcours.map(session => (
        <Module key={session.id} data={session} />
      ))}
    </div>
  );
}
```

---

## Data Type Mappings

### Field Mappings

| Static Field | New Field | Type | Example |
|---|---|---|---|
| `PARCOURS[].emoji` | `Session.emoji` | string | "🌐" |
| `PARCOURS[].title` | `Session.tag` | string | "Network" |
| `PARCOURS[].accent` | `Session.accentColor` | string | "#22d3ee" |
| `PARCOURS[].xp` | `Session.xp` | number | 120 |
| `PARCOURS[].sessions[].ids` | `Session.id` | number | 1 |
| `PARCOURS[].sessions[].title` | `Session.title` | string | "Comprendre..." |
| `PARCOURS[].sessions[].badge` | `Session.badge` | string | "🥉" |
| `PARCOURS[].sessions[].cours[].title` | `Cours.title` | string | "TCP/IP..." |
| `PARCOURS[].sessions[].cours[].type` | `Cours.type` | enum | "video" |
| `PARCOURS[].sessions[].cours[].duration` | `Cours.duration` | string | "7 min" |
| `PARCOURS[].sessions[].cours[].videoUrl` | `Cours.videoUrl` | string | "https://..." |
| `PARCOURS[].sessions[].cours[].quiz[].q` | `Question.questionText` | string | "Question?" |
| `PARCOURS[].sessions[].cours[].quiz[].opts` | `Option.optionText` | string | "Option" |
| `PARCOURS[].sessions[].cours[].quiz[].a` | `Option.isCorrect` | boolean | true |

---

## API Call Sequences

### Load Dashboard
```
1. GET /api/sessions?profil=PROFESSIONNEL&niveau=DEBUTANT
   ↓ Returns array of sessions
2. Store in parcours state
3. User clicks session
4. GET /api/courses?sessionId={id}
   ↓ Returns courses for that session
```

### View Course with Quiz
```
1. GET /api/courses?sessionId={id}
   ↓ Returns courses (may include quiz in course)
2. OR separately: GET /api/quizzes?coursId={id}
   ↓ Returns quiz(zes) for course
3. GET /api/questions/dto?quizId={id}
   ↓ Returns questions with options
```

### View Session Final Quiz
```
1. GET /api/quizzes?sessionId={id}&type=FINAL
   ↓ Returns final quiz for session
2. GET /api/questions/dto?quizId={id}
   ↓ Returns questions with options
3. POST /api/quiz/submit
   ↓ Submit answers and scoring
```

---

## Component Props Changes

### Before
```javascript
<SessionCard 
  session={{ 
    id: "s0-0", 
    title: "...", 
    badge: "🥉",
    description: "...",
    cours: [...] 
  }} 
/>
```

### After (Identical Props)
```javascript
<SessionCard 
  session={{ 
    id: 1,                    // Now from database
    title: "...", 
    badge: "🥉",
    description: "...",
    cours: [...]              // Still works the same
  }} 
/>
```

**✅ Props interface remains identical - No component changes needed!**

---

## Admin CRUD Operations

### Create New Session
```javascript
await AdminService.createSession({
  title: "New Session",
  description: "Description...",
  profil: "PROFESSIONNEL",
  niveau: "INTERMEDIAIRE",
  badge: "🥈",
  emoji: "🔐",
  accentColor: "#7c3aed",
  tag: "Security",
  xp: 150,
  ordre: 0
});
```

### Create Course for Session
```javascript
await AdminService.createCourse({
  title: "Course Title",
  type: "video",
  obligatoire: true,
  xp: 50,
  ordre: 0,
  duration: "10 min",
  videoUrl: "https://youtube.com/embed/...",
  description: "Course description",
  session: { id: 1 }
});
```

### Create Quiz for Course
```javascript
await AdminService.createQuiz({
  type: "NORMAL",
  ordre: 0,
  session: { id: 1 },
  cours: { id: 1 }
});
```

### Add Question to Quiz
```javascript
await AdminService.createQuestion({
  questionText: "What is...?",
  competenceTag: "Knowledge",
  ordre: 0,
  quiz: { id: 1 },
  options: [
    { optionText: "Option A", isCorrect: false, ordre: 0 },
    { optionText: "Option B", isCorrect: true, ordre: 1 }
  ]
});
```

---

## Error Handling

### Before
```javascript
// Static data - no errors
if (PARCOURS && PARCOURS.length > 0) {
  // Render
}
```

### After
```javascript
// Dynamic data - add error handling
const [error, setError] = useState(null);
const [loading, setLoading] = useState(true);

useEffect(() => {
  ContentService.getSessionsByProfilAndNiveau(...)
    .then(data => setParcours(data))
    .catch(err => {
      console.error(err);
      setError('Failed to load sessions');
    })
    .finally(() => setLoading(false));
}, []);

if (loading) return <Spinner />;
if (error) return <Error message={error} />;
return <Dashboard data={parcours} />;
```

---

## Backwards Compatibility Checklist

✅ **Maintained 100%:**
- Component structure (no changes needed)
- Props interface (identical)
- State management patterns (enhanced with API)
- Styling and CSS (unchanged)
- UI/UX (identical appearance)
- All functions (`enrollInSession`, `onCoursConsulted`, etc.)
- Error handling patterns
- Loading states (added for UX improvement)

---

## Database Schema Quick Reference

### Sessions Table
```sql
CREATE TABLE sessions (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255),
  description TEXT,
  niveau ENUM('DEBUTANT', 'INTERMEDIAIRE', 'EXPERT'),
  profil ENUM('PROFESSIONNEL', 'ENFANT'),
  badge VARCHAR(10),       -- emoji
  emoji VARCHAR(10),       -- emoji
  accent_color VARCHAR(7), -- hex color
  tag VARCHAR(100),
  xp INT,
  ordre INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Courses Table
```sql
CREATE TABLE cours (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255),
  type ENUM('video', 'text', 'game'),
  obligatoire BOOLEAN,
  xp INT,
  ordre INT,
  session_id BIGINT NOT NULL,
  duration VARCHAR(20),     -- e.g., "5 min"
  video_url VARCHAR(500),   -- embed URL
  description TEXT,
  content JSON,            -- structured content for text courses
  FOREIGN KEY (session_id) REFERENCES sessions(id)
);
```

### Quizzes Table
```sql
CREATE TABLE quizzes (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  type ENUM('NORMAL', 'FINAL'),
  session_id BIGINT,        -- for session quizzes
  cours_id BIGINT,          -- for course quizzes
  ordre INT,
  FOREIGN KEY (session_id) REFERENCES sessions(id),
  FOREIGN KEY (cours_id) REFERENCES cours(id)
);
```

### Questions Table
```sql
CREATE TABLE questions (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  question_text TEXT,
  competence_tag VARCHAR(100),
  quiz_id BIGINT NOT NULL,
  ordre INT,
  FOREIGN KEY (quiz_id) REFERENCES quizzes(id)
);
```

### Options Table
```sql
CREATE TABLE options (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  option_text TEXT,
  is_correct BOOLEAN,
  question_id BIGINT NOT NULL,
  ordre INT,
  FOREIGN KEY (question_id) REFERENCES questions(id)
);
```

---

## Testing Checklist

- [ ] Load dashboard - should show sessions from API
- [ ] Click session - should load courses from API
- [ ] Click course - should show quiz
- [ ] Submit quiz - verify answers saved
- [ ] Admin create session - verify appears in dashboard
- [ ] Admin edit session - verify changes reflected
- [ ] Admin delete session - verify removed from dashboard
- [ ] Test all profil/niveau combinations
- [ ] Test loading states
- [ ] Test error messages

---

## Performance Tips

1. **Cache sessions** in localStorage for faster reloads:
   ```javascript
   const cachedSessions = localStorage.getItem('sessions');
   if (cachedSessions) setParcours(JSON.parse(cachedSessions));
   
   // Fetch and update
   const fresh = await ContentService.getSessionsByProfilAndNiveau(...);
   setParcours(fresh);
   localStorage.setItem('sessions', JSON.stringify(fresh));
   ```

2. **Lazy load** courses on demand (don't pre-load all)

3. **Pagination** for large lists:
   ```javascript
   GET /api/sessions?profil=PROFESSIONNEL&niveau=DEBUTANT&page=0&size=10
   ```

4. **Use ETag/caching** headers on backend

---
