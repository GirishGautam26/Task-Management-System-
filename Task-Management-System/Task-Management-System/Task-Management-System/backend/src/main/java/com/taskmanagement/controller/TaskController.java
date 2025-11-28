package com.taskmanagement.controller;

import com.taskmanagement.dto.task.CreateTaskRequest;
import com.taskmanagement.dto.task.TaskDto;
import com.taskmanagement.dto.task.UpdateTaskRequest;
import com.taskmanagement.service.TaskService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:3000", "http://127.0.0.1:5173"}, maxAge = 3600, allowCredentials = "true")
@RequiredArgsConstructor
@Tag(name = "Tasks", description = "Task management APIs")
public class TaskController {

    private final TaskService taskService;

    @GetMapping
    @Operation(summary = "Get all tasks for the current user")
    public ResponseEntity<List<TaskDto>> getUserTasks(
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(taskService.getUserTasks(status));
    }

    @GetMapping("/all")
    @Operation(summary = "Get all tasks")
    public ResponseEntity<List<TaskDto>> getAllTasks() {
        return ResponseEntity.ok(taskService.getAllTasks());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get task by ID")
    public ResponseEntity<TaskDto> getTaskById(@PathVariable Long id) {
        return ResponseEntity.ok(taskService.getTaskById(id));
    }

    @PostMapping
    @Operation(summary = "Create a new task")
    public ResponseEntity<TaskDto> createTask(@Valid @RequestBody CreateTaskRequest createTaskRequest) {
        return ResponseEntity.ok(taskService.createTask(createTaskRequest));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a task")
    public ResponseEntity<TaskDto> updateTask(
            @PathVariable Long id,
            @Valid @RequestBody UpdateTaskRequest updateTaskRequest) {
        return ResponseEntity.ok(taskService.updateTask(id, updateTaskRequest));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a task")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id) {
        taskService.deleteTask(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}/history")
    @Operation(summary = "Delete task history for a task")
    public ResponseEntity<Void> deleteTaskHistory(@PathVariable Long id) {
        taskService.deleteTaskHistory(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/bulk-delete")
    @Operation(summary = "Bulk delete tasks")
    public ResponseEntity<Void> bulkDeleteTasks(@RequestBody List<Long> taskIds) {
        taskService.bulkDeleteTasks(taskIds);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}/cleanup")
    @Operation(summary = "Delete task with full cleanup")
    public ResponseEntity<Void> deleteTaskWithCleanup(@PathVariable Long id) {
        taskService.deleteTaskWithCleanup(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{taskId}/assign/{userId}")
    @Operation(summary = "Assign a task to a user")
    public ResponseEntity<TaskDto> assignTaskToUser(
            @PathVariable Long taskId,
            @PathVariable Long userId) {
        return ResponseEntity.ok(taskService.assignTaskToUser(taskId, userId));
    }

    @PutMapping("/{taskId}/unassign/{userId}")
    @Operation(summary = "Unassign a user from a task")
    public ResponseEntity<TaskDto> unassignTaskFromUser(
            @PathVariable Long taskId,
            @PathVariable Long userId) {
        return ResponseEntity.ok(taskService.unassignTaskFromUser(taskId, userId));
    }

    @GetMapping("/assigned/{userId}")
    @Operation(summary = "Get tasks assigned to a specific user")
    public ResponseEntity<List<TaskDto>> getTasksByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(taskService.getTasksByUserId(userId));
    }

    @PutMapping("/{taskId}/status")
    @Operation(summary = "Update task status")
    public ResponseEntity<TaskDto> updateTaskStatus(
            @PathVariable Long taskId,
            @RequestParam String status) {
        return ResponseEntity.ok(taskService.updateTaskStatus(taskId, status));
    }

    @PostMapping("/bulk-assign")
    @Operation(summary = "Bulk assign tasks to users")
    public ResponseEntity<List<TaskDto>> bulkAssignTasks(@RequestBody List<Long> taskIds, @RequestParam Long userId) {
        return ResponseEntity.ok(taskService.bulkAssignTasks(taskIds, userId));
    }

    @PutMapping("/{id}/approve")
    @Operation(summary = "Approve task (admin only)")
    public ResponseEntity<TaskDto> approveTask(@PathVariable Long id) {
        return ResponseEntity.ok(taskService.approveTask(id));
    }

    @PutMapping("/{id}/reject")
    @Operation(summary = "Reject task (admin only)")
    public ResponseEntity<TaskDto> rejectTask(@PathVariable Long id) {
        return ResponseEntity.ok(taskService.rejectTask(id));
    }

    @GetMapping("/pending")
    @Operation(summary = "Get all pending tasks for approval (admin only)")
    public ResponseEntity<List<TaskDto>> getPendingTasks() {
        return ResponseEntity.ok(taskService.getPendingTasks());
    }
}
