package com.taskmanagement.dto.task;

import java.time.LocalDateTime;
import java.util.List;

public class TaskSearchRequest {
    private String keyword;
    private String status;
    private String priority;
    private LocalDateTime dueDateFrom;
    private LocalDateTime dueDateTo;
    private Long assignedUserId;
    private List<String> tags;

    // Getters and setters
    public String getKeyword() { return keyword; }
    public void setKeyword(String keyword) { this.keyword = keyword; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }
    public LocalDateTime getDueDateFrom() { return dueDateFrom; }
    public void setDueDateFrom(LocalDateTime dueDateFrom) { this.dueDateFrom = dueDateFrom; }
    public LocalDateTime getDueDateTo() { return dueDateTo; }
    public void setDueDateTo(LocalDateTime dueDateTo) { this.dueDateTo = dueDateTo; }
    public Long getAssignedUserId() { return assignedUserId; }
    public void setAssignedUserId(Long assignedUserId) { this.assignedUserId = assignedUserId; }
    public List<String> getTags() { return tags; }
    public void setTags(List<String> tags) { this.tags = tags; }
}
