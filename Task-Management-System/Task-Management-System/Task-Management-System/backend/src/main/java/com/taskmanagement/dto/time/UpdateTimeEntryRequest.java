package com.taskmanagement.dto.time;

import com.taskmanagement.model.enums.TimeEntryType;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class UpdateTimeEntryRequest {
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer durationMinutes;
    private String description;
    private TimeEntryType type;
    private Boolean isBillable;
}
