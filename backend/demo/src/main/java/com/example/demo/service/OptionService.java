package com.example.demo.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.entity.Option;
import com.example.demo.repository.OptionRepository;

@Service
public class OptionService {

    @Autowired
    private OptionRepository optionRepository;

    // Ajouter une option
    public Option saveOption(Option option) {
        return optionRepository.save(option);
    }

    // Récupérer toutes les options
    public List<Option> getAllOptions() {
        return optionRepository.findAll();
    }

    // Récupérer les options d'une question
    public List<Option> getOptionsByQuestionId(Long questionId) {
        return optionRepository.findByQuestionId(questionId);
    }

    // Supprimer une option
    public void deleteOption(Long id) {
        optionRepository.deleteById(id);
    }

    // Trouver l'option correcte d'une question
    public Option getCorrectOption(Long questionId) {

        List<Option> options = optionRepository.findByQuestionId(questionId);

        for (Option option : options) {
            if (Boolean.TRUE.equals(option.getIsCorrect())) {
                return option;
            }
        }

        return null;
    }
}