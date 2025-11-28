package com.taskmanagement.service;

import com.taskmanagement.dto.task.TaskHistoryDto;
import com.taskmanagement.model.Task;
import com.taskmanagement.model.User;

import java.util.List;

public interface TaskHistoryService {
    void logTaskCreation(Task task, User createdBy);
    void logTaskUpdate(Task task, User changedBy, String action, String details);
    void logTaskStatusChange(Task task, User changedBy, String oldStatus, String newStatus);
    void logTaskAssignment(Task task, User changedBy, String action);
    List<TaskHistoryDto> getTaskHistory(Long taskId);
    List<TaskHistoryDto> getUserHistory(Long userId);
    List<TaskHistoryDto> getHistoryByAction(String action);
}
