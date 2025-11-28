package com.taskmanagement.service;

import com.taskmanagement.dto.task.CreateTaskRequest;
import com.taskmanagement.dto.task.TaskDto;
import com.taskmanagement.dto.task.UpdateTaskRequest;

import java.util.List;

public interface TaskService {
    List<TaskDto> getAllTasks();
    List<TaskDto> getUserTasks(String status);
    TaskDto getTaskById(Long id);
    TaskDto createTask(CreateTaskRequest createTaskRequest);
    TaskDto updateTask(Long id, UpdateTaskRequest updateTaskRequest);
    void deleteTask(Long id);
    TaskDto assignTaskToUser(Long taskId, Long userId);
    TaskDto unassignTaskFromUser(Long taskId, Long userId);
    List<TaskDto> getTasksByUserId(Long userId);
    TaskDto updateTaskStatus(Long taskId, String status);
    List<TaskDto> bulkAssignTasks(List<Long> taskIds, Long userId);
    TaskDto approveTask(Long id);
    TaskDto rejectTask(Long id);
    List<TaskDto> getPendingTasks();
    void deleteTaskHistory(Long taskId);
    void bulkDeleteTasks(List<Long> taskIds);
    void deleteTaskWithCleanup(Long taskId);
}
