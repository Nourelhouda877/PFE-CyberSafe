package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.example.demo.dto.AnswerDTO;
import com.example.demo.entity.Option;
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

        Map<String, Integer> competenceScores = new HashMap<>();

        for (AnswerDTO answerDTO : answers) {
            Question question = questionRepository.findById(answerDTO.getQuestionId())
                    .orElseThrow(() -> new RuntimeException("Question not found"));

            // 🔹 Récupérer l'option correcte
            Option correctOption = question.getOptions()
                    .stream()
                    .filter(o -> Boolean.TRUE.equals(o.getIsCorrect()))
                    .findFirst()
                    .orElse(null);

            boolean isCorrect = correctOption != null &&
                    correctOption.getId().equals(answerDTO.getAnswerOption()); // comparer par id

            if (isCorrect) correctCount++;

            // Mettre à jour le score par compétence
            competenceScores.put(question.getCompetenceTag(),
                    competenceScores.getOrDefault(question.getCompetenceTag(), 0) + (isCorrect ? 1 : 0));

            // Enregistrer la réponse de l'utilisateur
            UserAnswer userAnswer = new UserAnswer(
                    null,                                  // id
                    String.valueOf(answerDTO.getAnswerOption()), // selectedOption
                    isCorrect,                             // isCorrect
                    question.getCompetenceTag(),           // competenceType
                    LocalDateTime.now(),                   // dateAnswered
                    user,                                  // user
                    question,                              // question
                    null                                   // score (peut être mis après création)
            );

            userAnswerRepository.save(userAnswer);
        }

        double percentage = ((double) correctCount / total) * 100;

        // 🔹 Mise à jour du niveau
        Niveau oldNiveau = user.getNiveau();
        Niveau newNiveau = oldNiveau;

        if (oldNiveau == Niveau.DEBUTANT && percentage >= 70) newNiveau = Niveau.INTERMEDIAIRE;
        else if (oldNiveau == Niveau.INTERMEDIAIRE && percentage >= 80) newNiveau = Niveau.EXPERT;

        user.setNiveau(newNiveau);
        userRepository.save(user);

        // 🔹 Enregistrer le score
        Score score = new Score();
        score.setUser(user);
        score.setScore(percentage);
        score.setDatePassage(LocalDateTime.now());

        Question firstQ = questionRepository.findById(answers.get(0).getQuestionId()).orElseThrow();
        score.setQuiz(firstQ.getQuiz());
        scoreRepository.save(score);

        // 🔹 Sessions recommandées selon les compétences faibles
        List<String> recommendedSessions = new ArrayList<>();
        for (Map.Entry<String, Integer> entry : competenceScores.entrySet()) {
            String competence = entry.getKey();
            int correct = entry.getValue();

            long totalQuestionsForCompetence = answers.stream()
                    .filter(a -> {
                        Question q = questionRepository.findById(a.getQuestionId()).orElse(null);
                        return q != null && q.getCompetenceTag().equals(competence);
                    })
                    .count();

            if (((double) correct / totalQuestionsForCompetence) * 100 < 60) {
                List<Session> sessions = sessionRepository
                        .findByProfilAndNiveauOrderByOrdre(user.getProfil(), user.getNiveau());

                for (Session s : sessions) {
                    if (s.getTitle().toLowerCase().contains(competence.toLowerCase())) {
                        recommendedSessions.add(s.getTitle());
                    }
                }
            }
        }

        // 🔹 Sessions optionnelles
        List<Session> optionalSessions = sessionRepository.findByProfilAndNiveauOrderByOrdre(user.getProfil(), user.getNiveau());
        List<String> optionalTitles = optionalSessions.stream().map(Session::getTitle).collect(Collectors.toList());

        // 🔹 Réponse finale
        Map<String, Object> response = new HashMap<>();
        response.put("score", percentage);
        response.put("oldNiveau", oldNiveau);
        response.put("newNiveau", newNiveau);
        response.put("recommendedSessions", recommendedSessions);
        response.put("optionalSessions", optionalTitles);

        return response;
    }
    
}