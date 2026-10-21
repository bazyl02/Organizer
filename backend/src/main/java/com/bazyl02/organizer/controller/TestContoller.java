package com.bazyl02.organizer.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TestContoller {

    @GetMapping("/API/hello")
    public String hello(){
        return "Hello test";
    }
}
