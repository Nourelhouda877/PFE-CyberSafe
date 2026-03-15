package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.dto.AnswerDTO;
import com.example.demo.dto.MiniQuizSubmission;
import com.example.demo.dto.NiveauResponse;
import com.example.demo.entity.Option;
import com.example.demo.entity.Question;
import com.example.demo.entity.Score;
import com.example.demo.entity.Session;
import com.example.demo.entity.User;
import com.example.demo.enums.Niveau;
import com.example.demo.repository.QuestionRepository;
import com.example.demo.repository.ScoreRepository;
import com.example.demo.repository.SessionRepository;
import com.example.demo.repository.UserRepository;

@Service
public class NiveauService {

    private final QuestionRepository questionRepository;
    private final ScoreRepository scoreRepository;
    private final UserRepository userRepository;
    private final SessionRepository sessionRepository;

    public NiveauService(QuestionRepository questionRepository,
                        ScoreRepository scoreRepository,
                        UserRepository userRepository,
                        SessionRepository sessionRepository) {
        this.questionRepository = questionRepository;
        this.scoreRepository = scoreRepository;
        this.userRepository = userRepository;
        this.sessionRepository = sessionRepository;
    }

    public NiveauResponse evaluateMiniQuiz(MiniQuizSubmission submission) {

        // 🔹 Récupérer l'utilisateur
        User user = userRepository.findById(submission.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        int correctCount = 0;
        int totalQuestions = submission.getAnswers().size();

        // 🔹 Vérifier les réponses
        for (AnswerDTO answerDTO : submission.getAnswers()) {

            Question question = questionRepository.findById(answerDTO.getQuestionId())
                    .orElseThrow(() -> new RuntimeException("Question not found"));

            // 🔹 Trouver l'option correcte
            Option correctOption = question.getOptions()
                    .stream()
                    .filter(o -> Boolean.TRUE.equals(o.getIsCorrect()))
                    .findFirst()
                    .orElseThrow(() -> new RuntimeException("Correct option not found"));

            if (correctOption.getId().equals(answerDTO.getAnswerOption())) {
                correctCount++;
            }
        }

        // 🔹 Calcul du score %
        double percentage = ((double) correctCount / totalQuestions) * 100;

        // 🔹 Déterminer le niveau
        Niveau niveau;
        if (percentage >= 80) niveau = Niveau.EXPERT;
        else if (percentage >= 50) niveau = Niveau.INTERMEDIAIRE;
        else niveau = Niveau.DEBUTANT;

        // 🔹 Sauvegarder le niveau
        user.setNiveau(niveau);
        userRepository.save(user);

        // 🔹 Sauvegarder le score
        Score score = new Score();
        score.setUser(user);

        Question firstQuestion = questionRepository
                .findById(submission.getAnswers().get(0).getQuestionId())
                .orElseThrow();

        score.setQuiz(firstQuestion.getQuiz());
        score.setScore(percentage);
        score.setDatePassage(LocalDateTime.now());
        scoreRepository.save(score);

        // 🔹 Récupérer les sessions correspondant au profil et niveau
        List<Session> sessions = sessionRepository
                .findByProfilAndNiveauOrderByOrdre(user.getProfil(), niveau);

        List<String> sessionTitles = sessions.stream()
                .map(Session::getTitle)
                .toList();

        return new NiveauResponse(niveau, sessionTitles);
    }
    
}