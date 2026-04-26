package com.example.demo.controller;

import com.example.demo.entity.*;
import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;
import com.example.demo.enums.Role;
import com.example.demo.repository.ScoreRepository;
import com.example.demo.repository.UserAnswerRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final SessionService sessionService;
    private final CoursService coursService;
    private final QuizService quizService;
    private final QuestionService questionService;
    private final OptionService optionService;
    private final UserRepository userRepository;
    private final ScoreRepository scoreRepository;
    private final UserAnswerRepository userAnswerRepository;

    public AdminController(SessionService sessionService, CoursService coursService,
                          QuizService quizService, QuestionService questionService,
                          OptionService optionService,
                          UserRepository userRepository,
                          ScoreRepository scoreRepository,
                          UserAnswerRepository userAnswerRepository) {
        this.sessionService = sessionService;
        this.coursService = coursService;
        this.quizService = quizService;
        this.questionService = questionService;
        this.optionService = optionService;
        this.userRepository = userRepository;
        this.scoreRepository = scoreRepository;
        this.userAnswerRepository = userAnswerRepository;
    }

    // ── SESSION CRUD ─────────────────────────────────────────────

    @PostMapping("/sessions")
    public ResponseEntity<Session> createSession(@RequestBody Session session) {
        return ResponseEntity.ok(sessionService.createSession(session));
    }

    @PutMapping("/sessions")
    public ResponseEntity<Session> updateSession(@RequestBody Session session) {
        return ResponseEntity.ok(sessionService.updateSession(session));
    }

    @DeleteMapping("/sessions/{id}")
    public ResponseEntity<Void> deleteSession(@PathVariable Long id) {
        sessionService.deleteSession(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/sessions")
    public ResponseEntity<List<Session>> getAllSessions() {
        return ResponseEntity.ok(sessionService.getAllSessions());
    }

    @GetMapping("/sessions/{id}")
    public ResponseEntity<Session> getSession(@PathVariable Long id) {
        return ResponseEntity.ok(sessionService.getSession(id));
    }

    // ── COURSE CRUD ─────────────────────────────────────────────

    @PostMapping("/courses")
    public ResponseEntity<Cours> createCourse(@RequestBody Cours cours) {
        return ResponseEntity.ok(coursService.createCours(cours));
    }

    @PutMapping("/courses")
    public ResponseEntity<Cours> updateCourse(@RequestBody Cours cours) {
        return ResponseEntity.ok(coursService.updateCours(cours));
    }

    @DeleteMapping("/courses/{id}")
    public ResponseEntity<Void> deleteCourse(@PathVariable Long id) {
        coursService.deleteCours(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/courses")
    public ResponseEntity<List<Cours>> getAllCourses() {
        return ResponseEntity.ok(coursService.getAllCours());
    }

    @GetMapping("/courses/{id}")
    public ResponseEntity<Cours> getCourse(@PathVariable Long id) {
        return ResponseEntity.ok(coursService.getCours(id));
    }

    // ── QUIZ CRUD ───────────────────────────────────────────────

    @PostMapping("/quizzes")
    public ResponseEntity<Quiz> createQuiz(@RequestBody Quiz quiz) {
        return ResponseEntity.ok(quizService.createQuiz(quiz));
    }

    @PutMapping("/quizzes")
    public ResponseEntity<Quiz> updateQuiz(@RequestBody Quiz quiz) {
        return ResponseEntity.ok(quizService.updateQuiz(quiz));
    }

    @DeleteMapping("/quizzes/{id}")
    public ResponseEntity<Void> deleteQuiz(@PathVariable Long id) {
        quizService.deleteQuiz(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/quizzes")
    public ResponseEntity<List<Quiz>> getAllQuizzes() {
        return ResponseEntity.ok(quizService.getAllQuiz());
    }

    @GetMapping("/quizzes/{id}")
    public ResponseEntity<Quiz> getQuiz(@PathVariable Long id) {
        return ResponseEntity.ok(quizService.getQuiz(id));
    }

    // ── QUESTION CRUD ───────────────────────────────────────────

    @PostMapping("/questions")
    public ResponseEntity<Question> createQuestion(@RequestBody Question question) {
        return ResponseEntity.ok(questionService.createQuestion(question));
    }

    @PutMapping("/questions/{id}")
    public ResponseEntity<Question> updateQuestion(@PathVariable Long id, @RequestBody Question question) {
        return ResponseEntity.ok(questionService.updateQuestion(id, question));
    }

    @DeleteMapping("/questions/{id}")
    public ResponseEntity<Void> deleteQuestion(@PathVariable Long id) {
        questionService.deleteQuestion(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/questions")
    public ResponseEntity<List<Question>> getAllQuestions() {
        return ResponseEntity.ok(questionService.getAllQuestions());
    }

    @GetMapping("/questions/{id}")
    public ResponseEntity<Question> getQuestion(@PathVariable Long id) {
        return ResponseEntity.ok(questionService.getQuestion(id));
    }

    // ── OPTION CRUD ─────────────────────────────────────────────

    @PostMapping("/options")
    public ResponseEntity<Option> createOption(@RequestBody Option option) {
        return ResponseEntity.ok(optionService.createOption(option));
    }

    @PutMapping("/options")
    public ResponseEntity<Option> updateOption(@RequestBody Option option) {
        return ResponseEntity.ok(optionService.updateOption(option));
    }

    @DeleteMapping("/options/{id}")
    public ResponseEntity<Void> deleteOption(@PathVariable Long id) {
        optionService.deleteOption(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/options")
    public ResponseEntity<List<Option>> getAllOptions() {
        return ResponseEntity.ok(optionService.getAllOptions());
    }

    @GetMapping("/options/{id}")
    public ResponseEntity<Option> getOption(@PathVariable Long id) {
        return ResponseEntity.ok(optionService.getOption(id));
    }

    // ── STATS FOR ADMIN DASHBOARD ────────────────────────────────

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        Map<String, Object> stats = new LinkedHashMap<>();

        // Users
        long totalUsers    = userRepository.count();
        long totalEnfants  = userRepository.countByRole(Role.ENFANT);
        long totalPros     = userRepository.countByRole(Role.PROFESSIONNEL);
        long newToday      = userRepository.countNewUsersToday();

        stats.put("totalUsers",   totalUsers);
        stats.put("totalEnfants", totalEnfants);
        stats.put("totalPros",    totalPros);
        stats.put("newToday",     newToday);

        // Niveaux enfant
        Map<String, Long> niveauxEnfant = new LinkedHashMap<>();
        niveauxEnfant.put("DEBUTANT",     userRepository.countByNiveau(Niveau.DEBUTANT));
        niveauxEnfant.put("INTERMEDIAIRE",userRepository.countByNiveau(Niveau.INTERMEDIAIRE));
        niveauxEnfant.put("EXPERT",       userRepository.countByNiveau(Niveau.EXPERT));
        stats.put("niveauxEnfant", niveauxEnfant);

        // Scores
        Double avgScore     = scoreRepository.findAverageScore();
        Double avgEnfant    = scoreRepository.findAverageScoreEnfant();
        Double avgPro       = scoreRepository.findAverageScorePro();
        long   totalScores  = scoreRepository.count();
        long   totalAnswers = userAnswerRepository.count();

        stats.put("avgScore",     avgScore    != null ? Math.round(avgScore * 10.0) / 10.0   : 0);
        stats.put("avgEnfant",    avgEnfant   != null ? Math.round(avgEnfant * 10.0) / 10.0  : 0);
        stats.put("avgPro",       avgPro      != null ? Math.round(avgPro * 10.0) / 10.0     : 0);
        stats.put("totalQuizzes", totalScores);
        stats.put("totalAnswers", totalAnswers);

        // Sessions
        long totalSessions = sessionService.getAllSessions().size();
        stats.put("totalSessions", totalSessions);

        return ResponseEntity.ok(stats);
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

}