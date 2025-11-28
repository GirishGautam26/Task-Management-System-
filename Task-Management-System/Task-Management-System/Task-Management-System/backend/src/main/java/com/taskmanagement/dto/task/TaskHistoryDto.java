package com.taskmanagement.dto.task;

import com.taskmanagement.dto.user.UserDto;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class TaskHistoryDto {
    private Long id;
    private Long taskId;
    private String taskTitle;
    private UserDto changedBy;
    private String oldStatus;
    private String newStatus;
    private String oldTitle;
    private String newTitle;
    private String oldDescription;
    private String newDescription;
    private String oldPriority;
    private String newPriority;
    private LocalDateTime oldDueDate;
    private LocalDateTime newDueDate;
    private String action;
    private String details;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
