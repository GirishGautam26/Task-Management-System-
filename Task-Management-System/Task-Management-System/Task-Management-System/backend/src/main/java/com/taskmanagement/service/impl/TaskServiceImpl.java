package com.taskmanagement.service.impl;

import com.taskmanagement.dto.task.CreateTaskRequest;
import com.taskmanagement.dto.task.TaskDto;
import com.taskmanagement.dto.task.UpdateTaskRequest;
import com.taskmanagement.exception.ResourceNotFoundException;
import com.taskmanagement.mapper.TaskMapper;
import com.taskmanagement.model.Task;
import com.taskmanagement.model.User;
import com.taskmanagement.model.enums.TaskStatus;
import com.taskmanagement.repository.TaskHistoryRepository;
import com.taskmanagement.repository.TaskRepository;
import com.taskmanagement.repository.UserRepository;
import com.taskmanagement.service.TaskHistoryService;
import com.taskmanagement.service.TaskService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TaskServiceImpl implements TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final TaskHistoryRepository taskHistoryRepository;
    private final TaskMapper taskMapper;
    private final TaskHistoryService taskHistoryService;

    @Override
    @Transactional(readOnly = true)
    public List<TaskDto> getAllTasks() {
        // Return all tasks including PENDING ones
        return taskRepository.findAll().stream()
                .map(taskMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<TaskDto> getUserTasks(String status) {
        User currentUser = getCurrentUser();
        List<Task> tasks;

        if (status != null && !status.isEmpty()) {
            TaskStatus taskStatus = TaskStatus.valueOf(status.toUpperCase());
            tasks = taskRepository.findUserTasks(currentUser).stream()
                .filter(task -> task.getStatus() == taskStatus)
                .collect(Collectors.toList());
        } else {
            tasks = taskRepository.findUserTasks(currentUser);
        }

        return tasks.stream()
            .map(taskMapper::toDto)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public TaskDto getTaskById(Long id) {
        Task task = taskRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Task", "id", id));

        // Only allow access to tasks that are not PENDING
        if (task.getStatus() == TaskStatus.PENDING) {
            throw new ResourceNotFoundException("Task", "id", id);
        }

        return taskMapper.toDto(task);
    }

    @Override
    @Transactional
    public TaskDto createTask(CreateTaskRequest createTaskRequest) {
        User currentUser = getCurrentUser();
        Task task = taskMapper.toEntity(createTaskRequest);
        task.setCreatedBy(currentUser);

        // Handle user assignments
        if (createTaskRequest.getAssignedUserIds() != null && !createTaskRequest.getAssignedUserIds().isEmpty()) {
            Set<User> assignedUsers = createTaskRequest.getAssignedUserIds().stream()
                .map(userId -> userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId)))
                .collect(Collectors.toSet());
            task.setAssignedUsers(assignedUsers);
        }

        Task savedTask = taskRepository.save(task);
        taskHistoryService.logTaskCreation(savedTask, currentUser);
        return taskMapper.toDto(savedTask);
    }

    @Override
    @Transactional
    public TaskDto updateTask(Long id, UpdateTaskRequest updateTaskRequest) {
        Task task = taskRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Task", "id", id));

        taskMapper.updateEntityFromDto(updateTaskRequest, task);
        Task updatedTask = taskRepository.save(task);
        return taskMapper.toDto(updatedTask);
    }

    @Override
    @Transactional
    public void deleteTask(Long id) {
        Task task = taskRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Task", "id", id));
        
        // First, delete all task history records for this task
        taskHistoryRepository.deleteByTaskId(id);
        
        // Clear relationships to avoid foreign key constraints
        task.getAssignedUsers().clear();
        task.getComments().clear();
        
        // Save the task to clear relationships before deletion
        taskRepository.save(task);
        
        // Now delete the task
        taskRepository.delete(task);
    }

    @Override
    @Transactional
    public TaskDto assignTaskToUser(Long taskId, Long userId) {
        Task task = taskRepository.findById(taskId)
            .orElseThrow(() -> new ResourceNotFoundException("Task", "id", taskId));

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        task.getAssignedUsers().add(user);
        Task updatedTask = taskRepository.save(task);
        return taskMapper.toDto(updatedTask);
    }

    @Override
    @Transactional
    public TaskDto unassignTaskFromUser(Long taskId, Long userId) {
        Task task = taskRepository.findById(taskId)
            .orElseThrow(() -> new ResourceNotFoundException("Task", "id", taskId));

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        task.getAssignedUsers().remove(user);
        Task updatedTask = taskRepository.save(task);
        return taskMapper.toDto(updatedTask);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TaskDto> getTasksByUserId(Long userId) {
        // Validate that user exists
        userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        List<Task> tasks = taskRepository.findByAssignedUserId(userId);
        return tasks.stream()
            .map(taskMapper::toDto)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public TaskDto updateTaskStatus(Long taskId, String status) {
        Task task = taskRepository.findById(taskId)
            .orElseThrow(() -> new ResourceNotFoundException("Task", "id", taskId));

        TaskStatus taskStatus = TaskStatus.valueOf(status.toUpperCase());
        task.setStatus(taskStatus);

        Task updatedTask = taskRepository.save(task);
        return taskMapper.toDto(updatedTask);
    }

    @Override
    @Transactional
    public List<TaskDto> bulkAssignTasks(List<Long> taskIds, Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        List<Task> tasks = taskRepository.findAllById(taskIds);
        for (Task task : tasks) {
            task.getAssignedUsers().add(user);
        }

        List<Task> updatedTasks = taskRepository.saveAll(tasks);
        return updatedTasks.stream()
            .map(taskMapper::toDto)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public TaskDto approveTask(Long id) {
        Task task = taskRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Task", "id", id));

        task.setStatus(TaskStatus.IN_PROGRESS);
        Task updatedTask = taskRepository.save(task);
        return taskMapper.toDto(updatedTask);
    }

    @Override
    @Transactional
    public TaskDto rejectTask(Long id) {
        Task task = taskRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Task", "id", id));

        task.setStatus(TaskStatus.ARCHIVED);
        Task updatedTask = taskRepository.save(task);
        return taskMapper.toDto(updatedTask);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TaskDto> getPendingTasks() {
        return taskRepository.findAll().stream()
            .filter(task -> task.getStatus() == TaskStatus.PENDING)
            .map(taskMapper::toDto)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteTaskHistory(Long taskId) {
        taskHistoryRepository.deleteByTaskId(taskId);
    }

    @Override
    @Transactional
    public void bulkDeleteTasks(List<Long> taskIds) {
        for (Long taskId : taskIds) {
            deleteTask(taskId);
        }
    }

    @Override
    @Transactional
    public void deleteTaskWithCleanup(Long taskId) {
        deleteTask(taskId);
    }

    private User getCurrentUser() {
        // For development: use admin user
        return userRepository.findByEmail("admin@example.com")
            .orElseThrow(() -> new RuntimeException("Admin user not found"));
    }
}
