package com.taskmanagement.service;

import com.taskmanagement.dto.task.TaskDto;
import com.taskmanagement.dto.task.TaskSearchRequest;
import java.util.List;

public interface TaskSearchService {
    List<TaskDto> searchTasks(TaskSearchRequest request);
}
