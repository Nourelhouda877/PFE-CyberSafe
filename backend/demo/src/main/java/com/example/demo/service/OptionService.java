package com.example.demo.service;

import com.example.demo.entity.Option;
import com.example.demo.repository.OptionRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class OptionService {

    private final OptionRepository optionRepository;

    public OptionService(OptionRepository optionRepository) {
        this.optionRepository = optionRepository;
    }

    public Option createOption(Option option) {
        return optionRepository.save(option);
    }

    public Option updateOption(Option option) {
        return optionRepository.save(option);
    }

    public Option getOption(Long id) {
        return optionRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Option not found with id: " + id));
    }

    public List<Option> getAllOptions() {
        return optionRepository.findAll();
    }

    public void deleteOption(Long id) {
        optionRepository.deleteById(id);
    }
}