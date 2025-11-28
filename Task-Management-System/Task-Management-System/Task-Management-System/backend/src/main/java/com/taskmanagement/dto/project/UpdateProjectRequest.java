package com.taskmanagement.dto.project;

import com.taskmanagement.model.enums.ProjectStatus;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.Set;

@Data
public class UpdateProjectRequest {
    private String name;
    private String description;
    private ProjectStatus status;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private Long projectManagerId;
    private Set<Long> memberIds;
    private String color;
    private Boolean isTemplate;
}
