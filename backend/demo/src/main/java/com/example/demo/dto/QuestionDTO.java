package com.example.demo.dto;

import java.util.List;

public class QuestionDTO {
    private Long id;
    private String questionText;
    private String competenceTag;
    private Integer ordre;     // display order in quiz
    private List<OptionDTO> options;

    public QuestionDTO() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getQuestionText() { return questionText; }
    public void setQuestionText(String questionText) { this.questionText = questionText; }

    public String getCompetenceTag() { return competenceTag; }
    public void setCompetenceTag(String competenceTag) { this.competenceTag = competenceTag; }

    public Integer getOrdre() { return ordre; }
    public void setOrdre(Integer ordre) { this.ordre = ordre; }

    public List<OptionDTO> getOptions() { return options; }
    public void setOptions(List<OptionDTO> options) { this.options = options; }
}

/*package com.example.demo.dto;

public class QuestionDTO {
    private Long id;
    private String questionText;
    private String opt1;
    private String opt2;
    private String opt3;
    private String opt4;
    private String correctOpti;

    public QuestionDTO() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getQuestionText() { return questionText; }
    public void setQuestionText(String q) { this.questionText = q; }

    public String getOpt1() { return opt1; }
    public void setOpt1(String opt1) { this.opt1 = opt1; }

    public String getOpt2() { return opt2; }
    public void setOpt2(String opt2) { this.opt2 = opt2; }

    public String getOpt3() { return opt3; }
    public void setOpt3(String opt3) { this.opt3 = opt3; }

    public String getOpt4() { return opt4; }
    public void setOpt4(String opt4) { this.opt4 = opt4; }

    public String getCorrectOpti() { return correctOpti; }
    public void setCorrectOpti(String c) { this.correctOpti = c; }
}
*/