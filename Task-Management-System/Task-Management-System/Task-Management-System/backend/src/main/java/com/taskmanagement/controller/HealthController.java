package com.taskmanagement.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {

    @GetMapping("/test")
    public String test() {
        return "Task Management System Backend - Running on port 9191";
    }

    @GetMapping("/health")
    public String health() {
        return "Backend is working!";
    }
}
