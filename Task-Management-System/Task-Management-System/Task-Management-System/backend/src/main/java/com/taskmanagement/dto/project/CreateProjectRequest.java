package com.taskmanagement.dto.project;

import com.taskmanagement.model.enums.ProjectStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.Set;

@Data
public class CreateProjectRequest {
    @NotBlank(message = "Project name is required")
    @Size(max = 255, message = "Project name must be less than 255 characters")
    private String name;

    private String description;

    private ProjectStatus status = ProjectStatus.ACTIVE;

    private LocalDateTime startDate;

    private LocalDateTime endDate;

    private Long projectManagerId;

    private Set<Long> memberIds;

    private String color;

    private Boolean isTemplate = false;
}
