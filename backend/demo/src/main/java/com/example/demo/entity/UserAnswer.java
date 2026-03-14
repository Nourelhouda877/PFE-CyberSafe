package com.example.demo.entity;

import java.time.LocalDateTime;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

@Entity
@Table(name = "user_answers")
public class UserAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String selectedOption;

    private Boolean isCorrect;

    private String competenceType;

    private LocalDateTime dateAnswered;

    // ======= Relations =======

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;  // Chaque réponse appartient à un utilisateur

    @ManyToOne
    @JoinColumn(name = "question_id")
    private Question question;  // Chaque réponse correspond à une question

    @ManyToOne
    @JoinColumn(name = "score_id")
    private Score score;  // Chaque réponse peut être liée à un score global

    @OneToMany(mappedBy = "userAnswer", cascade = CascadeType.ALL)
    private List<Recommandation> recommendations; // Une réponse peut générer plusieurs recommandations

    // ======= Constructors =======
    public UserAnswer() {}

    public UserAnswer(Long id, String selectedOption, Boolean isCorrect, String competenceType,
                      LocalDateTime dateAnswered, User user, Question question, Score score) {
        this.id = id;
        this.selectedOption = selectedOption;
        this.isCorrect = isCorrect;
        this.competenceType = competenceType;
        this.dateAnswered = dateAnswered;
        this.user = user;
        this.question = question;
        this.score = score;
    }

    // ======= Getters & Setters =======
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSelectedOption() { return selectedOption; }
    public void setSelectedOption(Option selectedOption2) { this.selectedOption = selectedOption2; }

    public Boolean getIsCorrect() { return isCorrect; }
    public void setIsCorrect(Boolean isCorrect) { this.isCorrect = isCorrect; }

    public String getCompetenceType() { return competenceType; }
    public void setCompetenceType(String competenceType) { this.competenceType = competenceType; }

    public LocalDateTime getDateAnswered() { return dateAnswered; }
    public void setDateAnswered(LocalDateTime dateAnswered) { this.dateAnswered = dateAnswered; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public Question getQuestion() { return question; }
    public void setQuestion(Question question) { this.question = question; }

    public Score getScore() { return score; }
    public void setScore(Score score) { this.score = score; }

    public List<Recommandation> getRecommendations() { return recommendations; }
    public void setRecommendations(List<Recommandation> recommendations) { this.recommendations = recommendations; }
}