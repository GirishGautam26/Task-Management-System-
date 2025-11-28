package com.taskmanagement.controller;

import com.taskmanagement.dto.task.TaskHistoryDto;
import com.taskmanagement.service.TaskHistoryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/task-history")
@RequiredArgsConstructor
@Tag(name = "Task History", description = "Task history and audit trail APIs")
public class TaskHistoryController {

    private final TaskHistoryService taskHistoryService;

    @GetMapping("/task/{taskId}")
    @Operation(summary = "Get history for a specific task")
    public ResponseEntity<List<TaskHistoryDto>> getTaskHistory(@PathVariable Long taskId) {
        return ResponseEntity.ok(taskHistoryService.getTaskHistory(taskId));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get history of changes made by a specific user")
    public ResponseEntity<List<TaskHistoryDto>> getUserHistory(@PathVariable Long userId) {
        return ResponseEntity.ok(taskHistoryService.getUserHistory(userId));
    }

    @GetMapping("/action/{action}")
    @Operation(summary = "Get history entries by action type")
    public ResponseEntity<List<TaskHistoryDto>> getHistoryByAction(@PathVariable String action) {
        return ResponseEntity.ok(taskHistoryService.getHistoryByAction(action));
    }
}
