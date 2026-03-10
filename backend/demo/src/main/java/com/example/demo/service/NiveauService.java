package com.example.demo.service;

import com.example.demo.dto.AnswerDTO;
import com.example.demo.dto.MiniQuizSubmission;
import com.example.demo.dto.NiveauResponse;
import com.example.demo.entity.Question;
import com.example.demo.entity.Score;
import com.example.demo.entity.Session;
import com.example.demo.entity.User;
import com.example.demo.enums.Niveau;
import com.example.demo.repository.QuestionRepository;
import com.example.demo.repository.ScoreRepository;
import com.example.demo.repository.SessionRepository;
import com.example.demo.repository.UserRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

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

        // ✅ Get User
        User user = userRepository.findById(submission.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        int correctCount = 0;
        int totalQuestions = submission.getAnswers().size();

        // ✅ Check Answers
        for (AnswerDTO answerDTO : submission.getAnswers()) {

            Question question = questionRepository.findById(answerDTO.getQuestionId())
                    .orElseThrow(() -> new RuntimeException("Question not found"));

            int correctOption = Integer.parseInt(question.getCorrectOption());

            if (correctOption == answerDTO.getAnswerOption()) {
                correctCount++;
            }
        }

        // ✅ Score %
        double percentage = ((double) correctCount / totalQuestions) * 100;

        // ✅ Determine Niveau
        Niveau niveau;
        if (percentage >= 80) niveau = Niveau.EXPERT;
        else if (percentage >= 50) niveau = Niveau.INTERMEDIAIRE;
        else niveau = Niveau.DEBUTANT;

        // ✅ Save Niveau
        user.setNiveau(niveau);
        userRepository.save(user);

        // ✅ Save Score
        Score score = new Score();
        score.setUser(user);

        Question firstQuestion = questionRepository
                .findById(submission.getAnswers().get(0).getQuestionId())
                .orElseThrow();

        score.setQuiz(firstQuestion.getQuiz());
        score.setScore(percentage);
        score.setDatePassage(LocalDateTime.now());
        scoreRepository.save(score);

        // ✅ 🔥 Get REAL Sessions Pack from DB
        List<Session> sessions = sessionRepository
                .findByProfilAndNiveauOrderByOrdre(
                        user.getProfil(),
                        niveau
                );

        List<String> sessionTitles = sessions.stream()
                .map(Session::getTitle)
                .toList();

        return new NiveauResponse(niveau, sessionTitles);
    }
}

