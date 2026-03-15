package com.example.demo.dto;

public class OptionDTO {
    private Long id;
    private String optionText;
    private Boolean isCorrect;

    public OptionDTO() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getOptionText() { return optionText; }
    public void setOptionText(String optionText) { this.optionText = optionText; }

    public Boolean getIsCorrect() { return isCorrect; }
    public void setIsCorrect(Boolean isCorrect) { this.isCorrect = isCorrect; }
}