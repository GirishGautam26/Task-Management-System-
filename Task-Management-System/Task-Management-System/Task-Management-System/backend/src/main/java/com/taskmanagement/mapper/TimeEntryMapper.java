package com.taskmanagement.mapper;

import com.taskmanagement.dto.time.CreateTimeEntryRequest;
import com.taskmanagement.dto.time.TimeEntryDto;
import com.taskmanagement.dto.time.UpdateTimeEntryRequest;
import com.taskmanagement.model.TimeEntry;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class TimeEntryMapper {

    private final TaskMapper taskMapper;
    private final UserMapper userMapper;

    public TimeEntryDto toDto(TimeEntry timeEntry) {
        if (timeEntry == null) {
            return null;
        }
        TimeEntryDto dto = new TimeEntryDto();
        dto.setId(timeEntry.getId());
        dto.setStartTime(timeEntry.getStartTime());
        dto.setEndTime(timeEntry.getEndTime());
        dto.setDurationMinutes(timeEntry.getDurationMinutes());
        dto.setDescription(timeEntry.getDescription());
        dto.setType(timeEntry.getType());
        dto.setIsBillable(timeEntry.getIsBillable());
        dto.setCreatedAt(timeEntry.getCreatedAt());
        dto.setUpdatedAt(timeEntry.getUpdatedAt());

        if (timeEntry.getTask() != null) {
            dto.setTask(taskMapper.toDto(timeEntry.getTask()));
        }
        if (timeEntry.getUser() != null) {
            dto.setUser(userMapper.toDto(timeEntry.getUser()));
        }

        return dto;
    }

    public TimeEntry toEntity(CreateTimeEntryRequest createTimeEntryRequest) {
        if (createTimeEntryRequest == null) {
            return null;
        }
        TimeEntry timeEntry = new TimeEntry();
        timeEntry.setStartTime(createTimeEntryRequest.getStartTime());
        timeEntry.setEndTime(createTimeEntryRequest.getEndTime());
        timeEntry.setDurationMinutes(createTimeEntryRequest.getDurationMinutes());
        timeEntry.setDescription(createTimeEntryRequest.getDescription());
        timeEntry.setType(createTimeEntryRequest.getType());
        timeEntry.setIsBillable(createTimeEntryRequest.getIsBillable());
        return timeEntry;
    }

    public void updateEntityFromDto(UpdateTimeEntryRequest updateTimeEntryRequest, TimeEntry timeEntry) {
        if (updateTimeEntryRequest == null || timeEntry == null) {
            return;
        }
        if (updateTimeEntryRequest.getStartTime() != null) {
            timeEntry.setStartTime(updateTimeEntryRequest.getStartTime());
        }
        if (updateTimeEntryRequest.getEndTime() != null) {
            timeEntry.setEndTime(updateTimeEntryRequest.getEndTime());
        }
        if (updateTimeEntryRequest.getDurationMinutes() != null) {
            timeEntry.setDurationMinutes(updateTimeEntryRequest.getDurationMinutes());
        }
        if (updateTimeEntryRequest.getDescription() != null) {
            timeEntry.setDescription(updateTimeEntryRequest.getDescription());
        }
        if (updateTimeEntryRequest.getType() != null) {
            timeEntry.setType(updateTimeEntryRequest.getType());
        }
        if (updateTimeEntryRequest.getIsBillable() != null) {
            timeEntry.setIsBillable(updateTimeEntryRequest.getIsBillable());
        }
    }
}
