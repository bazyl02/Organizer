package com.bazyl02.organizer.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class TestContoller {

    @GetMapping("/api/hello")
    public Map<String,String> hello(){
        return Map.of("message","Hello from Spring Boot! :D");
    }
}
