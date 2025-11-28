package com.taskmanagement.controller;

import com.taskmanagement.dto.time.CreateTimeEntryRequest;
import com.taskmanagement.dto.time.TimeEntryDto;
import com.taskmanagement.dto.time.UpdateTimeEntryRequest;
import com.taskmanagement.service.TimeEntryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/time-entries")
@RequiredArgsConstructor
@Tag(name = "Time Entries", description = "Time tracking APIs")
public class TimeEntryController {

    private final TimeEntryService timeEntryService;

    @GetMapping("/{id}")
    @Operation(summary = "Get time entry by ID")
    public ResponseEntity<TimeEntryDto> getTimeEntryById(@PathVariable Long id) {
        return ResponseEntity.ok(timeEntryService.getTimeEntryById(id));
    }

    @PostMapping
    @Operation(summary = "Create a new time entry")
    public ResponseEntity<TimeEntryDto> createTimeEntry(@Valid @RequestBody CreateTimeEntryRequest createTimeEntryRequest) {
        return ResponseEntity.ok(timeEntryService.createTimeEntry(createTimeEntryRequest));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a time entry")
    public ResponseEntity<TimeEntryDto> updateTimeEntry(
            @PathVariable Long id,
            @Valid @RequestBody UpdateTimeEntryRequest updateTimeEntryRequest) {
        return ResponseEntity.ok(timeEntryService.updateTimeEntry(id, updateTimeEntryRequest));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a time entry")
    public ResponseEntity<Void> deleteTimeEntry(@PathVariable Long id) {
        timeEntryService.deleteTimeEntry(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/user")
    @Operation(summary = "Get time entries for current user")
    public ResponseEntity<List<TimeEntryDto>> getTimeEntriesForUser(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        return ResponseEntity.ok(timeEntryService.getTimeEntriesForUser(startDate, endDate));
    }

    @GetMapping("/task/{taskId}")
    @Operation(summary = "Get time entries for a specific task")
    public ResponseEntity<List<TimeEntryDto>> getTimeEntriesForTask(@PathVariable Long taskId) {
        return ResponseEntity.ok(timeEntryService.getTimeEntriesForTask(taskId));
    }

    @GetMapping("/task/{taskId}/range")
    @Operation(summary = "Get time entries for a task within date range")
    public ResponseEntity<List<TimeEntryDto>> getTimeEntriesForTaskInDateRange(
            @PathVariable Long taskId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        return ResponseEntity.ok(timeEntryService.getTimeEntriesForTaskInDateRange(taskId, startDate, endDate));
    }

    @PostMapping("/start/{taskId}")
    @Operation(summary = "Start time tracking for a task")
    public ResponseEntity<TimeEntryDto> startTimeEntry(
            @PathVariable Long taskId,
            @RequestParam(required = false) String description) {
        return ResponseEntity.ok(timeEntryService.startTimeEntry(taskId, description));
    }

    @PutMapping("/stop/{timeEntryId}")
    @Operation(summary = "Stop time tracking")
    public ResponseEntity<TimeEntryDto> stopTimeEntry(@PathVariable Long timeEntryId) {
        return ResponseEntity.ok(timeEntryService.stopTimeEntry(timeEntryId));
    }

    @GetMapping("/active")
    @Operation(summary = "Get active time entries for current user")
    public ResponseEntity<List<TimeEntryDto>> getActiveTimeEntriesForUser() {
        return ResponseEntity.ok(timeEntryService.getActiveTimeEntriesForUser());
    }

    @GetMapping("/task/{taskId}/total")
    @Operation(summary = "Get total time spent on a task")
    public ResponseEntity<Integer> getTotalTimeForTask(@PathVariable Long taskId) {
        return ResponseEntity.ok(timeEntryService.getTotalTimeForTask(taskId));
    }

    @GetMapping("/user/total")
    @Operation(summary = "Get total time for user in date range")
    public ResponseEntity<Integer> getTotalTimeForUserInDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        return ResponseEntity.ok(timeEntryService.getTotalTimeForUserInDateRange(startDate, endDate));
    }

    @GetMapping("/type/{type}")
    @Operation(summary = "Get time entries by type for current user")
    public ResponseEntity<List<TimeEntryDto>> getTimeEntriesByType(@PathVariable String type) {
        return ResponseEntity.ok(timeEntryService.getTimeEntriesByType(type));
    }

    @GetMapping("/user/billable")
    @Operation(summary = "Get billable time entries for current user")
    public ResponseEntity<List<TimeEntryDto>> getBillableTimeEntriesForUser(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        return ResponseEntity.ok(timeEntryService.getBillableTimeEntriesForUser(startDate, endDate));
    }
}
