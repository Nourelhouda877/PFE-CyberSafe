package com.example.demo.controller;

import com.example.demo.dto.QuestionDTO;
import com.example.demo.entity.Question;
import com.example.demo.service.QuestionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/questions")
public class QuestionController {

    private final QuestionService questionService;

    public QuestionController(QuestionService questionService){
        this.questionService = questionService;
    }

    @PostMapping
    public Question createQuestion(@RequestBody Question question){
        return questionService.createQuestion(question);
    }

    @GetMapping("/{id}")
    public Question getQuestion(@PathVariable Long id){
        return questionService.getQuestion(id);
    }

    @GetMapping
    public List<Question> getAllQuestions(){
        return questionService.getAllQuestions();
    }

    @PutMapping("/{id}")
    public Question updateQuestion(@PathVariable Long id, @RequestBody Question question) {
        return questionService.updateQuestion(id, question);
    }

    @DeleteMapping("/{id}")
    public void deleteQuestion(@PathVariable Long id){
        questionService.deleteQuestion(id);
    }

    // ─── DTO Endpoints (for Frontend) ──────────────────────────

    /**
     * GET /api/questions/dto?quizId=1
     * Returns questions as DTOs with all necessary fields
     */
    @GetMapping("/dto")
    public ResponseEntity<List<QuestionDTO>> getQuestionsByQuizDTO(@RequestParam(required = false) Long quizId) {
        if (quizId != null) {
            return ResponseEntity.ok(questionService.getQuestionDTOByQuizId(quizId));
        }
        return ResponseEntity.ok(questionService.getAllQuestionDTOs());
    }

    /**
     * GET /api/questions/dto/{id}
     * Returns a single question as DTO
     */
    @GetMapping("/dto/{id}")
    public ResponseEntity<QuestionDTO> getQuestionDTO(@PathVariable Long id) {
        return ResponseEntity.ok(questionService.getQuestionDTOById(id));
    }

    // ─── Legacy Endpoints (keep for backwards compatibility) ────

    @GetMapping("/quiz/{quizId}")
    public List<Question> getQuestionsByQuiz(@PathVariable Long quizId){
        return questionService.getQuestionsByQuizId(quizId);
    }
}

