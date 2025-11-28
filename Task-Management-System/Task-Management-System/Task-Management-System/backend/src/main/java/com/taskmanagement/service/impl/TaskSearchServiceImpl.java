package com.taskmanagement.service.impl;

import com.taskmanagement.dto.task.TaskDto;
import com.taskmanagement.dto.task.TaskSearchRequest;
import com.taskmanagement.model.Task;
import com.taskmanagement.repository.TaskRepository;
import com.taskmanagement.service.TaskSearchService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class TaskSearchServiceImpl implements TaskSearchService {

    @Autowired
    private TaskRepository taskRepository;

    @Override
    public List<TaskDto> searchTasks(TaskSearchRequest request) {
        List<Task> tasks;

        // If no search criteria provided, return all tasks
        if (request == null || (request.getKeyword() == null && request.getStatus() == null &&
            request.getPriority() == null && request.getAssignedUserId() == null)) {
            tasks = taskRepository.findAll();
        } else {
            // Basic search implementation
            tasks = taskRepository.findAll();

            if (request.getKeyword() != null && !request.getKeyword().trim().isEmpty()) {
                String keyword = request.getKeyword().toLowerCase();
                tasks = tasks.stream()
                    .filter(task -> (task.getTitle() != null && task.getTitle().toLowerCase().contains(keyword)) ||
                           (task.getDescription() != null && task.getDescription().toLowerCase().contains(keyword)))
                    .collect(Collectors.toList());
            }

            if (request.getStatus() != null) {
                tasks = tasks.stream()
                    .filter(task -> task.getStatus().name().equals(request.getStatus()))
                    .collect(Collectors.toList());
            }

            if (request.getPriority() != null) {
                tasks = tasks.stream()
                    .filter(task -> task.getPriority() != null && task.getPriority().name().equals(request.getPriority()))
                    .collect(Collectors.toList());
            }

            if (request.getAssignedUserId() != null) {
                tasks = tasks.stream()
                    .filter(task -> task.getAssignedUsers() != null &&
                           task.getAssignedUsers().stream().anyMatch(user -> user.getId().equals(request.getAssignedUserId())))
                    .collect(Collectors.toList());
            }
        }

        return tasks.stream().map(this::toDto).collect(Collectors.toList());
    }

    private TaskDto toDto(Task task) {
        TaskDto dto = new TaskDto();
        dto.setId(task.getId());
        dto.setTitle(task.getTitle());
        dto.setDescription(task.getDescription());
        dto.setStatus(task.getStatus());
        dto.setPriority(task.getPriority());
        dto.setDueDate(task.getDueDate());
        dto.setCreatedAt(task.getCreatedAt());
        dto.setUpdatedAt(task.getUpdatedAt());

        if (task.getCreatedBy() != null) {
            com.taskmanagement.dto.user.UserDto userDto = new com.taskmanagement.dto.user.UserDto();
            userDto.setId(task.getCreatedBy().getId());
            userDto.setName(task.getCreatedBy().getName());
            userDto.setEmail(task.getCreatedBy().getEmail());
            userDto.setRole(task.getCreatedBy().getRole());
            userDto.setStatus(task.getCreatedBy().getStatus());
            dto.setCreatedBy(userDto);
        }

        if (task.getAssignedUsers() != null && !task.getAssignedUsers().isEmpty()) {
            dto.setAssignedUsers(task.getAssignedUsers().stream()
                .map(user -> {
                    com.taskmanagement.dto.user.UserDto userDto = new com.taskmanagement.dto.user.UserDto();
                    userDto.setId(user.getId());
                    userDto.setName(user.getName());
                    userDto.setEmail(user.getEmail());
                    userDto.setRole(user.getRole());
                    userDto.setStatus(user.getStatus());
                    return userDto;
                })
                .collect(Collectors.toSet()));
        }

        return dto;
    }
}
