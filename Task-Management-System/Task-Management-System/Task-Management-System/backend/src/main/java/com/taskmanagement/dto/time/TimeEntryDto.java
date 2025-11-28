package com.taskmanagement.dto.time;

import com.taskmanagement.dto.task.TaskDto;
import com.taskmanagement.dto.user.UserDto;
import com.taskmanagement.model.enums.TimeEntryType;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class TimeEntryDto {
    private Long id;
    private TaskDto task;
    private UserDto user;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer durationMinutes;
    private String description;
    private TimeEntryType type;
    private Boolean isBillable;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
