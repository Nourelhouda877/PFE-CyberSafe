package com.example.demo.controller;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.Cours;
import com.example.demo.entity.Option;
import com.example.demo.entity.Question;
import com.example.demo.entity.Quiz;
import com.example.demo.entity.Session;
import com.example.demo.entity.User;
import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;
import com.example.demo.enums.Role;
import com.example.demo.repository.ScoreRepository;
import com.example.demo.repository.UserAnswerRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.repository.TextCoursRepository;
import com.example.demo.repository.VideoCoursRepository;
import com.example.demo.service.AdminLogService;
import com.example.demo.service.CoursService;
import com.example.demo.service.OptionService;
import com.example.demo.service.QuestionService;
import com.example.demo.service.QuizService;
import com.example.demo.service.SessionService;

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
    private final AdminLogService adminLogService;

    private final TextCoursRepository textCoursRepository;
    private final VideoCoursRepository videoCoursRepository;

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${app.mail.from-email:noreply@safecyber.com}")
    private String fromEmail;

    @Value("${app.mail.from:SafeCyber Academy}")
    private String fromName;

    public AdminController(SessionService sessionService, CoursService coursService,
                          QuizService quizService, QuestionService questionService,
                          OptionService optionService,
                          UserRepository userRepository,
                          ScoreRepository scoreRepository,
                          UserAnswerRepository userAnswerRepository,
                          AdminLogService adminLogService,
                          VideoCoursRepository videoCoursRepository,
                          TextCoursRepository textCoursRepository) {
        this.sessionService = sessionService;
        this.coursService = coursService;
        this.quizService = quizService;
        this.questionService = questionService;
        this.optionService = optionService;
        this.userRepository = userRepository;
        this.scoreRepository = scoreRepository;
        this.userAnswerRepository = userAnswerRepository;
        this.adminLogService = adminLogService;
        this.videoCoursRepository = videoCoursRepository;
        this.textCoursRepository = textCoursRepository;
    }

    // ── Helper : récupère l'email de l'admin connecté ─────────────
    private String getAdminEmail() {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            return (auth != null) ? auth.getName() : "admin";
        } catch (Exception e) {
            return "admin";
        }
    }

    // ── Helper : résoudre le niveau/profil d'une session via son ID ──
    // Cours, Quiz, Question n'ont pas directement niveau/profil :
    // on remonte à la Session parente pour récupérer ces infos.
    private Niveau resolveNiveauFromSession(Session session) {
        return (session != null) ? session.getNiveau() : null;
    }

    private Profil resolveProfilFromSession(Session session) {
        return (session != null) ? session.getProfil() : null;
    }

    // ── helpers flat ─────────────────────────────────────────────

    private Map<String, Object> sessionFlat(Session s) {
        Map<String, Object> m = new HashMap<>();
        m.put("id", s.getId());
        m.put("title", s.getTitle());
        m.put("description", s.getDescription());
        m.put("niveau", s.getNiveau());
        m.put("profil", s.getProfil());
        m.put("ordre", s.getOrdre());
        m.put("badge", s.getBadge());
        m.put("emoji", s.getEmoji());
        m.put("accentColor", s.getAccentColor());
        m.put("tag", s.getTag());
        m.put("xp", s.getXp());
        return m;
    }

    private Map<String, Object> coursFlat(Cours c) {
        Map<String, Object> m = new HashMap<>();
        m.put("id", c.getId());
        m.put("title", c.getTitle());
        m.put("type", c.getType());
        m.put("xp", c.getXp());
        m.put("ordre", c.getOrdre());
        m.put("obligatoire", c.getObligatoire());
        m.put("duration", c.getDuration());
        m.put("description", c.getDescription());
        // Pour les cours de type "video", l'URL réelle est dans VideoCours
        String videoUrl = c.getVideoUrl();
        if ("video".equals(c.getType())) {
            var vc = videoCoursRepository.findByCoursId(c.getId());
            if (vc.isPresent() && vc.get().getVideoUrl() != null && !vc.get().getVideoUrl().isBlank()) {
                videoUrl = vc.get().getVideoUrl();
            }
        }
        m.put("url", videoUrl);
        m.put("videoUrl", videoUrl);
        // Pour les cours de type "text", inclure le contenu depuis TextCours
        if ("text".equals(c.getType())) {
            textCoursRepository.findByCoursId(c.getId())
                .ifPresent(tc -> m.put("content", tc.getContent()));
        }
        if (c.getSession() != null) {
            Map<String, Object> sess = new HashMap<>();
            sess.put("id", c.getSession().getId());
            sess.put("title", c.getSession().getTitle());
            m.put("session", sess);
        } else {
            m.put("session", null);
        }
        return m;
    }

    private Map<String, Object> quizFlat(Quiz q) {
        Map<String, Object> m = new HashMap<>();
        m.put("id", q.getId());
        m.put("type", q.getType());
        m.put("ordre", q.getOrdre());
        if (q.getSession() != null) {
            Map<String, Object> sess = new HashMap<>();
            sess.put("id", q.getSession().getId());
            sess.put("title", q.getSession().getTitle());
            m.put("session", sess);
        } else {
            m.put("session", null);
        }
        if (q.getCours() != null) {
            Map<String, Object> cours = new HashMap<>();
            cours.put("id", q.getCours().getId());
            cours.put("title", q.getCours().getTitle());
            m.put("cours", cours);
        } else {
            m.put("cours", null);
        }
        return m;
    }

    private Map<String, Object> questionFlat(Question q) {
        return questionFlat(q, false);
    }

    private Map<String, Object> questionFlat(Question q, boolean includeOptions) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", q.getId());
        m.put("questionText", q.getQuestionText());
        m.put("competenceTag", q.getCompetenceTag());
        m.put("ordre", q.getOrdre());
        if (q.getQuiz() != null) {
            Map<String, Object> quiz = new LinkedHashMap<>();
            quiz.put("id", q.getQuiz().getId());
            quiz.put("type", q.getQuiz().getType());
            m.put("quiz", quiz);
        } else {
            m.put("quiz", null);
        }
        if (includeOptions && q.getOptions() != null) {
            List<Map<String, Object>> opts = q.getOptions().stream()
                .map(o -> {
                    Map<String, Object> opt = new LinkedHashMap<>();
                    opt.put("id", o.getId());
                    opt.put("optionText", o.getOptionText());
                    opt.put("isCorrect", o.getIsCorrect());
                    opt.put("ordre", o.getOrdre());
                    return opt;
                }).toList();
            m.put("options", opts);
        } else {
            m.put("options", List.of());
        }
        return m;
    }

    private Map<String, Object> optionFlat(Option o) {
        Map<String, Object> m = new HashMap<>();
        m.put("id", o.getId());
        m.put("optionText", o.getOptionText());
        m.put("isCorrect", o.getIsCorrect());
        m.put("ordre", o.getOrdre());
        if (o.getQuestion() != null) {
            Map<String, Object> question = new HashMap<>();
            question.put("id", o.getQuestion().getId());
            question.put("questionText", o.getQuestion().getQuestionText());
            m.put("question", question);
        } else {
            m.put("question", null);
        }
        return m;
    }

    // ── SESSION CRUD ─────────────────────────────────────────────

    @PostMapping("/sessions")
    public ResponseEntity<Map<String, Object>> createSession(@RequestBody Session session) {
        Session saved = sessionService.createSession(session);
        // ✅ CORRIGÉ : filtre par niveau ET profil de la session créée
        adminLogService.logAndNotify("CREATE", "SESSION", saved.getId(),
                saved.getTitle(), getAdminEmail(),
                saved.getNiveau(), saved.getProfil());
        return ResponseEntity.ok(sessionFlat(saved));
    }

    @PutMapping("/sessions")
    public ResponseEntity<Map<String, Object>> updateSession(@RequestBody Session session) {
        Session updated = sessionService.updateSession(session);
        // ✅ CORRIGÉ : filtre par niveau ET profil de la session modifiée
        adminLogService.logAndNotify("UPDATE", "SESSION", updated.getId(),
                updated.getTitle(), getAdminEmail(),
                updated.getNiveau(), updated.getProfil());
        return ResponseEntity.ok(sessionFlat(updated));
    }

    @DeleteMapping("/sessions/{id}")
    public ResponseEntity<Void> deleteSession(@PathVariable Long id) {
        String title = "";
        Niveau niveau = null;
        Profil profil = null;
        try {
            Session s = sessionService.getSession(id);
            title  = s.getTitle();
            niveau = s.getNiveau();
            profil = s.getProfil();
        } catch (Exception ignored) {}
        sessionService.deleteSession(id);
        // ✅ CORRIGÉ : filtre par niveau ET profil
        adminLogService.logAndNotify("DELETE", "SESSION", id, title, getAdminEmail(), niveau, profil);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/sessions")
    public ResponseEntity<List<Map<String, Object>>> getAllSessions() {
        List<Map<String, Object>> result = sessionService.getAllSessions()
                .stream().map(this::sessionFlat).toList();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/sessions/{id}")
    public ResponseEntity<Map<String, Object>> getSession(@PathVariable Long id) {
        return ResponseEntity.ok(sessionFlat(sessionService.getSession(id)));
    }

    // ── COURSE CRUD ─────────────────────────────────────────────

    @PostMapping("/courses")
    public ResponseEntity<Map<String, Object>> createCourse(@RequestBody Cours cours) {
        Cours saved = coursService.createCours(cours);
        // ✅ CORRIGÉ : on remonte à la session parente pour obtenir niveau & profil
        Session parentSession = saved.getSession();
        adminLogService.logAndNotify("CREATE", "COURS", saved.getId(),
                saved.getTitle(), getAdminEmail(),
                resolveNiveauFromSession(parentSession),
                resolveProfilFromSession(parentSession));
        return ResponseEntity.ok(coursFlat(saved));
    }

    @PutMapping("/courses")
    public ResponseEntity<Map<String, Object>> updateCourse(@RequestBody Cours cours) {

        Cours updated = coursService.updateCours(cours);
        // textContent : Cours.content est déjà mappé depuis le JSON
        String textContent = cours.getContent();

        // ✅ FIX : si type "text", mettre à jour aussi la table TextCours
        if ("text".equals(updated.getType())) {
            String finalContent = (textContent != null && !textContent.isBlank()) ? textContent : "";
            textCoursRepository.findByCoursId(updated.getId()).ifPresentOrElse(
                tc -> { tc.setContent(finalContent); textCoursRepository.save(tc); },
                () -> {
                    com.example.demo.entity.TextCours tc = new com.example.demo.entity.TextCours();
                    tc.setCours(updated); tc.setContent(finalContent); textCoursRepository.save(tc);
                }
            );
        }

        // ✅ FIX : si type "video", mettre à jour aussi la table VideoCours
        if ("video".equals(updated.getType()) && updated.getVideoUrl() != null) {
            videoCoursRepository.findByCoursId(updated.getId()).ifPresentOrElse(
                vc -> {
                    vc.setVideoUrl(updated.getVideoUrl());
                    videoCoursRepository.save(vc);
                },
                () -> {
                    // Créer l'entrée VideoCours si elle n'existe pas encore
                    com.example.demo.entity.VideoCours vc = new com.example.demo.entity.VideoCours();
                    vc.setCours(updated);
                    vc.setVideoUrl(updated.getVideoUrl());
                    vc.setVideoTitre(updated.getTitle());
                    videoCoursRepository.save(vc);
                }
            );
        }

        // ✅ CORRIGÉ : remonte à la session parente
        Session parentSession = updated.getSession();
        adminLogService.logAndNotify("UPDATE", "COURS", updated.getId(),
                updated.getTitle(), getAdminEmail(),
                resolveNiveauFromSession(parentSession),
                resolveProfilFromSession(parentSession));
        return ResponseEntity.ok(coursFlat(updated));
    }

    @DeleteMapping("/courses/{id}")
    public ResponseEntity<Void> deleteCourse(@PathVariable Long id) {
        String title = "";
        Niveau niveau = null;
        Profil profil = null;
        try {
            Cours c = coursService.getCours(id);
            title  = c.getTitle();
            niveau = resolveNiveauFromSession(c.getSession());
            profil = resolveProfilFromSession(c.getSession());
        } catch (Exception ignored) {}
        coursService.deleteCours(id);
        // ✅ CORRIGÉ : filtre par niveau ET profil
        adminLogService.logAndNotify("DELETE", "COURS", id, title, getAdminEmail(), niveau, profil);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/courses")
    public ResponseEntity<List<Map<String, Object>>> getAllCourses() {
        List<Map<String, Object>> result = coursService.getAllCours()
                .stream().map(this::coursFlat).toList();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/courses/{id}")
    public ResponseEntity<Map<String, Object>> getCourse(@PathVariable Long id) {
        return ResponseEntity.ok(coursFlat(coursService.getCours(id)));
    }

    // ── QUIZ CRUD ───────────────────────────────────────────────

    @PostMapping("/quizzes")
    public ResponseEntity<Map<String, Object>> createQuiz(@RequestBody Quiz quiz) {
        Quiz saved = quizService.createQuiz(quiz);
        String title = "Quiz " + saved.getType() + " #" + saved.getId();
        // ✅ CORRIGÉ : remonte à la session parente pour niveau & profil
        Session parentSession = saved.getSession();
        adminLogService.logAndNotify("CREATE", "QUIZ", saved.getId(),
                title, getAdminEmail(),
                resolveNiveauFromSession(parentSession),
                resolveProfilFromSession(parentSession));
        return ResponseEntity.ok(quizFlat(saved));
    }

    @PutMapping("/quizzes")
    public ResponseEntity<Map<String, Object>> updateQuiz(@RequestBody Quiz quiz) {
        Quiz updated = quizService.updateQuiz(quiz);
        String title = "Quiz " + updated.getType() + " #" + updated.getId();
        // ✅ CORRIGÉ : remonte à la session parente
        Session parentSession = updated.getSession();
        adminLogService.logAndNotify("UPDATE", "QUIZ", updated.getId(),
                title, getAdminEmail(),
                resolveNiveauFromSession(parentSession),
                resolveProfilFromSession(parentSession));
        return ResponseEntity.ok(quizFlat(updated));
    }

    @DeleteMapping("/quizzes/{id}")
    public ResponseEntity<Void> deleteQuiz(@PathVariable Long id) {
        Niveau niveau = null;
        Profil profil = null;
        try {
            Quiz q = quizService.getQuiz(id);
            niveau = resolveNiveauFromSession(q.getSession());
            profil = resolveProfilFromSession(q.getSession());
        } catch (Exception ignored) {}
        quizService.deleteQuiz(id);
        // ✅ CORRIGÉ : filtre par niveau ET profil
        adminLogService.logAndNotify("DELETE", "QUIZ", id, "Quiz #" + id, getAdminEmail(), niveau, profil);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/quizzes")
    public ResponseEntity<List<Map<String, Object>>> getAllQuizzes() {
        List<Map<String, Object>> result = quizService.getAllQuiz()
                .stream().map(this::quizFlat).toList();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/quizzes/{id}")
    public ResponseEntity<Map<String, Object>> getQuiz(@PathVariable Long id) {
        return ResponseEntity.ok(quizFlat(quizService.getQuiz(id)));
    }

    // ── QUESTION CRUD ───────────────────────────────────────────

    @PostMapping("/questions")
    public ResponseEntity<Map<String, Object>> createQuestion(@RequestBody Question question) {
        Question saved = questionService.createQuestion(question);
        String title = saved.getQuestionText() != null
                ? saved.getQuestionText().substring(0, Math.min(60, saved.getQuestionText().length()))
                : "Question #" + saved.getId();
        // ✅ CORRIGÉ : remonte Quiz → Session pour niveau & profil
        Session parentSession = (saved.getQuiz() != null) ? saved.getQuiz().getSession() : null;
        adminLogService.logAndNotify("CREATE", "QUESTION", saved.getId(),
                title, getAdminEmail(),
                resolveNiveauFromSession(parentSession),
                resolveProfilFromSession(parentSession));
        return ResponseEntity.ok(questionFlat(saved));
    }

    @PutMapping("/questions/{id}")
    public ResponseEntity<Map<String, Object>> updateQuestion(@PathVariable Long id,
                                                               @RequestBody Question question) {
        Question updated = questionService.updateQuestion(id, question);
        String title = updated.getQuestionText() != null
                ? updated.getQuestionText().substring(0, Math.min(60, updated.getQuestionText().length()))
                : "Question #" + id;
        // ✅ CORRIGÉ : remonte Quiz → Session
        Session parentSession = (updated.getQuiz() != null) ? updated.getQuiz().getSession() : null;
        adminLogService.logAndNotify("UPDATE", "QUESTION", id, title, getAdminEmail(),
                resolveNiveauFromSession(parentSession),
                resolveProfilFromSession(parentSession));
        return ResponseEntity.ok(questionFlat(updated));
    }

    @DeleteMapping("/questions/{id}")
    public ResponseEntity<Void> deleteQuestion(@PathVariable Long id) {
        Niveau niveau = null;
        Profil profil = null;
        try {
            Question q = questionService.getQuestion(id);
            Session parentSession = (q.getQuiz() != null) ? q.getQuiz().getSession() : null;
            niveau = resolveNiveauFromSession(parentSession);
            profil = resolveProfilFromSession(parentSession);
        } catch (Exception ignored) {}
        questionService.deleteQuestion(id);
        // ✅ CORRIGÉ : filtre par niveau ET profil
        adminLogService.logAndNotify("DELETE", "QUESTION", id, "Question #" + id,
                getAdminEmail(), niveau, profil);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/questions")
    public ResponseEntity<List<Map<String, Object>>> getAllQuestions() {
        List<Map<String, Object>> result = questionService.getAllQuestions()
                .stream().map(this::questionFlat).toList();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/questions/{id}")
    public ResponseEntity<Map<String, Object>> getQuestion(@PathVariable Long id) {
        return ResponseEntity.ok(questionFlat(questionService.getQuestion(id), true));
    }

    // ── OPTION CRUD ─────────────────────────────────────────────

    @PostMapping("/options")
    public ResponseEntity<Map<String, Object>> createOption(@RequestBody Option option) {
        Option saved = optionService.createOption(option);
        String title = saved.getOptionText() != null
                ? saved.getOptionText().substring(0, Math.min(60, saved.getOptionText().length()))
                : "Option #" + saved.getId();
        // ✅ CORRIGÉ : remonte Option → Question → Quiz → Session
        Session parentSession = resolveSessionFromOption(saved);
        adminLogService.logAndNotify("CREATE", "OPTION", saved.getId(),
                title, getAdminEmail(),
                resolveNiveauFromSession(parentSession),
                resolveProfilFromSession(parentSession));
        return ResponseEntity.ok(optionFlat(saved));
    }

    @PutMapping("/options")
    public ResponseEntity<Map<String, Object>> updateOption(@RequestBody Option option) {
        Option updated = optionService.updateOption(option);
        String title = updated.getOptionText() != null
                ? updated.getOptionText().substring(0, Math.min(60, updated.getOptionText().length()))
                : "Option #" + updated.getId();
        // ✅ CORRIGÉ : remonte Option → Question → Quiz → Session
        Session parentSession = resolveSessionFromOption(updated);
        adminLogService.logAndNotify("UPDATE", "OPTION", updated.getId(),
                title, getAdminEmail(),
                resolveNiveauFromSession(parentSession),
                resolveProfilFromSession(parentSession));
        return ResponseEntity.ok(optionFlat(updated));
    }

    @DeleteMapping("/options/{id}")
    public ResponseEntity<Void> deleteOption(@PathVariable Long id) {
        Niveau niveau = null;
        Profil profil = null;
        try {
            Option o = optionService.getOption(id);
            Session parentSession = resolveSessionFromOption(o);
            niveau = resolveNiveauFromSession(parentSession);
            profil = resolveProfilFromSession(parentSession);
        } catch (Exception ignored) {}
        optionService.deleteOption(id);
        // ✅ CORRIGÉ : filtre par niveau ET profil
        adminLogService.logAndNotify("DELETE", "OPTION", id, "Option #" + id,
                getAdminEmail(), niveau, profil);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/options")
    public ResponseEntity<List<Map<String, Object>>> getAllOptions() {
        List<Map<String, Object>> result = optionService.getAllOptions()
                .stream().map(this::optionFlat).toList();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/options/{id}")
    public ResponseEntity<Map<String, Object>> getOption(@PathVariable Long id) {
        return ResponseEntity.ok(optionFlat(optionService.getOption(id)));
    }

    // ── Helper : remonte Option → Question → Quiz → Session ──────
    private Session resolveSessionFromOption(Option option) {
        try {
            if (option.getQuestion() != null && option.getQuestion().getQuiz() != null) {
                return option.getQuestion().getQuiz().getSession();
            }
        } catch (Exception ignored) {}
        return null;
    }

    // ── STATS FOR ADMIN DASHBOARD ────────────────────────────────

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        Map<String, Object> stats = new LinkedHashMap<>();

        long totalUsers    = userRepository.count();
        long totalEnfants  = userRepository.countByRole(Role.ENFANT);
        long totalPros     = userRepository.countByRole(Role.PROFESSIONNEL);
        long newToday      = userRepository.countNewUsersToday();

        stats.put("totalUsers",   totalUsers);
        stats.put("totalEnfants", totalEnfants);
        stats.put("totalPros",    totalPros);
        stats.put("newToday",     newToday);

        Map<String, Long> niveauxEnfant = new LinkedHashMap<>();
        niveauxEnfant.put("DEBUTANT",      userRepository.countByNiveau(Niveau.DEBUTANT));
        niveauxEnfant.put("INTERMEDIAIRE", userRepository.countByNiveau(Niveau.INTERMEDIAIRE));
        niveauxEnfant.put("EXPERT",        userRepository.countByNiveau(Niveau.EXPERT));
        stats.put("niveauxEnfant", niveauxEnfant);

        Double avgScore    = scoreRepository.findAverageScore();
        Double avgEnfant   = scoreRepository.findAverageScoreEnfant();
        Double avgPro      = scoreRepository.findAverageScorePro();
        long   totalScores = scoreRepository.count();
        long   totalAnswers = userAnswerRepository.count();

        stats.put("avgScore",     avgScore    != null ? Math.round(avgScore * 10.0) / 10.0   : 0);
        stats.put("avgEnfant",    avgEnfant   != null ? Math.round(avgEnfant * 10.0) / 10.0  : 0);
        stats.put("avgPro",       avgPro      != null ? Math.round(avgPro * 10.0) / 10.0     : 0);
        stats.put("totalQuizzes", totalScores);
        stats.put("totalAnswers", totalAnswers);

        long totalSessions = sessionService.getAllSessions().size();
        stats.put("totalSessions", totalSessions);

        return ResponseEntity.ok(stats);
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @PutMapping("/users/{id}/block")
    public ResponseEntity<Map<String, Object>> blockUser(
            @PathVariable Long id,
            @RequestParam(required = false) Integer days) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        // ✅ Sauvegarder le niveau avant blocage admin (pour restauration au débloquage)
        if (user.getNiveau() != null && user.getNiveauAvantBlocage() == null) {
            user.setNiveauAvantBlocage(user.getNiveau());
        }

        user.setActif(false);
        user.setBlockedUntil(days != null ? LocalDateTime.now().plusDays(days) : null);
        userRepository.save(user);

        Map<String, Object> resp = new HashMap<>();
        resp.put("message", days != null
                ? "Utilisateur bloqué pour " + days + " jour(s)"
                : "Utilisateur bloqué indéfiniment");
        resp.put("blockedUntil", user.getBlockedUntil());
        return ResponseEntity.ok(resp);
    }

    @PutMapping("/users/{id}/unblock")
    public ResponseEntity<Map<String, Object>> unblockUser(@PathVariable Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        user.setActif(true);
        user.setBlockedUntil(null);

        // ✅ Restaurer le niveau sauvegardé avant le blocage
        Niveau niveauRestauré = null;
        if (user.getNiveauAvantBlocage() != null) {
            niveauRestauré = user.getNiveauAvantBlocage();
            user.setNiveau(niveauRestauré);
            user.setNiveauAvantBlocage(null); // effacer la sauvegarde après restauration
        }

        userRepository.save(user);

        // ✅ Envoi d'un email de notification à l'utilisateur
        if (mailSender != null && user.getEmail() != null) {
            try {
                String userName = (user.getPrenom() != null && !user.getPrenom().isBlank())
                        ? user.getPrenom()
                        : user.getEmail();
                SimpleMailMessage mail = new SimpleMailMessage();
                mail.setFrom(fromEmail);
                mail.setTo(user.getEmail());
                mail.setSubject("SafeCyber Academy — Votre compte a été réactivé");
                mail.setText(
                    "Bonjour " + userName + ",\n\n" +
                    "Nous vous informons que la suspension de votre compte SafeCyber Academy a été levée par un administrateur.\n\n" +
                    "Vous pouvez désormais vous reconnecter à votre espace et reprendre votre apprentissage.\n\n" +
                    "Si vous avez des questions, n'hésitez pas à nous contacter.\n\n" +
                    "Cordialement,\n" +
                    "L'équipe SafeCyber Academy"
                );
                mailSender.send(mail);
                System.out.println("✅ Email de réactivation envoyé à " + user.getEmail());
            } catch (Exception e) {
                System.err.println("⚠️ Erreur envoi email réactivation : " + e.getMessage());
            }
        }

        Map<String, Object> resp = new HashMap<>();
        resp.put("message", "Utilisateur réactivé avec succès");
        if (niveauRestauré != null) {
            resp.put("niveauRestauré", niveauRestauré.name());
            resp.put("niveauInfo", "Le niveau " + niveauRestauré.name() + " a été restauré automatiquement.");
        }
        return ResponseEntity.ok(resp);
    }
}




