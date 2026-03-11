/**
 * TypeScript Models matching Backend Entities
 * These models ensure type safety and better IDE support
 */

// ===== ENUMS =====
export enum Role {
  ENFANT = 'ENFANT',
  PROFESSIONNEL = 'PROFESSIONNEL',
  ADMIN = 'ADMIN',
}

export enum Profil {
  ENFANT = 'ENFANT',
  PROFESSIONNEL = 'PROFESSIONNEL',
}

export enum Niveau {
  DEBUTANT = 'DEBUTANT',
  INTERMEDIAIRE = 'INTERMEDIAIRE',
  PRO = 'PRO',
}

export enum QuizType {
  NORMAL = 'NORMAL',
  FINAL = 'FINAL',
}

// ===== USER ===== 
export interface User {
  id: number;
  age?: number;
  nom?: string;
  prenom?: string;
  email: string;
  password?: string;
  role: Role;
  profil: Profil;
  niveau: Niveau;
  profession?: string;
  provider?: string;
  providerId?: string;
  dateCrea?: string;
  userAnswers?: UserAnswer[];
  scores?: Score[];
  chatbotLogs?: ChatbotLog[];
}

export interface UserProfileResponse {
  id: number;
  nom?: string;
  prenom?: string;
  email: string;
  role: Role;
  profil: Profil;
  niveau: Niveau;
  profession?: string;
  dateCrea?: string;
  quizCompleted: number;
  score?: number;
}

export interface UpdateProfileRequest {
  nom?: string;
  prenom?: string;
  email?: string;
}

export interface NiveauRequest {
  niveau: Niveau;
}

// ===== AUTH =====
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  nom?: string;
  prenom?: string;
  age?: number;
  role: Role;
  profil: Profil;
  niveau: Niveau;
  profession?: string;
}

export interface LoginResponse {
  accessToken: string;
  user?: User;
}

export interface ApiResponse<T = any> {
  success?: boolean;
  message?: string;
  data?: T;
  error?: string;
}

// ===== PASSWORD RESET =====
export interface ForgotPasswordRequest {
  email: string;
}

export interface VerifyResetCodeRequest {
  email: string;
  code: string;
  newPassword: string;
}

export interface ResetPasswordRequest {
  newPassword: string;
  confirmPassword: string;
}

// ===== QUIZ & QUESTIONS =====
export interface Quiz {
  id: number;
  type: QuizType;
  sessionId?: number;
  coursId?: number;
  session?: Session;
  cours?: Cours;
  questions?: Question[];
  scores?: Score[];
}

export interface Question {
  id: number;
  text: string;
  options?: string[];
  correctAnswer?: string;
  quizId: number;
  quiz?: Quiz;
  userAnswers?: UserAnswer[];
}

export interface UserAnswer {
  id: number;
  answer: string;
  isCorrect?: boolean;
  userId: number;
  questionId: number;
  quizId: number;
  user?: User;
  question?: Question;
  quiz?: Quiz;
}

export interface ScoreRequest {
  score: number;
  quizId?: number;
  userId?: number;
}

// ===== SCORE & RESULTS =====
export interface Score {
  id: number;
  scoreValue: number;
  dateObtained?: string;
  userId: number;
  quizId: number;
  user?: User;
  quiz?: Quiz;
}

// ===== COURSES & SESSIONS =====
export interface Cours {
  id: number;
  title?: string;
  description?: string;
  content?: string;
  sessionId?: number;
  session?: Session;
  quiz?: Quiz[];
}

export interface Session {
  id: number;
  title?: string;
  description?: string;
  profil: Profil;
  niveau: Niveau;
  cours?: Cours[];
  quizzes?: Quiz[];
}

// ===== LEARNING =====
export interface ChatbotLog {
  id: number;
  message: string;
  response: string;
  userId: number;
  user?: User;
}

export interface Recommandation {
  id: number;
  title: string;
  description?: string;
  link?: string;
}

// ===== DTO TYPES =====
export interface AnswerDTO {
  questionId: number;
  answer: string;
}

export interface MiniQuizSubmission {
  quizId: number;
  answers: AnswerDTO[];
  score: number;
}
