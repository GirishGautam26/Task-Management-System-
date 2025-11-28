package com.taskmanagement.dto.task;

import com.taskmanagement.model.enums.Priority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.Set;

@Data
public class CreateTaskRequest {
    @NotBlank(message = "Title is required")
    @Size(max = 255, message = "Title must be less than 255 characters")
    private String title;
    
    private String description;
    
    @NotNull(message = "Priority is required")
    private Priority priority;
    
    private LocalDateTime dueDate;
    
    @NotNull(message = "At least one user must be assigned")
    private Set<Long> assignedUserIds;
}
