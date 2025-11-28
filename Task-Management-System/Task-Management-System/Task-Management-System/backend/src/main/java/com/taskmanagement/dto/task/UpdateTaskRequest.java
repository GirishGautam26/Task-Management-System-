package com.taskmanagement.dto.task;

import com.taskmanagement.model.enums.Priority;
import com.taskmanagement.model.enums.TaskStatus;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.Set;

@Data
public class UpdateTaskRequest {
    @Size(max = 255, message = "Title must be less than 255 characters")
    private String title;
    
    private String description;
    private TaskStatus status;
    private Priority priority;
    private LocalDateTime dueDate;
    private Set<Long> assignedUserIds;
}
