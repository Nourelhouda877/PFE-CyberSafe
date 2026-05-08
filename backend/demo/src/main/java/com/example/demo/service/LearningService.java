package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.example.demo.dto.AnswerDTO;
import com.example.demo.entity.Option;
import com.example.demo.entity.Question;
import com.example.demo.entity.Quiz;
import com.example.demo.entity.Score;
import com.example.demo.entity.Session;
import com.example.demo.entity.User;
import com.example.demo.entity.UserAnswer;
import com.example.demo.enums.Niveau;
import com.example.demo.enums.QuizType;
import com.example.demo.repository.QuestionRepository;
import com.example.demo.repository.QuizRepository;
import com.example.demo.repository.ScoreRepository;
import com.example.demo.repository.SessionRepository;
import com.example.demo.repository.UserAnswerRepository;
import com.example.demo.repository.UserRepository;

@Service
public class LearningService {

    private final UserRepository userRepository;
    private final QuestionRepository questionRepository;
    private final QuizRepository quizRepository;
    private final ScoreRepository scoreRepository;
    private final SessionRepository sessionRepository;
    private final UserAnswerRepository userAnswerRepository;

    public LearningService(UserRepository userRepository,
                           QuestionRepository questionRepository,
                           QuizRepository quizRepository,
                           ScoreRepository scoreRepository,
                           SessionRepository sessionRepository,
                           UserAnswerRepository userAnswerRepository) {
        this.userRepository = userRepository;
        this.questionRepository = questionRepository;
        this.quizRepository = quizRepository;
        this.scoreRepository = scoreRepository;
        this.sessionRepository = sessionRepository;
        this.userAnswerRepository = userAnswerRepository;
    }

