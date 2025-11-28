package com.taskmanagement.service.impl;

import com.taskmanagement.dto.time.CreateTimeEntryRequest;
import com.taskmanagement.dto.time.TimeEntryDto;
import com.taskmanagement.dto.time.UpdateTimeEntryRequest;
import com.taskmanagement.exception.ResourceNotFoundException;
import com.taskmanagement.mapper.TimeEntryMapper;
import com.taskmanagement.model.Task;
import com.taskmanagement.model.TimeEntry;
import com.taskmanagement.model.User;
import com.taskmanagement.model.enums.TimeEntryType;
import com.taskmanagement.repository.TaskRepository;
import com.taskmanagement.repository.TimeEntryRepository;
import com.taskmanagement.repository.UserRepository;
import com.taskmanagement.service.TimeEntryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TimeEntryServiceImpl implements TimeEntryService {

    private final TimeEntryRepository timeEntryRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final TimeEntryMapper timeEntryMapper;

    @Override
    @Transactional
    public TimeEntryDto createTimeEntry(CreateTimeEntryRequest createTimeEntryRequest) {
        User currentUser = getCurrentUser();
        Task task = taskRepository.findById(createTimeEntryRequest.getTaskId())
            .orElseThrow(() -> new ResourceNotFoundException("Task", "id", createTimeEntryRequest.getTaskId()));

        TimeEntry timeEntry = timeEntryMapper.toEntity(createTimeEntryRequest);
        timeEntry.setUser(currentUser);
        timeEntry.setTask(task);

        // Calculate duration if not provided
        if (createTimeEntryRequest.getDurationMinutes() == null &&
            createTimeEntryRequest.getStartTime() != null &&
            createTimeEntryRequest.getEndTime() != null) {
            timeEntry.calculateDuration();
        }

        TimeEntry savedTimeEntry = timeEntryRepository.save(timeEntry);
        return timeEntryMapper.toDto(savedTimeEntry);
    }

    @Override
    @Transactional
    public TimeEntryDto updateTimeEntry(Long id, UpdateTimeEntryRequest updateTimeEntryRequest) {
        TimeEntry timeEntry = timeEntryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("TimeEntry", "id", id));

        timeEntryMapper.updateEntityFromDto(updateTimeEntryRequest, timeEntry);

        // Recalculate duration if times changed
        if (updateTimeEntryRequest.getStartTime() != null || updateTimeEntryRequest.getEndTime() != null) {
            timeEntry.calculateDuration();
        }

        TimeEntry updatedTimeEntry = timeEntryRepository.save(timeEntry);
        return timeEntryMapper.toDto(updatedTimeEntry);
    }

    @Override
    @Transactional
    public void deleteTimeEntry(Long id) {
        TimeEntry timeEntry = timeEntryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("TimeEntry", "id", id));
        timeEntryRepository.delete(timeEntry);
    }

    @Override
    @Transactional(readOnly = true)
    public TimeEntryDto getTimeEntryById(Long id) {
        TimeEntry timeEntry = timeEntryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("TimeEntry", "id", id));
        return timeEntryMapper.toDto(timeEntry);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TimeEntryDto> getTimeEntriesForUser(LocalDateTime startDate, LocalDateTime endDate) {
        User currentUser = getCurrentUser();
        List<TimeEntry> timeEntries;

        if (startDate != null && endDate != null) {
            timeEntries = timeEntryRepository.findByUserAndDateRange(currentUser, startDate, endDate);
        } else {
            timeEntries = timeEntryRepository.findByUser(currentUser);
        }

        return timeEntries.stream()
            .map(timeEntryMapper::toDto)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<TimeEntryDto> getTimeEntriesForTask(Long taskId) {
        Task task = taskRepository.findById(taskId)
            .orElseThrow(() -> new ResourceNotFoundException("Task", "id", taskId));

        List<TimeEntry> timeEntries = timeEntryRepository.findByTask(task);
        return timeEntries.stream()
            .map(timeEntryMapper::toDto)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<TimeEntryDto> getTimeEntriesForTaskInDateRange(Long taskId, LocalDateTime startDate, LocalDateTime endDate) {
        Task task = taskRepository.findById(taskId)
            .orElseThrow(() -> new ResourceNotFoundException("Task", "id", taskId));

        List<TimeEntry> timeEntries = timeEntryRepository.findByTaskAndDateRange(task, startDate, endDate);
        return timeEntries.stream()
            .map(timeEntryMapper::toDto)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public TimeEntryDto startTimeEntry(Long taskId, String description) {
        User currentUser = getCurrentUser();
        Task task = taskRepository.findById(taskId)
            .orElseThrow(() -> new ResourceNotFoundException("Task", "id", taskId));

        // Check if user already has an active time entry
        List<TimeEntry> activeEntries = timeEntryRepository.findActiveTimeEntriesForUser(currentUser);
        boolean hasActiveEntry = activeEntries.stream()
            .anyMatch(entry -> entry.getUser().equals(currentUser));

        if (hasActiveEntry) {
            throw new RuntimeException("User already has an active time entry");
        }

        TimeEntry timeEntry = new TimeEntry();
        timeEntry.setTask(task);
        timeEntry.setUser(currentUser);
        timeEntry.setStartTime(LocalDateTime.now());
        timeEntry.setDescription(description);
        timeEntry.setType(TimeEntryType.WORK);
        timeEntry.setIsBillable(true);

        TimeEntry savedTimeEntry = timeEntryRepository.save(timeEntry);
        return timeEntryMapper.toDto(savedTimeEntry);
    }

    @Override
    @Transactional
    public TimeEntryDto stopTimeEntry(Long timeEntryId) {
        TimeEntry timeEntry = timeEntryRepository.findById(timeEntryId)
            .orElseThrow(() -> new ResourceNotFoundException("TimeEntry", "id", timeEntryId));

        if (timeEntry.getEndTime() != null) {
            throw new RuntimeException("Time entry is already stopped");
        }

        timeEntry.setEndTime(LocalDateTime.now());
        timeEntry.calculateDuration();

        TimeEntry updatedTimeEntry = timeEntryRepository.save(timeEntry);
        return timeEntryMapper.toDto(updatedTimeEntry);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TimeEntryDto> getActiveTimeEntriesForUser() {
        User currentUser = getCurrentUser();
        List<TimeEntry> activeEntries = timeEntryRepository.findActiveTimeEntriesForUser(currentUser);
        return activeEntries.stream()
            .map(timeEntryMapper::toDto)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Integer getTotalTimeForTask(Long taskId) {
        Task task = taskRepository.findById(taskId)
            .orElseThrow(() -> new ResourceNotFoundException("Task", "id", taskId));

        return timeEntryRepository.getTotalTimeForTask(task);
    }

    @Override
    @Transactional(readOnly = true)
    public Integer getTotalTimeForUserInDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        User currentUser = getCurrentUser();
        return timeEntryRepository.getTotalTimeForUserInDateRange(currentUser, startDate, endDate);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TimeEntryDto> getTimeEntriesByType(String type) {
        User currentUser = getCurrentUser();
        TimeEntryType entryType = TimeEntryType.valueOf(type.toUpperCase());
        List<TimeEntry> timeEntries = timeEntryRepository.findByTypeAndUser(entryType, currentUser);
        return timeEntries.stream()
            .map(timeEntryMapper::toDto)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<TimeEntryDto> getBillableTimeEntriesForUser(LocalDateTime startDate, LocalDateTime endDate) {
        User currentUser = getCurrentUser();
        List<TimeEntry> timeEntries = timeEntryRepository.findByBillableAndUser(true, currentUser);
        return timeEntries.stream()
            .filter(entry -> {
                LocalDateTime entryStart = entry.getStartTime();
                return (startDate == null || entryStart.isAfter(startDate) || entryStart.isEqual(startDate)) &&
                       (endDate == null || entryStart.isBefore(endDate) || entryStart.isEqual(endDate));
            })
            .map(timeEntryMapper::toDto)
            .collect(Collectors.toList());
    }

    private User getCurrentUser() {
        // For development: use admin user
        return userRepository.findByEmail("admin@example.com")
            .orElseThrow(() -> new RuntimeException("Admin user not found"));
    }
}
