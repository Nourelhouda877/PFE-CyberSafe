# Setup & Integration Instructions

Complete guide for setting up the frontend with backend integration. All files use plain JavaScript (no TypeScript).

## Project Structure

```
frontend/src/
├── components/
│   ├── LoginFormEnhanced.jsx       ✅ Login form with validation
│   ├── RegisterFormEnhanced.jsx    ✅ Registration form with role selection
│   ├── PrivateRoute.jsx            (existing)
│   ├── ProfileIcon.jsx             (existing)
│   └── ...other components
├── pages/
│   ├── ProfileEnhanced.jsx         ✅ User profile with edit capability
│   ├── QuizEnhanced.jsx            ✅ Quiz with timer and scoring
│   └── ...other pages
├── context/
│   └── AuthContext.jsx             ✅ Global authentication state
├── hooks/
│   └── useData.js                  ✅ Custom data fetching hooks
├── services/
│   ├── AuthService.js              ✅ Authentication API calls
│   ├── UserService.js              ✅ User profile management
│   ├── QuizService.js              ✅ Quiz and scoring
│   └── LearningService.js          ✅ Courses and sessions
├── models/
│   └── types.js                    ✅ Enums and factory functions
├── utils/
│   ├── validation.js               ✅ Form validation utilities
│   ├── token.js                    (existing)
│   └── axios.js                    (existing - interceptors)
└── api/
    └── axios.js                    (existing - configured with JWT interceptor)
```

## Installation Steps

### 1. Copy New Files to Project

Copy these files to your frontend project:

```bash
# Services layer
cp -r src/services/AuthService.js frontend/src/services/
cp -r src/services/UserService.js frontend/src/services/
cp -r src/services/QuizService.js frontend/src/services/
cp -r src/services/LearningService.js frontend/src/services/

# Hooks
cp src/hooks/useData.js frontend/src/hooks/

# Context
cp src/context/AuthContext.jsx frontend/src/context/

# Models
cp src/models/types.js frontend/src/models/

# Utilities
cp src/utils/validation.js frontend/src/utils/

# Components (optional - replace existing if you want the enhanced versions)
cp src/components/LoginFormEnhanced.jsx frontend/src/components/
cp src/components/RegisterFormEnhanced.jsx frontend/src/components/
cp src/pages/ProfileEnhanced.jsx frontend/src/pages/
cp src/pages/QuizEnhanced.jsx frontend/src/pages/
```

### 2. Wrap App with AuthProvider

In your `main.jsx` or `App.jsx`, wrap your app with the `AuthProvider`:

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './context/AuthContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);
```

### 3. Update App.jsx Routes

Replace your existing routes with the enhanced versions:

```jsx
import LoginForm from './components/LoginFormEnhanced';
import RegisterForm from './components/RegisterFormEnhanced';
import ProfileEnhanced from './pages/ProfileEnhanced';
import QuizEnhanced from './pages/QuizEnhanced';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginForm />} />
        <Route path="/signup" element={<RegisterForm />} />
        <Route path="/profile" element={<ProfileEnhanced />} />
        <Route path="/quiz" element={<QuizEnhanced />} />
        {/* ... other routes */}
      </Routes>
    </BrowserRouter>
  );
}
```

### 4. Update API Configuration

Verify that `src/api/axios.js` is properly configured with JWT interceptor:

```jsx
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:62242',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add JWT token to headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401 & token refresh
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

## File Reference & Usage

### Service Files

All services export objects with methods for API calls. They handle JWT authentication automatically.

#### AuthService.js
```javascript
// Methods:
AuthService.login({ email, password })           // POST /auth/login
AuthService.register({ email, password, ... })   // POST /auth/register
AuthService.requestPasswordReset(email)           // POST /auth/request-reset
AuthService.verifyResetCode({ email, code })     // POST /auth/verify-code
AuthService.resetPassword(token, { password })   // POST /auth/reset
AuthService.logout()                              // Clears token
AuthService.getToken()                            // Returns JWT token
AuthService.isAuthenticated()                     // Boolean check
```

#### UserService.js
```javascript
// Methods:
UserService.getCurrentUser()                      // GET /api/users/me
UserService.getUserProfile(id)                    // GET /api/users/{id}
UserService.updateProfile(id, data)               // PUT /api/users/{id}
UserService.updateLevel(data)                     // POST /api/users/level
UserService.getAllUsers()                         // GET /api/users
UserService.getUsersByProfilAndNiveau(p, n)      // Filtered list
```

