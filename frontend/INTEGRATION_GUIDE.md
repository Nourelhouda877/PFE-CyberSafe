# React-Spring Boot Backend Integration Guide

This guide explains how to integrate all the newly created React components and services with your Spring Boot backend.

## 📋 Table of Contents

1. [Project Structure Overview](#project-structure-overview)
2. [Installation & Setup](#installation--setup)
3. [Component & Service Integration](#component--service-integration)
4. [API Endpoints Reference](#api-endpoints-reference)
5. [State Management](#state-management)
6. [Form Validation](#form-validation)
7. [Error Handling](#error-handling)
8. [Authentication Flow](#authentication-flow)
9. [Troubleshooting](#troubleshooting)

---

## Project Structure Overview

```
frontend/src/
├── api/
│   └── axios.js                      # Axios instance with JWT interceptors
├── components/
│   ├── LoginFormEnhanced.jsx        # NEW: Enhanced login with validation
│   ├── LoginForm.jsx                # Original (can be replaced)
│   ├── RegisterForm.jsx             # Original
│   ├── PrivateRoute.jsx             # Route protection
│   └── ... other components
├── context/
│   └── AuthContext.tsx              # NEW: Global auth state
├── hooks/
│   └── useData.ts                   # NEW: Custom data fetching hooks
├── models/
│   └── types.ts                     # NEW: TypeScript interfaces
├── pages/
│   ├── LoginPage.jsx
│   ├── ProfileEnhanced.jsx          # NEW: Enhanced profile page
│   ├── QuizEnhanced.jsx             # NEW: Enhanced quiz with backend
│   ├── DashboardProDebutant.jsx     # Needs data update
│   └── ... other pages
├── services/
│   ├── AuthService.ts              # NEW: Authentication API
│   ├── UserService.ts              # NEW: User API
│   ├── QuizService.ts              # NEW: Quiz API
│   └── LearningService.ts          # NEW: Courses & Sessions API
├── utils/
│   ├── token.js                    # Token utilities
│   └── validation.ts               # NEW: Form validation
└── App.jsx
```

---

## Installation & Setup

### Step 1: Update `package.json` (if using TypeScript)

If your project doesn't have TypeScript support, ensure these are installed:

```bash
npm install typescript @types/react @types/react-dom @types/node
```

### Step 2: Initialize TypeScript Configuration

Create/update `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "strict": false,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "jsx": "react-jsx",
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true
  }
}
```

### Step 3: Update `App.jsx` to Use AuthProvider

Wrap your entire app with the `AuthProvider`:

```jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import ProfileEnhanced from './pages/ProfileEnhanced';
import QuizEnhanced from './pages/QuizEnhanced';
import PrivateRoute from './components/PrivateRoute';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage/>}/>
          <Route path="/profile" element={<PrivateRoute><ProfileEnhanced/></PrivateRoute>}/>
          <Route path="/quiz" element={<PrivateRoute><QuizEnhanced/></PrivateRoute>}/>
          {/* ... other routes */}
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
```

---

## Component & Service Integration

### Replace Existing Components

#### 1. **LoginForm Component**

Replace your existing login form with:

```jsx
// In pages/LoginPage.jsx
import LoginFormEnhanced from '../components/LoginFormEnhanced';

export default function LoginPage() {
  return (
    <div className={styles.container}>
      <LoginFormEnhanced/>
      {/* ... rest of page */}
    </div>
  );
}
```

#### 2. **Profile Page**

Replace your profile page with:

```jsx
// In pages/Profile.jsx or create ProfileEnhanced.jsx
import ProfileEnhanced from './ProfileEnhanced';

export default ProfileEnhanced;
```

#### 3. **Quiz Pages**

Replace your quiz pages with `QuizEnhanced`:

```jsx
// In pages/EnfantQuiz.jsx
import QuizEnhanced from './QuizEnhanced';

export default QuizEnhanced;

// In pages/ProfessionalQuiz.jsx
import QuizEnhanced from './QuizEnhanced';

export default QuizEnhanced;
```

### Update Dashboard Components

For Dashboard pages (DashboardProDebutant, etc.), add data fetching:

```jsx
import { useProfessionalDashboard } from '../hooks/useData';
import { Niveau } from '../models/types';
import { useAuth } from '../context/AuthContext';

export default function DashboardProDebutant() {
  const { userProfile } = useAuth();
  const { sessions, loading, error } = useProfessionalDashboard(Niveau.DEBUTANT);

  if (loading) return <div>Chargement...</div>;
  if (error) return <div>Erreur: {error}</div>;

  return (
    <div>
      {/* Use sessions data */}
      {sessions.map(session => (
        <div key={session.id}>{session.title}</div>
      ))}
    </div>
  );
}
```

---

## API Endpoints Reference

### Authentication Endpoints

| Method | Endpoint | Service | Description |
|--------|----------|---------|-------------|
| POST | `/auth/login` | `AuthService.login()` | Login user |
| POST | `/auth/register` | `AuthService.register()` | Register new user |
| POST | `/auth/forgot-password` | `AuthService.requestPasswordReset()` | Request password reset |
| POST | `/auth/verify-reset-code` | `AuthService.verifyResetCode()` | Verify reset code |
| POST | `/auth/reset-password` | `AuthService.resetPassword()` | Reset password |

### User Endpoints

| Method | Endpoint | Service | Description |
|--------|----------|---------|-------------|
| GET | `/api/users/me` | `UserService.getCurrentUser()` | Get current user |
| GET | `/api/users/{id}` | `UserService.getUserProfile()` | Get user profile |
| PUT | `/api/users/{id}` | `UserService.updateProfile()` | Update profile |
| POST | `/api/users/level` | `UserService.updateLevel()` | Update user level |
| GET | `/api/users` | `UserService.getAllUsers()` | Get all users (admin) |
| GET | `/api/users/profil/{profil}/niveau/{niveau}` | `UserService.getUsersByProfilAndNiveau()` | Filter users |

### Quiz Endpoints

| Method | Endpoint | Service | Description |
|--------|----------|---------|-------------|
| GET | `/api/enfant/quiz/{niveau}` | `QuizService.getChildQuizzes()` | Get quizzes for children |
| GET | `/api/professional/quiz/{niveau}` | `QuizService.getProfessionalQuizzes()` | Get quizzes for professionals |
| POST | `/api/enfant/quiz/submit` | `QuizService.submitChildQuiz()` | Submit child quiz |
| POST | `/api/professional/quiz/submit` | `QuizService.submitProfessionalQuiz()` | Submit professional quiz |
| GET | `/api/questions/quiz/{quizId}` | `QuestionService.getQuestionsByQuiz()` | Get questions for quiz |
| GET | `/api/scores/user/{userId}` | `ScoreService.getScoresByUser()` | Get user's scores |

### Course & Session Endpoints

| Method | Endpoint | Service | Description |
|--------|----------|---------|-------------|
| GET | `/api/cours` | `CoursService.getAllCours()` | Get all courses |
| GET | `/api/cours/{id}` | `CoursService.getCours()` | Get course by ID |
| GET | `/api/cours/session/{sessionId}` | `CoursService.getCoursBySession()` | Get courses by session |
| GET | `/api/sessions` | `SessionService.getAllSessions()` | Get all sessions |
| GET | `/api/sessions/{id}` | `SessionService.getSession()` | Get session by ID |
| GET | `/api/sessions/profil/{profil}/niveau/{niveau}` | `SessionService.getSessionsByProfilAndNiveau()` | Get sessions by profil/niveau |
| GET | `/api/professional/dashboard/{niveau}` | `SessionService.getProfessionalDashboardSessions()` | Get professional dashboard |

---

## State Management

### Using AuthContext

The `AuthContext` provides global authentication state and methods:

```jsx
import { useAuth } from '../context/AuthContext';

function MyComponent() {
  const {
    user,              // Current user object
    userProfile,       // Detailed user profile
    isAuthenticated,   // Boolean
    isLoading,         // During login/register
    error,             // Error message
    successMessage,    // Success message
    login,             // Async login function
    register,          // Async register function
    logout,            // Logout function
    clearError,        // Clear error
    clearSuccess,      // Clear success message
    refreshUserProfile // Refetch user profile
  } = useAuth();
}
```

### Using Data Hooks

For fetching data with proper loading/error handling:

```jsx
import { useCurrentUser, useQuizzesByLevel, useSessionsByProfilAndNiveau } from '../hooks/useData';
import { Niveau, Profil } from '../models/types';

function MyComponent() {
  // Get current user
  const { user, loading, error, refetch } = useCurrentUser();

  // Get quizzes by level
  const { quizzes, loading: quizzesLoading } = useQuizzesByLevel(
    Niveau.DEBUTANT,
    'ENFANT'
  );

  // Get sessions
  const { sessions, loading: sessionsLoading } = useSessionsByProfilAndNiveau(
    Profil.PROFESSIONNEL,
    Niveau.INTERMEDIAIRE
  );

  if (loading) return <div>Chargement...</div>;
  if (error) return <div>Erreur: {error}</div>;

  return <div>{quizzes.length} quiz disponibles</div>;
}
```

---

## Form Validation

### Built-in Validation Functions

```jsx
import {
  validateLoginForm,
  validateRegisterForm,
  validatePasswordResetForm,
  validateProfileForm,
  getFieldError,
  hasFieldError,
} from '../utils/validation';

// Validate login form
const result = validateLoginForm(email, password);
if (!result.isValid) {
  console.log(result.errors); // Array of ValidationError objects
}

// Get specific field error
const emailError = getFieldError(result.errors, 'email');
const hasEmailError = hasFieldError(result.errors, 'email');

// Validate password strength
const { isValid, feedback } = validatePasswordStrength(password);
if (!isValid) {
  console.log(feedback); // ['At least one uppercase...', ...]
}
```

### Using Validation in Components

```jsx
import { useState } from 'react';
import { validateRegisterForm, getFieldError } from '../utils/validation';

function RegisterForm() {
  const [formData, setFormData] = useState({ email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState([]);
  const [touched, setTouched] = useState(new Set());

  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validateRegisterForm(formData);
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    // Submit form
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={formData.email}
        onChange={(e) => setFormData({...formData, email: e.target.value})}
        onBlur={() => setTouched(prev => new Set(prev).add('email'))}
      />
      {touched.has('email') && getFieldError(errors, 'email') && (
        <div className="error">{getFieldError(errors, 'email')}</div>
      )}
    </form>
  );
}
```

---

## Error Handling

### API Errors

The axios instance automatically handles errors:

```jsx
import api from '../api/axios';

try {
  const response = await api.get('/api/users/me');
} catch (error) {
  if (error.response?.status === 401) {
    // Unauthorized - token expired
    // Axios interceptor will redirect to login
  } else if (error.response?.status === 403) {
    // Forbidden
  } else if (error.response?.status === 404) {
    // Not found
  } else {
    // Network error or other
  }
}
```

### Displaying Errors in Components

```jsx
import { useCurrentUser } from '../hooks/useData';

function MyComponent() {
  const { user, loading, error } = useCurrentUser();

  if (loading) return <div>Chargement...</div>;

  if (error) {
    return (
      <div style={{
        background: 'rgba(239, 68, 68, 0.1)',
        color: '#ef4444',
        padding: '12px 16px',
        borderRadius: '8px',
      }}>
        <strong>Erreur:</strong> {error}
      </div>
    );
  }

  return <div>Utilisateur: {user?.email}</div>;
}
```

---

## Authentication Flow

### Flow Diagram

```
User Visits App
    ↓
AuthProvider checks localStorage for token
    ↓
Token exists?
    ├→ YES: Parse JWT, fetch user profile, set as authenticated
    └→ NO: Show login page
    ↓
User submits login form
    ↓
AuthService.login() sends POST to /auth/login
    ↓
Backend returns JWT token
    ↓
Store token in localStorage
    ↓
Parse JWT to get user info
    ↓
Fetch full user profile from /api/users/me
    ↓
Set auth state, redirect to appropriate page
    ↓
Axios interceptor adds token to all requests
    ↓
If 401 response: Clear token, redirect to /login
```

### Token Management

Tokens are stored in localStorage and automatically added to requests:

```jsx
// In axios.js interceptor
api.interceptors.request.use(config => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Logout clears token
AuthService.logout(); // Removes from localStorage
```

---

## Troubleshooting

### Common Issues

#### 1. **401 Unauthorized Errors**

**Problem**: Users getting logged out or requests failing with 401

**Solutions**:
- Check token expiration in `utils/token.js`
- Verify token format: `Bearer <token>`
- Check CORS configuration in Spring Boot (`CorsConfig.java`)
- Clear localStorage and re-login

```javascript
// Check token status
import { getIdFromToken, getUserFromToken } from './utils/token';

const id = getIdFromToken(); // null if invalid
const user = getUserFromToken(); // null if invalid
```

#### 2. **CORS Errors**

**Problem**: Browser blocking requests with CORS error

**Solution**: Ensure `CorsConfig.java` in backend allows:
```java
@Configuration
public class CorsConfig {
  @Bean
  public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration config = new CorsConfiguration();
    config.setAllowedOrigins(Arrays.asList("http://localhost:5173", "http://localhost:3000"));
    config.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
    config.setAllowedHeaders(Arrays.asList("*"));
    config.setAllowCredentials(true);
    // ...
  }
}
```

#### 3. **API Returns Wrong Data Format**

**Problem**: Component expects different data structure

**Solution**: Check models in `models/types.ts` match your backend entities

```typescript
// If backend returns different field names
export interface User {
  userId?: number;  // Add alias if needed
  id?: number;
}
```

#### 4. **Validation Not Working**

**Problem**: Form submits with invalid data

**Solution**: Ensure validation is called before form submission

```jsx
const validation = validateLoginForm(email, password);
if (!validation.isValid) {
  setErrors(validation.errors);
  return; // Don't submit
}
```

#### 5. **Loading States Not Showing**

**Problem**: Components don't show loading spinner

**Solution**: Check `loading` state from hook

```jsx
const { data, loading, error } = useCurrentUser();

if (loading) return <LoadingSpinner/>;
if (error) return <ErrorMessage/>;
return <Content data={data}/>;
```

### Debug Mode

Enable detailed logging:

```javascript
// In api/axios.js
api.interceptors.request.use(config => {
  console.log('🔗 API Request:', config.method.toUpperCase(), config.url);
  console.log('📤 Data:', config.data);
  return config;
});

api.interceptors.response.use(
  response => {
    console.log('✅ Response:', response.status, response.data);
    return response;
  },
  error => {
    console.error('❌ Error:', error.response?.status, error.response?.data);
    return Promise.reject(error);
  }
);
```

---

## Integration Checklist

- [ ] Install TypeScript dependencies
- [ ] Create `tsconfig.json`
- [ ] Copy all new files to your project:
  - [ ] `models/types.ts`
  - [ ] `services/AuthService.ts`
  - [ ] `services/UserService.ts`
  - [ ] `services/QuizService.ts`
  - [ ] `services/LearningService.ts`
  - [ ] `context/AuthContext.tsx`
  - [ ] `hooks/useData.ts`
  - [ ] `utils/validation.ts`
  - [ ] `components/LoginFormEnhanced.jsx`
  - [ ] `pages/ProfileEnhanced.jsx`
  - [ ] `pages/QuizEnhanced.jsx`
- [ ] Update `App.jsx` to use `AuthProvider`
- [ ] Replace old components with enhanced versions
- [ ] Test authentication flow
- [ ] Test form submissions
- [ ] Test error handling
- [ ] Verify all API endpoints are working
- [ ] Test on different screen sizes (responsive)

---

## Need More Help?

- Check backend Spring Boot configuration for CORS and security
- Verify all API endpoints are returning expected data format
- Enable debug logging in axios instance
- Use browser DevTools Network tab to inspect requests/responses
- Check browser console for JavaScript errors

---

**Version**: 1.0  
**Last Updated**: 2024
