package com.example.demo.entity;

import java.time.LocalDateTime;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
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
@JsonIgnoreProperties(ignoreUnknown = true)
public class UserAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "TEXT")
    private String selectedOption;

    private Boolean isCorrect;

    // ✅ FIX: TEXT pour éviter Data truncation sur VARCHAR(255) par défaut
    @Column(columnDefinition = "TEXT")
    private String competenceType;

    private LocalDateTime dateAnswered;

    // ======= Relations =======

    // ✅ FIX CRITIQUE: @JsonProperty(READ_ONLY) au lieu de @JsonIgnore sur 'user'
    // - @JsonIgnore bloque AUSSI la désérialisation → user_id = NULL en BDD (BUG !)
    // - @JsonProperty(READ_ONLY) :
    //     → AUTORISE la désérialisation (POST body: { "user": { "id": 111 } }) ✅
    //     → BLOQUE la sérialisation (évite boucle circulaire User → UserAnswers → User) ✅
    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne
    @JoinColumn(name = "question_id")
    private Question question;

    // ✅ FIX: @JsonIgnore pour casser Score → UserAnswer → Score
    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "score_id")
    private Score score;

    // ✅ FIX: @JsonIgnore pour éviter la sérialisation des recommandations (non utile en réponse)
    @JsonIgnore
    @OneToMany(mappedBy = "userAnswer", cascade = CascadeType.ALL)
    private List<Recommandation> recommendations;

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
    public void setSelectedOption(String selectedOption) { this.selectedOption = selectedOption; }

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


