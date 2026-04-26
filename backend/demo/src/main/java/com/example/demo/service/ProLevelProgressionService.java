package com.example.demo.service;

import com.example.demo.entity.Question;
import com.example.demo.entity.Quiz;
import com.example.demo.entity.Session;
import com.example.demo.entity.User;
import com.example.demo.entity.UserAnswer;
import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;
import com.example.demo.repository.QuestionRepository;
import com.example.demo.repository.QuizRepository;
import com.example.demo.repository.SessionRepository;
import com.example.demo.repository.UserAnswerRepository;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Service pour gérer la progression des niveaux PRO
 * Débutant → Intermédiaire → Expert
 * 
 * Hiérarchie: Session → Quiz → Question
 */
@Service
public class ProLevelProgressionService {

    private final UserAnswerRepository userAnswerRepository;
    private final SessionRepository sessionRepository;
    private final QuestionRepository questionRepository;
    private final QuizRepository quizRepository;

    public ProLevelProgressionService(
            UserAnswerRepository userAnswerRepository,
            SessionRepository sessionRepository,
            QuestionRepository questionRepository,
            QuizRepository quizRepository) {
        this.userAnswerRepository = userAnswerRepository;
        this.sessionRepository = sessionRepository;
        this.questionRepository = questionRepository;
        this.quizRepository = quizRepository;
    }

    /**
     * Récupère la progression globale de l'utilisateur par niveau
     * Retourne pour chaque niveau:
     * - answered: nombre de questions répondues
     * - total: nombre total de questions
     * - completed: si le niveau est complété (answered >= total)
     * - unlocked: si le niveau est débloqué
     */
    public Map<String, Object> getUserLevelProgression(Long userId) {
        Map<String, Object> progression = new HashMap<>();

        // Récupérer toutes les réponses de l'utilisateur
        List<UserAnswer> userAnswers = userAnswerRepository.findByUserId(userId);

        // Pour chaque niveau PROFESSIONNEL
        for (Niveau niveau : new Niveau[]{Niveau.DEBUTANT, Niveau.INTERMEDIAIRE, Niveau.EXPERT}) {
            Map<String, Object> levelData = new HashMap<>();

            // Récupérer toutes les sessions pour ce niveau et profil
            List<Session> sessions = sessionRepository.findByNiveauAndProfil(niveau, Profil.PROFESSIONNEL);

            // Compter les questions totales pour ce niveau
            int totalQuestions = 0;
            for (Session session : sessions) {
                List<Quiz> quizzes = quizRepository.findBySessionId(session.getId());
                for (Quiz quiz : quizzes) {
                    List<Question> questions = questionRepository.findByQuizId(quiz.getId());
                    totalQuestions += questions.size();
                }
            }

            // Compter les réponses de l'utilisateur pour ce niveau
            int answeredQuestions = 0;
            for (UserAnswer answer : userAnswers) {
                Question question = answer.getQuestion();
                if (question != null && question.getQuiz() != null) {
                    Quiz quiz = question.getQuiz();
                    if (quiz.getSession() != null) {
                        if (quiz.getSession().getNiveau() == niveau &&
                            quiz.getSession().getProfil() == Profil.PROFESSIONNEL) {
                            answeredQuestions++;
                        }
                    }
                }
            }

            boolean completed = totalQuestions > 0 && answeredQuestions >= totalQuestions;
            levelData.put("answered", answeredQuestions);
            levelData.put("total", totalQuestions);
            levelData.put("completed", completed);
            levelData.put("percentage", totalQuestions > 0 ? (answeredQuestions * 100) / totalQuestions : 0);

            progression.put(niveau.toString(), levelData);
        }

        // Déterminer les niveaux débloqués
        Map<String, Boolean> unlocked = new HashMap<>();
        Map<String, Object> debutantData = (Map<String, Object>) progression.get("DEBUTANT");
        Map<String, Object> intermediateData = (Map<String, Object>) progression.get("INTERMEDIAIRE");
        Map<String, Object> expertData = (Map<String, Object>) progression.get("EXPERT");

        unlocked.put("DEBUTANT", true); // Toujours débloqué
        unlocked.put("INTERMEDIAIRE", (Boolean) debutantData.get("completed"));
        unlocked.put("EXPERT", (Boolean) intermediateData.get("completed"));

        progression.put("unlocked", unlocked);

        // Déterminer le niveau actuel
        if ((Boolean) debutantData.get("completed") && (Boolean) intermediateData.get("completed")) {
            progression.put("currentLevel", "EXPERT");
        } else if ((Boolean) debutantData.get("completed")) {
            progression.put("currentLevel", "INTERMEDIAIRE");
        } else {
            progression.put("currentLevel", "DEBUTANT");
        }

        return progression;
    }