    public Map<String, Object> submitGeneralQuiz(Long userId, List<AnswerDTO> answers, Long sessionId) {

        System.out.println("[LearningService] submitGeneralQuiz called: userId=" + userId
                + ", sessionId=" + sessionId
                + ", answers=" + (answers == null ? "null" : answers.size()));

        // ── Guard: null or empty ──────────────────────────────────────────────
        if (answers == null || answers.isEmpty()) {
            System.out.println("[LearningService] No answers — returning score=0");
            return buildResult(0.0, 0, 0, null, null, Collections.emptyList(), Collections.emptyList());
        }

        // ── Filter nulls ──────────────────────────────────────────────────────
        List<AnswerDTO> valid = answers.stream()
                .filter(a -> a != null && a.getQuestionId() != null)
                .collect(Collectors.toList());

        if (valid.isEmpty()) {
            System.out.println("[LearningService] All answers had null questionId — returning score=0");
            return buildResult(0.0, 0, 0, null, null, Collections.emptyList(), Collections.emptyList());
        }

        // ── Load user ─────────────────────────────────────────────────────────
        User user;
        try {
            user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found: " + userId));
        } catch (Exception e) {
            System.err.println("[LearningService] Cannot load user " + userId + ": " + e.getMessage());
            return buildResult(0.0, 0, valid.size(), null, null, Collections.emptyList(), Collections.emptyList());
        }

        Niveau oldNiveau = user.getNiveau();
        Niveau newNiveau = oldNiveau;

        int processedCount = 0;
        int correctCount = 0;
        Map<String, Integer> competenceCorrect = new HashMap<>();
        Map<String, Integer> competenceTotal = new HashMap<>();
        Quiz resolvedQuiz = null;

        // ── Process each answer ───────────────────────────────────────────────
        for (AnswerDTO answerDTO : valid) {
            try {
                Question question = questionRepository.findById(answerDTO.getQuestionId())
                        .orElse(null);

                if (question == null) {
                    System.out.println("[LearningService] Question " + answerDTO.getQuestionId() + " not found, skipping");
                    continue;
                }

                processedCount++;

                if (resolvedQuiz == null && question.getQuiz() != null) {
                    resolvedQuiz = question.getQuiz();
                }

                // Null-safe correctness check
                boolean isCorrect = false;
                if (answerDTO.getAnswerOption() != null && question.getOptions() != null) {
                    Option correctOption = question.getOptions().stream()
                            .filter(o -> Boolean.TRUE.equals(o.getIsCorrect()))
                            .findFirst()
                            .orElse(null);
                    isCorrect = correctOption != null
                            && answerDTO.getAnswerOption().equals(correctOption.getId());
                }

                if (isCorrect) correctCount++;

                // Track competence — only if tag is non-null and non-blank
                String tag = question.getCompetenceTag();
                if (tag != null && !tag.isBlank()) {
                    competenceCorrect.merge(tag, isCorrect ? 1 : 0, Integer::sum);
                    competenceTotal.merge(tag, 1, Integer::sum);
                }

                // Persist user answer
                try {
                    UserAnswer ua = new UserAnswer(
                            null,
                            answerDTO.getAnswerOption() != null ? String.valueOf(answerDTO.getAnswerOption()) : "",
                            isCorrect,
                            tag,
                            LocalDateTime.now(),
                            user,
                            question,
                            null
                    );
                    userAnswerRepository.save(ua);
                } catch (Exception saveEx) {
                    System.err.println("[LearningService] Failed to save UserAnswer for q="
                            + question.getId() + ": " + saveEx.getMessage());
                }

            } catch (Exception answerEx) {
                System.err.println("[LearningService] Error processing answer for questionId="
                        + answerDTO.getQuestionId() + ": " + answerEx.getMessage());
            }
        }

        int total = processedCount > 0 ? processedCount : 1;
        double percentage = ((double) correctCount / total) * 100.0;

        System.out.println("[LearningService] Score: " + correctCount + "/" + total + " = " + percentage + "%");

        // ── Resolve Quiz for Score via sessionId ──────────────────────────────
        try {
            if (sessionId != null) {
                List<Quiz> sessionQuizzes = quizRepository.findBySessionId(sessionId);
                Quiz finalQuiz = sessionQuizzes.stream()
                        .filter(q -> QuizType.FINAL.equals(q.getType()))
                        .findFirst().orElse(null);
                if (finalQuiz != null) {
                    resolvedQuiz = finalQuiz;
                } else if (!sessionQuizzes.isEmpty()) {
                    resolvedQuiz = sessionQuizzes.get(0);
                }
            }
        } catch (Exception qEx) {
            System.err.println("[LearningService] Quiz lookup failed for sessionId=" + sessionId + ": " + qEx.getMessage());
        }

        // ── Save Score ────────────────────────────────────────────────────────
        try {
            if (resolvedQuiz != null) {
                Score score = new Score();
                score.setUser(user);
                score.setScore(percentage);
                score.setDatePassage(LocalDateTime.now());
                score.setQuiz(resolvedQuiz);
                scoreRepository.save(score);
                System.out.println("[LearningService] Score saved for quizId=" + resolvedQuiz.getId());
            } else {
                System.out.println("[LearningService] No quiz resolved — Score not saved");
            }
        } catch (Exception scoreEx) {
            System.err.println("[LearningService] Failed to save Score: " + scoreEx.getMessage());
        }

        // LEVEL UPDATE: only for FINAL quizzes
        try {
            boolean isFinalQuiz = resolvedQuiz != null &&
                com.example.demo.enums.QuizType.FINAL.equals(resolvedQuiz.getType());

            if (isFinalQuiz) {
                if (oldNiveau == Niveau.DEBUTANT && percentage >= 70) {
                    newNiveau = Niveau.INTERMEDIAIRE;
                } else if (oldNiveau == Niveau.INTERMEDIAIRE && percentage >= 70) {
                    newNiveau = Niveau.EXPERT;
                }
                if (!newNiveau.equals(oldNiveau)) {
                    user.setNiveau(newNiveau);
                    userRepository.save(user);
                    System.out.println("[LearningService] Niveau updated (FINAL quiz): " + oldNiveau + " -> " + newNiveau);
                }
            } else {
                System.out.println("[LearningService] No level change: quiz is not FINAL type");
            }
        } catch (Exception lvlEx) {
            System.err.println("[LearningService] Level update failed: " + lvlEx.getMessage());
        }

        // ── Recommended sessions (only if user has valid profil + niveau) ─────
        List<String> recommended = new ArrayList<>();
        List<String> optional = new ArrayList<>();

        try {
            if (user.getProfil() != null && user.getNiveau() != null) {
                List<Session> allSessions = sessionRepository
                        .findByProfilAndNiveauOrderByOrdre(user.getProfil(), user.getNiveau());

                // Recommended: sessions matching weak competences
                for (Map.Entry<String, Integer> entry : competenceCorrect.entrySet()) {
                    String competence = entry.getKey();
                    int cCorrect = entry.getValue();
                    int cTotal = competenceTotal.getOrDefault(competence, 1);
                    if (((double) cCorrect / cTotal) * 100 < 60) {
                        for (Session s : allSessions) {
                            if (s.getTitle() != null
                                    && s.getTitle().toLowerCase().contains(competence.toLowerCase())) {
                                recommended.add(s.getTitle());
                            }
                        }
                    }
                }

                optional = allSessions.stream()
                        .map(Session::getTitle)
                        .collect(Collectors.toList());
            }
        } catch (Exception recEx) {
            System.err.println("[LearningService] Recommendations failed: " + recEx.getMessage());
        }

        return buildResult(percentage, correctCount, total, oldNiveau, newNiveau, recommended, optional);
    }

    private Map<String, Object> buildResult(double score, int correct, int total,
                                             Niveau oldNiveau, Niveau newNiveau,
                                             List<String> recommended, List<String> optional) {
        Map<String, Object> r = new HashMap<>();
        r.put("score", score);
        r.put("correct", correct);
        r.put("total", total);
        r.put("oldNiveau", oldNiveau != null ? oldNiveau.name() : "DEBUTANT");
        r.put("newNiveau", newNiveau != null ? newNiveau.name() : "DEBUTANT");
        r.put("recommendedSessions", recommended != null ? recommended : Collections.emptyList());
        r.put("optionalSessions", optional != null ? optional : Collections.emptyList());
        return r;
    }
}

