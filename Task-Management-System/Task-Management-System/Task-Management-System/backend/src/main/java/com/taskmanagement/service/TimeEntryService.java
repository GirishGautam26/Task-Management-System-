package com.taskmanagement.service;

import com.taskmanagement.dto.time.CreateTimeEntryRequest;
import com.taskmanagement.dto.time.TimeEntryDto;
import com.taskmanagement.dto.time.UpdateTimeEntryRequest;

import java.time.LocalDateTime;
import java.util.List;

public interface TimeEntryService {
    TimeEntryDto createTimeEntry(CreateTimeEntryRequest createTimeEntryRequest);
    TimeEntryDto updateTimeEntry(Long id, UpdateTimeEntryRequest updateTimeEntryRequest);
    void deleteTimeEntry(Long id);
    TimeEntryDto getTimeEntryById(Long id);
    List<TimeEntryDto> getTimeEntriesForUser(LocalDateTime startDate, LocalDateTime endDate);
    List<TimeEntryDto> getTimeEntriesForTask(Long taskId);
    List<TimeEntryDto> getTimeEntriesForTaskInDateRange(Long taskId, LocalDateTime startDate, LocalDateTime endDate);
    TimeEntryDto startTimeEntry(Long taskId, String description);
    TimeEntryDto stopTimeEntry(Long timeEntryId);
    List<TimeEntryDto> getActiveTimeEntriesForUser();
    Integer getTotalTimeForTask(Long taskId);
    Integer getTotalTimeForUserInDateRange(LocalDateTime startDate, LocalDateTime endDate);
    List<TimeEntryDto> getTimeEntriesByType(String type);
    List<TimeEntryDto> getBillableTimeEntriesForUser(LocalDateTime startDate, LocalDateTime endDate);
}