#### QuizService.js
```javascript
// QuizService methods:
QuizService.getChildQuizzes(niveau)               // GET /api/enfant/quiz/{niveau}
QuizService.getProfessionalQuizzes(niveau)        // GET /api/professional/quiz/{niveau}
QuizService.submitChildQuiz(data)                 // POST /api/enfant/quiz/submit
QuizService.submitProfessionalQuiz(data)          // POST /api/professional/quiz/submit
QuizService.getQuizById(id)                       // GET /api/quiz/{id}
QuizService.createQuiz(data)                      // POST /api/quiz

// QuestionService methods:
QuestionService.getQuestionsByQuiz(quizId)       // GET /api/questions/quiz/{id}
QuestionService.createQuestion(data)              // POST /api/questions
// ... CRUD operations

// ScoreService methods:
ScoreService.getScoresByUser(userId)             // GET /api/scores/user/{id}
ScoreService.createScore(data)                    // POST /api/scores
// ... CRUD operations
```

#### LearningService.js
```javascript
// CoursService methods:
CoursService.getAllCours()                        // GET /api/cours
CoursService.getCoursBySession(sessionId)         // GET /api/cours/session/{id}
CoursService.createCours(data)                    // POST /api/cours
// ... CRUD operations

// SessionService methods:
SessionService.getSessionsByProfilAndNiveau(p,n)  // GET /api/sessions/profil/{p}/niveau/{n}
SessionService.getProfessionalDashboardSessions(n) // GET /api/professional/dashboard/{n}
SessionService.createSession(data)                // POST /api/sessions
// ... CRUD operations
```

### Hook Files (useData.js)

Custom hooks for data fetching at component level:

```javascript
// Generic hooks
const { data, loading, error, refetch } = useFetch(asyncFunction, deps);
const { data, loading, error, execute } = useAsync(asyncFunction, immediate);

// Specific hooks
const { data: user, loading, error } = useCurrentUser();
const { data: profile, loading, error } = useUserProfile(userId);
const { quizzes, loading, error } = useQuizzesByLevel(niveau, role);
const { questions, loading, error } = useQuizQuestions(quizId);
const { sessions, loading, error } = useSessionsByProfilAndNiveau(profil, niveau);
const { sessions, loading, error } = useProfessionalDashboard(niveau);
const { courses, loading, error } = useAllCourses();
const { courses, loading, error } = useCoursesBySession(sessionId);
```

### Context & Hooks (AuthContext.jsx)

Global authentication state management:

```javascript
import { useAuth } from '../context/AuthContext';

function MyComponent() {
  const {
    user,                  // Current user object
    userProfile,           // Full profile with quiz count & avg score
    isAuthenticated,       // Boolean
    isLoading,            // During login/register
    error,                // Error message
    successMessage,       // Success message
    login,                // login(request) - async
    register,             // register(request) - async
    logout,               // logout() - void
    refreshUserProfile,   // refreshUserProfile() - async
    clearError,           // clearError() - void
    clearSuccess,         // clearSuccess() - void
  } = useAuth();
}
```

### Validation Utilities (validation.js)

Form validation functions:

```javascript
import { 
  validateEmail,
  validatePasswordStrength,
  validateLoginForm,
  validateRegisterForm,
  validatePasswordResetForm,
  validateProfileForm,
  getFieldError,
  hasFieldError
} from '../utils/validation.js';

// Example:
const validation = validateLoginForm(email, password);
if (!validation.isValid) {
  validation.errors.forEach(err => console.log(err.field, err.message));
}

// Password strength:
const strength = validatePasswordStrength('myPassword123!');
console.log(strength.isValid);     // true/false
console.log(strength.feedback);    // ["At least 8 characters", ...]
```

### Models & Enums (types.js)

Constants for roles, profils, and levels:

```javascript
import { Role, Profil, Niveau, QuizType } from '../models/types.js';

// Enums
Role.ENFANT          // 'ENFANT'
Role.PROFESSIONNEL   // 'PROFESSIONNEL'
Role.ADMIN           // 'ADMIN'

Profil.ENFANT        // 'ENFANT'
Profil.PROFESSIONNEL // 'PROFESSIONNEL'

Niveau.DEBUTANT      // 'DEBUTANT'
Niveau.INTERMEDIAIRE // 'INTERMEDIAIRE'
Niveau.PRO           // 'PRO'

QuizType.CYBERSECURITY // 'CYBERSECURITY'
QuizType.NETWORKING     // 'NETWORKING'

// Factory functions
const user = createUser({
  id: 1,
  email: 'test@example.com',
  nom: 'Dupont',
  prenom: 'Jean',
  age: 25,
  role: Role.ENFANT,
  profil: Profil.ENFANT,
  niveau: Niveau.DEBUTANT
});

const quiz = createQuiz({
  id: 1,
  title: 'Cyber Security Basics',
  description: '...',
  type: QuizType.CYBERSECURITY,
  niveau: Niveau.DEBUTANT
});
```

