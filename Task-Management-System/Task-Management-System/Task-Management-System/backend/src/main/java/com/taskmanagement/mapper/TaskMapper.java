package com.taskmanagement.mapper;

import com.taskmanagement.dto.task.CreateTaskRequest;
import com.taskmanagement.dto.task.TaskDto;
import com.taskmanagement.dto.task.TaskHistoryDto;
import com.taskmanagement.dto.task.UpdateTaskRequest;
import com.taskmanagement.model.Task;
import com.taskmanagement.model.TaskHistory;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Set;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class TaskMapper {

    private final UserMapper userMapper;

    public TaskDto toDto(Task task) {
        if (task == null) {
            return null;
        }
        TaskDto dto = new TaskDto();
        dto.setId(task.getId());
        dto.setTitle(task.getTitle());
        dto.setDescription(task.getDescription());
        dto.setStatus(task.getStatus());
        dto.setPriority(task.getPriority());
        dto.setDueDate(task.getDueDate());
        dto.setCreatedAt(task.getCreatedAt());
        dto.setUpdatedAt(task.getUpdatedAt());
        // Map assignedUsers and createdBy using UserMapper
        if (task.getCreatedBy() != null) {
            dto.setCreatedBy(userMapper.toDto(task.getCreatedBy()));
        }
        if (task.getAssignedUsers() != null) {
            dto.setAssignedUsers(task.getAssignedUsers().stream()
                .map(userMapper::toDto)
                .collect(Collectors.toSet()));
            
            // Also set assignedTo for frontend compatibility
            dto.setAssignedTo(task.getAssignedUsers().stream()
                .map(user -> user.getId().toString())
                .collect(Collectors.toList()));
        }
        return dto;
    }

    public Task toEntity(CreateTaskRequest createTaskRequest) {
        if (createTaskRequest == null) {
            return null;
        }
        Task task = new Task();
        task.setTitle(createTaskRequest.getTitle());
        task.setDescription(createTaskRequest.getDescription());
        task.setPriority(createTaskRequest.getPriority());
        task.setDueDate(createTaskRequest.getDueDate());
        // Note: createdBy and assignedUsers should be set separately via service methods
        return task;
    }

    public Task toEntity(TaskDto taskDto) {
        if (taskDto == null) {
            return null;
        }
        Task task = new Task();
        task.setTitle(taskDto.getTitle());
        task.setDescription(taskDto.getDescription());
        task.setStatus(taskDto.getStatus());
        task.setPriority(taskDto.getPriority());
        task.setDueDate(taskDto.getDueDate());
        // Note: createdBy and assignedUsers should be set separately via service methods
        return task;
    }

    public void updateEntityFromDto(UpdateTaskRequest updateTaskRequest, Task task) {
        if (updateTaskRequest == null || task == null) {
            return;
        }
        if (updateTaskRequest.getTitle() != null) {
            task.setTitle(updateTaskRequest.getTitle());
        }
        if (updateTaskRequest.getDescription() != null) {
            task.setDescription(updateTaskRequest.getDescription());
        }
        if (updateTaskRequest.getStatus() != null) {
            task.setStatus(updateTaskRequest.getStatus());
        }
        if (updateTaskRequest.getPriority() != null) {
            task.setPriority(updateTaskRequest.getPriority());
        }
        if (updateTaskRequest.getDueDate() != null) {
            task.setDueDate(updateTaskRequest.getDueDate());
        }
    }

    public void updateEntity(Task task, TaskDto taskDto) {
        if (taskDto == null) {
            return;
        }
        task.setTitle(taskDto.getTitle());
        task.setDescription(taskDto.getDescription());
        task.setStatus(taskDto.getStatus());
        task.setPriority(taskDto.getPriority());
        task.setDueDate(taskDto.getDueDate());
        // Note: createdBy and assignedUsers should be updated via service methods
    }

    public TaskDto toTaskDto(Task task) {
        return toDto(task);
    }

    public Set<Task> mapTaskIdsToTasks(Set<Long> taskIds) {
        if (taskIds == null) {
            return null;
        }
        return taskIds.stream()
                .map(taskId -> {
                    Task task = new Task();
                    task.setId(taskId);
                    return task;
                })
                .collect(Collectors.toSet());
    }

    public Set<Long> mapTasksToTaskIds(Set<Task> tasks) {
        if (tasks == null) {
            return null;
        }
        return tasks.stream()
                .map(Task::getId)
                .collect(Collectors.toSet());
    }

    public TaskHistoryDto toHistoryDto(TaskHistory taskHistory) {
        if (taskHistory == null) {
            return null;
        }
        TaskHistoryDto dto = new TaskHistoryDto();
        dto.setId(taskHistory.getId());
        dto.setTaskId(taskHistory.getTask().getId());
        dto.setTaskTitle(taskHistory.getTask().getTitle());
        dto.setChangedBy(userMapper.toDto(taskHistory.getChangedBy()));
        dto.setOldStatus(taskHistory.getOldStatus().name());
        dto.setNewStatus(taskHistory.getNewStatus().name());
        dto.setOldTitle(taskHistory.getOldTitle());
        dto.setNewTitle(taskHistory.getNewTitle());
        dto.setOldDescription(taskHistory.getOldDescription());
        dto.setNewDescription(taskHistory.getNewDescription());
        dto.setOldPriority(taskHistory.getOldPriority() != null ? taskHistory.getOldPriority().name() : null);
        dto.setNewPriority(taskHistory.getNewPriority() != null ? taskHistory.getNewPriority().name() : null);
        dto.setOldDueDate(taskHistory.getOldDueDate());
        dto.setNewDueDate(taskHistory.getNewDueDate());
        dto.setAction(taskHistory.getAction());
        dto.setDetails(taskHistory.getDetails());
        dto.setCreatedAt(taskHistory.getCreatedAt());
        dto.setUpdatedAt(taskHistory.getUpdatedAt());
        return dto;
    }
}
