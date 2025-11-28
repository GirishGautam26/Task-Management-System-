package com.taskmanagement.controller;

import com.taskmanagement.dto.task.TaskDto;
import com.taskmanagement.dto.task.TaskSearchRequest;
import com.taskmanagement.service.TaskSearchService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.CrossOrigin;

import java.util.List;

@RestController
@RequestMapping("/api/tasks/search")
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
public class TaskSearchController {
    @Autowired
    private TaskSearchService taskSearchService;

    @PostMapping
    public ResponseEntity<List<TaskDto>> searchTasks(@RequestBody TaskSearchRequest request) {
        List<TaskDto> results = taskSearchService.searchTasks(request);
        return ResponseEntity.ok(results);
    }
}
