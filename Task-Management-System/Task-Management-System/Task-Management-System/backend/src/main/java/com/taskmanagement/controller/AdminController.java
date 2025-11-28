package com.taskmanagement.controller;

import com.taskmanagement.service.TaskService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:3000", "http://127.0.0.1:5173"}, maxAge = 3600, allowCredentials = "true")
@RequiredArgsConstructor
@Tag(name = "Admin", description = "Admin management APIs")
public class AdminController {

    private final TaskService taskService;

    @DeleteMapping("/tasks/{id}")
    @Operation(summary = "Admin delete task")
    public ResponseEntity<Void> adminDeleteTask(@PathVariable Long id) {
        taskService.deleteTask(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/database/cleanup")
    @Operation(summary = "Database cleanup operation")
    public ResponseEntity<String> databaseCleanup(@RequestBody Map<String, Object> request) {
        String operation = (String) request.get("operation");
        Long taskId = ((Number) request.get("taskId")).longValue();
        Boolean cascade = (Boolean) request.get("cascade");
        
        if ("delete_task".equals(operation) && cascade) {
            taskService.deleteTaskWithCleanup(taskId);
            return ResponseEntity.ok("Task deleted successfully with cascade");
        }
        
        return ResponseEntity.badRequest().body("Invalid operation");
    }

    @DeleteMapping("/tasks/{id}/force")
    @Operation(summary = "Force delete task with all dependencies")
    public ResponseEntity<Void> forceDeleteTask(@PathVariable Long id) {
        taskService.deleteTaskWithCleanup(id);
        return ResponseEntity.noContent().build();
    }
}
