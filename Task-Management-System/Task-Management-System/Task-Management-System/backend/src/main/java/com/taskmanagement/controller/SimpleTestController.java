package com.taskmanagement.controller;

import org.springframework.web.bind.annotation.GetMapping;

// Duplicate test controller was causing ambiguous mapping with TestController.
// RestController annotation intentionally removed to disable this bean.
public class SimpleTestController {

    @GetMapping("/test")
    public String test() {
        return "Backend is working!";
    }
}
