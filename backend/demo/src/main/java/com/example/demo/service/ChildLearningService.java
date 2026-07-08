/*package com.example.demo.service;

import com.example.demo.dto.AnswerDTO;
import com.example.demo.entity.*;
import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;
import com.example.demo.repository.*;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ChildLearningService {

    private final UserRepository userRepository;
    private final QuestionRepository questionRepository;
    private final ScoreRepository scoreRepository;
    private final SessionRepository sessionRepository;
    private final UserAnswerRepository userAnswerRepository;

    public ChildLearningService(UserRepository userRepository,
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

    // ===== Submit Mini Quiz or General Quiz for Enfant =====
    public Map<String, Object> submitChildQuiz(Long id, List<AnswerDTO> answers) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        int total = answers.size();
        int correctCount = 0;

        // competence -> correct answers
        Map<String, Integer> competenceScores = new HashMap<>();

        for (AnswerDTO answerDTO : answers) {
            Question question = questionRepository.findById(answerDTO.getQuestionId())
                    .orElseThrow(() -> new RuntimeException("Question not found"));

            boolean isCorrect = Integer.parseInt(question.getCorrectOption()) == answerDTO.getAnswerOption();
            if (isCorrect) correctCount++;

            competenceScores.put(question.getCompetenceTag(),
                    competenceScores.getOrDefault(question.getCompetenceTag(), 0) + (isCorrect ? 1 : 0));

            // save user answer
            userAnswerRepository.save(new UserAnswer(
                    null,
                    String.valueOf(answerDTO.getAnswerOption()),
                    isCorrect,
                    question.getCompetenceTag(),
                    LocalDateTime.now(),
                    user,
                    question
            ));
        }

        double percentage = ((double) correctCount / total) * 100;

        // ===== Level Up Logic =====
        Niveau oldNiveau = user.getNiveau();
        Niveau newNiveau = oldNiveau;

        if (oldNiveau == Niveau.DEBUTANT && percentage >= 70) newNiveau = Niveau.INTERMEDIAIRE;
        else if (oldNiveau == Niveau.INTERMEDIAIRE && percentage >= 85) newNiveau = Niveau.EXPERT;

        user.setNiveau(newNiveau);
        userRepository.save(user);

        // ===== Save Score =====
        Score score = new Score();
        score.setUser(user);
        score.setScore(percentage);
        score.setDatePassage(LocalDateTime.now());

        Question firstQ = questionRepository.findById(answers.get(0).getQuestionId()).orElseThrow();
        score.setQuiz(firstQ.getQuiz());
        scoreRepository.save(score);

        // ===== AI Recommendations for Enfant =====
        List<String> recommendedSessions = generateChildAIRecommendations(competenceScores, answers);

        // ===== Optional Sessions =====
        List<Session> optionalSessions = sessionRepository.findByProfilAndNiveauOrderByOrdre(user.getProfil(), user.getNiveau());
        List<String> optionalTitles = optionalSessions.stream().map(Session::getTitle).collect(Collectors.toList());

        // ===== AI Feedback =====
        List<String> aiFeedback = new ArrayList<>();
        aiFeedback.add("🎉 Great job!");
        aiFeedback.add("💡 Focus on weak competences to level up faster!");

        Map<String, Object> response = new HashMap<>();
        response.put("score", percentage);
        response.put("oldNiveau", oldNiveau);
        response.put("newNiveau", newNiveau);
        response.put("recommendedSessions", recommendedSessions);
        response.put("optionalSessions", optionalTitles);
        response.put("aiFeedback", aiFeedback);

        return response;
    }

    // ===== Child AI Logic =====
    private List<String> generateChildAIRecommendations(Map<String, Integer> competenceScores, List<AnswerDTO> answers) {
        List<String> recommendations = new ArrayList<>();

        for (String competence : competenceScores.keySet()) {

            long total = answers.stream()
                    .filter(a -> {
                        Question q = questionRepository.findById(a.getQuestionId()).orElse(null);
                        return q != null && q.getCompetenceTag().equals(competence);
                    }).count();

            int correct = competenceScores.get(competence);
            double percent = ((double) correct / total) * 100;

            if (percent < 50) recommendations.add("🎮 Play game about: " + competence);
            else if (percent < 80) recommendations.add("🧩 Fun quiz about: " + competence);
            else recommendations.add("⭐ Challenge: " + competence);
        }

        return recommendations;
    }
}
*/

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
public class ChildLearningService {

    private final UserRepository userRepository;
    private final QuestionRepository questionRepository;
    private final ScoreRepository scoreRepository;
    private final SessionRepository sessionRepository;
    private final UserAnswerRepository userAnswerRepository;

