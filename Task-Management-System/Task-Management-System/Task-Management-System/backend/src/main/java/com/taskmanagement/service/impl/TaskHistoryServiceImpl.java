package com.taskmanagement.service.impl;

import com.taskmanagement.dto.task.TaskHistoryDto;
import com.taskmanagement.mapper.TaskMapper;
import com.taskmanagement.model.Task;
import com.taskmanagement.model.TaskHistory;
import com.taskmanagement.model.User;
import com.taskmanagement.repository.TaskHistoryRepository;
import com.taskmanagement.service.TaskHistoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TaskHistoryServiceImpl implements TaskHistoryService {

    private final TaskHistoryRepository taskHistoryRepository;
    private final TaskMapper taskMapper;

    @Override
    @Transactional
    public void logTaskCreation(Task task, User createdBy) {
        TaskHistory history = TaskHistory.createHistory(task, createdBy, "CREATED", "Task was created");
        taskHistoryRepository.save(history);
    }

    @Override
    @Transactional
    public void logTaskUpdate(Task task, User changedBy, String action, String details) {
        TaskHistory history = TaskHistory.createHistory(task, changedBy, action, details);
        taskHistoryRepository.save(history);
    }

    @Override
    @Transactional
    public void logTaskStatusChange(Task task, User changedBy, String oldStatus, String newStatus) {
        TaskHistory history = TaskHistory.createHistory(task, changedBy, "STATUS_CHANGED",
            String.format("Status changed from %s to %s", oldStatus, newStatus));
        taskHistoryRepository.save(history);
    }

    @Override
    @Transactional
    public void logTaskAssignment(Task task, User changedBy, String action) {
        String details = action.equals("ASSIGNED") ? "Task was assigned to user" : "User was unassigned from task";
        TaskHistory history = TaskHistory.createHistory(task, changedBy, action, details);
        taskHistoryRepository.save(history);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TaskHistoryDto> getTaskHistory(Long taskId) {
        List<TaskHistory> histories = taskHistoryRepository.findByTaskIdOrderByCreatedAtDesc(taskId);
        return histories.stream()
            .map(taskMapper::toHistoryDto)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<TaskHistoryDto> getUserHistory(Long userId) {
        List<TaskHistory> histories = taskHistoryRepository.findByChangedByIdOrderByCreatedAtDesc(userId);
        return histories.stream()
            .map(taskMapper::toHistoryDto)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<TaskHistoryDto> getHistoryByAction(String action) {
        List<TaskHistory> histories = taskHistoryRepository.findByActionOrderByCreatedAtDesc(action);
        return histories.stream()
            .map(taskMapper::toHistoryDto)
            .collect(Collectors.toList());
    }
}