## Component Integration Examples

### Login Form Usage
```jsx
import LoginForm from './components/LoginFormEnhanced';

<LoginForm />  // Full self-contained login component
```

### Registration Form Usage
```jsx
import RegisterForm from './components/RegisterFormEnhanced';

<RegisterForm />  // Full self-contained registration component
```

### Profile Page Usage
```jsx
import ProfileEnhanced from './pages/ProfileEnhanced';

<ProfileEnhanced />  // Full user profile with edit capability
```

### Quiz Page Usage
```jsx
import QuizEnhanced from './pages/QuizEnhanced';

<QuizEnhanced />  // Full quiz with timer and submission
```

### Custom Component with Hooks
```jsx
import { useCurrentUser } from '../hooks/useData.js';
import { useAuth } from '../context/AuthContext.jsx';

function MyComponent() {
  const { user, isAuthenticated } = useAuth();
  const { data: profile, loading, error } = useCurrentUser();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div>
      <h1>Welcome, {profile?.prenom}!</h1>
      <p>Email: {profile?.email}</p>
      <p>Quiz completed: {profile?.quizCount}</p>
      <p>Average score: {profile?.averageScore}%</p>
    </div>
  );
}
```

## Backend API Requirements

Ensure your Spring Boot backend:

1. **CORS Configuration** - Allow requests from `http://localhost:3000` or `http://localhost:5173`
2. **JWT Support** - Endpoints must validate `Authorization: Bearer <token>` header
3. **Error Handling** - Return proper HTTP status codes:
   - 200: Success
   - 400: Bad request
   - 401: Unauthorized (token invalid/expired)
   - 403: Forbidden (not allowed)
   - 404: Not found
   - 500: Server error

## Troubleshooting

### 401 Unauthorized Errors
- **Problem**: Token is invalid or expired
- **Solution**: User will be automatically redirected to `/login` by the axios interceptor
- **Check**: Verify token is stored in localStorage under key `accessToken`

### CORS Errors
- **Problem**: Browser blocks requests to backend
- **Solution**: Update backend CorsConfig.java:
  ```java
  @Configuration
  public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
      registry.addMapping("/api/**")
              .allowedOrigins("http://localhost:3000", "http://localhost:5173")
              .allowedMethods("GET", "POST", "PUT", "DELETE")
              .allowedHeaders("*");
    }
  }
  ```

### Form Validation Not Working
- **Problem**: Validation utilities not imported correctly
- **Solution**: Ensure import path includes `.js` extension:
  ```jsx
  import { validateLoginForm } from '../utils/validation.js';  // ✅ Correct
  // NOT: import { validateLoginForm } from '../utils/validation';  // ❌ Wrong
  ```

### Components Not Updating After Login
- **Problem**: useAuth hook not returning updated state
- **Solution**: Ensure component is wrapped with AuthProvider in main.jsx

### API Calls Failing with Network Error
- **Problem**: Backend not running or wrong URL
- **Solution**: 
  - Verify backend is running on `http://localhost:62242`
  - Check `src/api/axios.js` baseURL
  - Verify firewall/network allows localhost:62242 access

## File Statistics

| Category | Files | Total Lines |
|----------|-------|-------------|
| Services | 4 files | ~650 lines |
| Hooks | 1 file | ~280 lines |
| Context | 1 file | ~140 lines |
| Components | 2 files | ~800 lines |
| Pages | 2 files | ~700 lines |
| Utilities | 2 files | ~250 lines |
| Models | 1 file | ~100 lines |
| **TOTAL** | **13 files** | **~2,920 lines** |

## Testing Checklist

- [ ] AuthProvider wrapper added to main.jsx
- [ ] All .js imports use correct file extensions
- [ ] Backend running on http://localhost:62242
- [ ] CORS configured on backend
- [ ] Login form redirects to /profile on success
- [ ] Profile page displays user information
- [ ] Quiz page loads questions and timer works
- [ ] Form validations display error messages correctly
- [ ] Token stored in localStorage after login
- [ ] 401 redirects to /login automatically
- [ ] All API calls include JWT token in header

## Support & Documentation

For detailed API endpoint information, see:
- [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md) - Comprehensive integration reference
- [QUICK_START_GUIDE.md](./QUICK_START_GUIDE.md) - Quick setup and examples

## Notes

- All files use plain **JavaScript** (not TypeScript)
- All service methods are **async** and return Promises
- All Hooks follow React best practices with proper cleanup
- JWT token is automatically managed by axios interceptors
- Form validation is centralized and reusable across components
- Global auth state is managed via React Context API