    public ChildLearningService(UserRepository userRepository,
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

    public Map<String, Object> submitChildQuiz(Long userId, List<AnswerDTO> answers) {

        // ✅ 1. Validation
        if (userId == null) throw new IllegalArgumentException("User ID is null");
        if (answers == null || answers.isEmpty()) throw new IllegalArgumentException("Answers are empty");

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        // ✅ 2. Fetch ALL questions in one query (OPTIMIZED 🔥)
        List<Long> questionIds = answers.stream()
                .map(AnswerDTO::getQuestionId)
                .toList();

        Map<Long, Question> questionMap = questionRepository.findAllById(questionIds)
    .stream()
    .filter(q -> q != null && q.getId() != null)
    .collect(Collectors.toMap(Question::getId, q -> q));


        int correctCount = 0;
        int total = answers.size();

        Map<String, Integer> competenceScores = new HashMap<>();

         // ✅ 3. Process answers
for (AnswerDTO answerDTO : answers) {

    Question question = questionMap.get(answerDTO.getQuestionId());
    if (question == null) throw new RuntimeException("Question not found");

    // 🔹 Vérifie quelle option est correcte
    Option selectedOption = question.getOptions()
    .stream()
    .filter(o -> o.getId().equals((long) answerDTO.getAnswerOption()))
    .findFirst()
    .orElseThrow(() -> new RuntimeException(
        "Selected option not found for question id " + question.getId()
    ));

    boolean isCorrect = selectedOption.getIsCorrect(); // prend la valeur vraie/faux de l'option

    if (isCorrect) correctCount++;

    // competence tracking
    competenceScores.put(
            question.getCompetenceTag(),
            competenceScores.getOrDefault(question.getCompetenceTag(), 0) + (isCorrect ? 1 : 0)
    );

    // save answer
    UserAnswer userAnswer = new UserAnswer();
    userAnswer.setUser(user);
    userAnswer.setQuestion(question);
    userAnswer.setSelectedOption(selectedOption.getOptionText());
    userAnswer.setIsCorrect(isCorrect);
    userAnswer.setCompetenceType(question.getCompetenceTag());
    userAnswer.setDateAnswered(LocalDateTime.now());

    userAnswerRepository.save(userAnswer);
}
        // ✅ 4. Score
        double percentage = ((double) correctCount / total) * 100;

        // ✅ 5. Level logic
        // ⚠️ IMPORTANT: Le niveau NE DOIT PAS être modifié ici.
        // La montée de niveau est conditionnelle à :
        //   (a) toutes les sessions du niveau terminées
        //   (b) quiz FINAL réussi avec score ≥ 70%
        // Ces deux conditions sont vérifiées côté backend dans POST /api/users/level
        // (UserController.updateLevel) qui est appelé par le frontend uniquement après
        // que le quiz final est validé et que toutes les sessions sont complètes.
        // Modifier le niveau ici provoquerait une montée automatique à chaque quiz de session.
        Niveau oldNiveau = user.getNiveau();
        Niveau newNiveau = oldNiveau; // jamais modifié ici — lecture seule

        // ✅ 6. Save score
        Score score = new Score();
        score.setUser(user);
        score.setScore(percentage);
        score.setDatePassage(LocalDateTime.now());

        Question firstQ = questionMap.get(answers.get(0).getQuestionId());
        score.setQuiz(firstQ.getQuiz());

        scoreRepository.save(score);

        // ✅ 7. 🔥 AI Recommendations (smart logic)
        List<String> recommendedSessions = generateChildAIRecommendations(competenceScores, answers.size());

        // ✅ 8. Optional sessions
        List<Session> optionalSessions = sessionRepository
                .findByProfilAndNiveauOrderByOrdre(user.getProfil(), user.getNiveau());

        List<String> optionalTitles = optionalSessions.stream()
                .map(Session::getTitle)
                .toList();

        // ✅ 9. AI Feedback
        List<String> aiFeedback = generateAIFeedback(percentage);

        // ✅ 10. Response
        Map<String, Object> response = new HashMap<>();
        response.put("score", percentage);
        response.put("oldNiveau", oldNiveau);
        response.put("newNiveau", newNiveau);
        response.put("recommendedSessions", recommendedSessions);
        response.put("optionalSessions", optionalTitles);
        response.put("aiFeedback", aiFeedback);

        return response;
    }

    // ===== 🔥 SMART AI (Rule-based but looks intelligent)
    private List<String> generateChildAIRecommendations(Map<String, Integer> competenceScores, int totalQuestions) {

        List<String> recommendations = new ArrayList<>();

        for (Map.Entry<String, Integer> entry : competenceScores.entrySet()) {

            String competence = entry.getKey();
            int correct = entry.getValue();

            double percent = ((double) correct / totalQuestions) * 100;

            if (percent < 50) {
                recommendations.add("🎮 Play a game about " + competence);
            } else if (percent < 80) {
                recommendations.add("🧩 Fun quiz about " + competence);
            } else {
                recommendations.add("🏆 Challenge level: " + competence);
            }
        }

        return recommendations;
    }

    // ===== AI Feedback
    private List<String> generateAIFeedback(double score) {

        List<String> feedback = new ArrayList<>();

        if (score < 50) {
            feedback.add("😊 Don't worry! Let's learn step by step!");
            feedback.add("🎯 Try fun games to improve!");
        } else if (score < 80) {
            feedback.add("👏 Good job!");
            feedback.add("🚀 You're improving fast!");
        } else {
            feedback.add("🌟 Excellent!");
            feedback.add("🔥 You're a star!");
        }

        return feedback;
    }
}