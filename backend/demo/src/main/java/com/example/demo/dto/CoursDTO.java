package com.example.demo.dto;

public class CoursDTO {
    private Long id;
    private String title;
    private String type;
    private Integer xp;
    private Integer ordre;
    private Boolean obligatoire;
    private String duration;    // "5 min", "7 min", etc.
    private String description; // course description

    // text
    private String content;

    // video
    private String videoUrl;
    private String videoTitre;
    private String videoDesc;

    // game
    private String gameUrl;

    // quiz
    private QuizDTO quiz;

    public CoursDTO() {}

    // Getters & Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public Integer getXp() { return xp; }
    public void setXp(Integer xp) { this.xp = xp; }

    public Integer getOrdre() { return ordre; }
    public void setOrdre(Integer ordre) { this.ordre = ordre; }

    public Boolean getObligatoire() { return obligatoire; }
    public void setObligatoire(Boolean obligatoire) { this.obligatoire = obligatoire; }

    public String getDuration() { return duration; }
    public void setDuration(String duration) { this.duration = duration; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public String getVideoUrl() { return videoUrl; }
    public void setVideoUrl(String videoUrl) { this.videoUrl = videoUrl; }

    public String getVideoTitre() { return videoTitre; }
    public void setVideoTitre(String videoTitre) { this.videoTitre = videoTitre; }

    public String getVideoDesc() { return videoDesc; }
    public void setVideoDesc(String videoDesc) { this.videoDesc = videoDesc; }

    public String getGameUrl() { return gameUrl; }
    public void setGameUrl(String gameUrl) { this.gameUrl = gameUrl; }

    public QuizDTO getQuiz() { return quiz; }
    public void setQuiz(QuizDTO quiz) { this.quiz = quiz; }
}