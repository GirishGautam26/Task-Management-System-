package com.taskmanagement.dto.project;

import com.taskmanagement.dto.user.UserDto;
import com.taskmanagement.model.enums.ProjectStatus;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.Set;

@Data
public class ProjectDto {
    private Long id;
    private String name;
    private String description;
    private ProjectStatus status;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private UserDto createdBy;
    private UserDto projectManager;
    private Set<UserDto> members;
    private String color;
    private Boolean isTemplate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
