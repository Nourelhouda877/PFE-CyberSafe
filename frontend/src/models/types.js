/**
 * Models and Types (JavaScript)
 * Object definitions for TypeScript-like structure
 */

// ===== ENUMS (using plain objects) =====
export const Role = {
  ENFANT: 'ENFANT',
  PROFESSIONNEL: 'PROFESSIONNEL',
  ADMIN: 'ADMIN',
};

export const Profil = {
  ENFANT: 'ENFANT',
  PROFESSIONNEL: 'PROFESSIONNEL',
};

export const Niveau = {
  DEBUTANT: 'DEBUTANT',
  INTERMEDIAIRE: 'INTERMEDIAIRE',
  PRO: 'PRO',
};

export const QuizType = {
  NORMAL: 'NORMAL',
  FINAL: 'FINAL',
};

// ===== CONSTRUCTORS (optional validated creators) =====

/**
 * Create a User object
 */
export const createUser = ({
  id,
  age,
  nom,
  prenom,
  email,
  password,
  role = Role.ENFANT,
  profil = Profil.ENFANT,
  niveau = Niveau.DEBUTANT,
  profession,
  provider,
  providerId,
  dateCrea,
  userAnswers = [],
  scores = [],
  chatbotLogs = [],
} = {}) => ({
  id,
  age,
  nom,
  prenom,
  email,
  password,
  role,
  profil,
  niveau,
  profession,
  provider,
  providerId,
  dateCrea,
  userAnswers,
  scores,
  chatbotLogs,
});

/**
 * Create a Quiz object
 */
export const createQuiz = ({
  id,
  type = QuizType.NORMAL,
  sessionId,
  coursId,
  session,
  cours,
  questions = [],
  scores = [],
} = {}) => ({
  id,
  type,
  sessionId,
  coursId,
  session,
  cours,
  questions,
  scores,
});

/**
 * Create a Session object
 */
export const createSession = ({
  id,
  title,
  description,
  profil,
  niveau,
  cours = [],
  quizzes = [],
} = {}) => ({
  id,
  title,
  description,
  profil,
  niveau,
  cours,
  quizzes,
});

/**
 * Create a Score object
 */
export const createScore = ({
  id,
  scoreValue,
  dateObtained,
  userId,
  quizId,
  user,
  quiz,
} = {}) => ({
  id,
  scoreValue,
  dateObtained,
  userId,
  quizId,
  user,
  quiz,
});

export default {
  Role,
  Profil,
  Niveau,
  QuizType,
  createUser,
  createQuiz,
  createSession,
  createScore,
};
