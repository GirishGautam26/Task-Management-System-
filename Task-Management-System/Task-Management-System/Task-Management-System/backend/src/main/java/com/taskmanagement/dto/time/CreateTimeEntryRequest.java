package com.taskmanagement.dto.time;

import com.taskmanagement.model.enums.TimeEntryType;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class CreateTimeEntryRequest {
    @NotNull(message = "Task ID is required")
    private Long taskId;

    @NotNull(message = "Start time is required")
    private LocalDateTime startTime;

    private LocalDateTime endTime;

    private Integer durationMinutes;

    private String description;

    private TimeEntryType type = TimeEntryType.WORK;

    private Boolean isBillable = true;
}
