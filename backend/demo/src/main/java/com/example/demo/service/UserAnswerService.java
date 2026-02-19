package com.example.demo.service;

import com.example.demo.entity.UserAnswer;
import com.example.demo.repository.UserAnswerRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserAnswerService {

    private final UserAnswerRepository userAnswerRepository;

    public UserAnswerService(UserAnswerRepository userAnswerRepository){
        this.userAnswerRepository = userAnswerRepository;
    }

    public UserAnswer saveAnswer(UserAnswer answer){
        return userAnswerRepository.save(answer);
    }

    public List<UserAnswer> getAnswersByUser(Long userId){
        return userAnswerRepository.findByUserId(userId);
    }

    public void deleteAnswer(Long id){
        userAnswerRepository.deleteById(id);
    }
}
