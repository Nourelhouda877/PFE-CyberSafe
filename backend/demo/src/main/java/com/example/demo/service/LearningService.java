package com.example.demo.service;

import com.example.demo.dto.AnswerDTO;
import com.example.demo.entity.Question;
import com.example.demo.entity.Score;
import com.example.demo.entity.Session;
import com.example.demo.entity.User;
import com.example.demo.entity.UserAnswer;
import com.example.demo.enums.Niveau;
import com.example.demo.repository.QuestionRepository;
import com.example.demo.repository.ScoreRepository;
import com.example.demo.repository.SessionRepository;
import com.example.demo.repository.UserAnswerRepository;
import com.example.demo.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class LearningService {

    private final UserRepository userRepository;
    private final QuestionRepository questionRepository;
    private final ScoreRepository scoreRepository;
    private final SessionRepository sessionRepository;
    private final UserAnswerRepository userAnswerRepository;

    public LearningService(UserRepository userRepository,
                        QuestionRepository questionRepository,
                        ScoreRepository scoreRepository,
                        SessionRepository sessionRepository,
                        UserAnswerRepository userAnswerRepository) {
        this.userRepository = userRepository;
        this.questionRepository = questionRepository;
        this.scoreRepository = scoreRepository;
        this.sessionRepository = sessionRepository;
        this.userAnswerRepository = userAnswerRepository;
    }

    public Map<String, Object> submitGeneralQuiz(Long userId, List<AnswerDTO> answers, Long sessionId) {

        User user = userRepository.findById(userId).orElseThrow();

        int total = answers.size();
        int correctCount = 0;

        // 🔹 competence_tag -> correct count
        Map<String, Integer> competenceScores = new HashMap<>();

        for (AnswerDTO answerDTO : answers) {
            Question question = questionRepository.findById(answerDTO.getQuestionId())
                    .orElseThrow();

            boolean isCorrect = Integer.parseInt(question.getCorrectOption()) == answerDTO.getAnswerOption();
            if (isCorrect) correctCount++;

            // Update competence score
            competenceScores.put(question.getCompetenceTag(),
                    competenceScores.getOrDefault(question.getCompetenceTag(), 0) + (isCorrect ? 1 : 0));

            // Save user answer
            userAnswerRepository.save(new UserAnswer(
    null,                                       // id
    String.valueOf(answerDTO.getAnswerOption()),// selectedOption
    isCorrect,                                  // isCorrect
    question.getCompetenceTag(),                // competenceType
    LocalDateTime.now(),                        // dateAnswered
    user,                                       // user
    question                                    // question
));

        }

        double percentage = ((double) correctCount / total) * 100;

        // 🔹 Level Up Logic
        Niveau oldNiveau = user.getNiveau();
        Niveau newNiveau = oldNiveau;

        if (oldNiveau == Niveau.DEBUTANT && percentage >= 70) newNiveau = Niveau.INTERMEDIAIRE;
        else if (oldNiveau == Niveau.INTERMEDIAIRE && percentage >= 80) newNiveau = Niveau.PRO;

        user.setNiveau(newNiveau);
        userRepository.save(user);

        // 🔹 Save Score
        Score score = new Score();
        score.setUser(user);
        score.setScore(percentage);
        score.setDatePassage(LocalDateTime.now());

        // Link to first question's quiz
        Question firstQ = questionRepository.findById(answers.get(0).getQuestionId()).orElseThrow();
        score.setQuiz(firstQ.getQuiz());
        scoreRepository.save(score);

        // 🔹 Recommended Sessions based on weak competences
        List<String> recommendedSessions = new ArrayList<>();
        for (Map.Entry<String, Integer> entry : competenceScores.entrySet()) {
            String competence = entry.getKey();
            int correct = entry.getValue();

            long totalQuestionsForCompetence = answers.stream().filter(a -> {
                try {
                    Question q = questionRepository.findById(a.getQuestionId()).orElse(null);
                    return q != null && q.getCompetenceTag().equals(competence);
                } catch (Exception e) {
                    return false;
                }
            }).count();

            if (((double) correct / totalQuestionsForCompetence) * 100 < 60) {
                // Fetch sessions for user's profil & niveau covering this competence
                List<Session> sessions = sessionRepository
                        .findByTypeUserAndNiveauOrderByOrdre(user.getProfil(), user.getNiveau());

                for (Session s : sessions) {
                    // assume session.title contains competence name
                    if (s.getTitle().toLowerCase().contains(competence.toLowerCase())) {
                        recommendedSessions.add(s.getTitle());
                    }
                }
            }
        }

        // 🔹 Optional Courses (not related to weaknesses)
        List<Session> optionalSessions = sessionRepository.findByTypeUserAndNiveauOrderByOrdre(user.getProfil(), user.getNiveau());
        List<String> optionalTitles = optionalSessions.stream().map(Session::getTitle).collect(Collectors.toList());

        // 🔹 Build Response
        Map<String, Object> response = new HashMap<>();
        response.put("score", percentage);
        response.put("oldNiveau", oldNiveau);
        response.put("newNiveau", newNiveau);
        response.put("recommendedSessions", recommendedSessions);
        response.put("optionalSessions", optionalTitles);

        return response;
    }
}