    /**
     * Vérifie si un niveau est complété pour un utilisateur
     */
    public boolean isLevelCompleted(Long userId, Niveau niveau) {
        List<UserAnswer> userAnswers = userAnswerRepository.findByUserId(userId);

        // Récupérer toutes les sessions pour ce niveau
        List<Session> sessions = sessionRepository.findByNiveauAndProfil(niveau, Profil.PROFESSIONNEL);

        // Compter les questions totales
        int totalQuestions = 0;
        for (Session session : sessions) {
            List<Quiz> quizzes = quizRepository.findBySessionId(session.getId());
            for (Quiz quiz : quizzes) {
                List<Question> questions = questionRepository.findByQuizId(quiz.getId());
                totalQuestions += questions.size();
            }
        }

        // Compter les réponses
        int answeredQuestions = 0;
        for (UserAnswer answer : userAnswers) {
            Question question = answer.getQuestion();
            if (question != null && question.getQuiz() != null) {
                Quiz quiz = question.getQuiz();
                if (quiz.getSession() != null) {
                    if (quiz.getSession().getNiveau() == niveau &&
                        quiz.getSession().getProfil() == Profil.PROFESSIONNEL) {
                        answeredQuestions++;
                    }
                }
            }
        }

        return totalQuestions > 0 && answeredQuestions >= totalQuestions;
    }

    /**
     * Vérifie si un niveau est débloqué
     */
    public boolean isLevelUnlocked(Long userId, Niveau niveau) {
        if (niveau == Niveau.DEBUTANT) {
            return true; // Toujours débloqué
        }

        if (niveau == Niveau.INTERMEDIAIRE) {
            return isLevelCompleted(userId, Niveau.DEBUTANT);
        }

        if (niveau == Niveau.EXPERT) {
            return isLevelCompleted(userId, Niveau.INTERMEDIAIRE);
        }

        return false;
    }

    /**
     * Récupère le nombre de questions répondues pour un niveau
     */
    public int getAnsweredQuestionsForLevel(Long userId, Niveau niveau) {
        List<UserAnswer> userAnswers = userAnswerRepository.findByUserId(userId);

        int answered = 0;
        for (UserAnswer answer : userAnswers) {
            Question question = answer.getQuestion();
            if (question != null && question.getQuiz() != null) {
                Quiz quiz = question.getQuiz();
                if (quiz.getSession() != null) {
                    if (quiz.getSession().getNiveau() == niveau &&
                        quiz.getSession().getProfil() == Profil.PROFESSIONNEL) {
                        answered++;
                    }
                }
            }
        }

        return answered;
    }

    /**
     * Récupère le nombre total de questions pour un niveau
     */
    public int getTotalQuestionsForLevel(Niveau niveau) {
        List<Session> sessions = sessionRepository.findByNiveauAndProfil(niveau, Profil.PROFESSIONNEL);

        int total = 0;
        for (Session session : sessions) {
            List<Quiz> quizzes = quizRepository.findBySessionId(session.getId());
            for (Quiz quiz : quizzes) {
                List<Question> questions = questionRepository.findByQuizId(quiz.getId());
                total += questions.size();
            }
        }

        return total;
    }
}
