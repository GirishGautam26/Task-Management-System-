package com.taskmanagement.dto.task;

import com.taskmanagement.dto.BaseDto;
import com.taskmanagement.dto.user.UserDto;
import com.taskmanagement.model.enums.Priority;
import com.taskmanagement.model.enums.TaskStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TaskDto extends BaseDto {
    private String title;
    private String description;
    private TaskStatus status;
    private Priority priority;
    private LocalDateTime dueDate;
    private UserDto createdBy;
    private Set<UserDto> assignedUsers;

    // Frontend-specific fields
    private List<String> assignedTo; // User IDs for frontend compatibility
    private List<Map<String, Object>> comments;
    private List<String> files;
    private Map<String, Object> teamProgress;
    private Map<String, Object> userSubmissions;
}
