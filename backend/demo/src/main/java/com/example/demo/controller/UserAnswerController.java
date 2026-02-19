package com.example.demo.controller;

import com.example.demo.entity.UserAnswer;
import com.example.demo.service.UserAnswerService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/user-answers")
public class UserAnswerController {

    private final UserAnswerService userAnswerService;

    public UserAnswerController(UserAnswerService userAnswerService){
        this.userAnswerService = userAnswerService;
    }

    @PostMapping
    public UserAnswer saveAnswer(@RequestBody UserAnswer answer){
        return userAnswerService.saveAnswer(answer);
    }

    @GetMapping("/user/{userId}")
    public List<UserAnswer> getAnswersByUser(@PathVariable Long userId){
        return userAnswerService.getAnswersByUser(userId);
    }

    @DeleteMapping("/{id}")
    public void deleteAnswer(@PathVariable Long id){
        userAnswerService.deleteAnswer(id);
    }
}
