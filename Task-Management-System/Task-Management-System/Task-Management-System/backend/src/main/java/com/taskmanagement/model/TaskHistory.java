package com.taskmanagement.model;

import com.taskmanagement.model.enums.TaskStatus;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "task_history")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString(exclude = {"task"})
@EqualsAndHashCode(callSuper = false, exclude = {"task"})
public class TaskHistory extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "task_id", nullable = false)
    private Task task;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "changed_by", nullable = false)
    private User changedBy;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TaskStatus oldStatus;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TaskStatus newStatus;

    @Column(name = "old_title")
    private String oldTitle;

    @Column(name = "new_title")
    private String newTitle;

    @Column(name = "old_description", columnDefinition = "TEXT")
    private String oldDescription;

    @Column(name = "new_description", columnDefinition = "TEXT")
    private String newDescription;

    @Enumerated(EnumType.STRING)
    @Column(name = "old_priority")
    private com.taskmanagement.model.enums.Priority oldPriority;

    @Enumerated(EnumType.STRING)
    @Column(name = "new_priority")
    private com.taskmanagement.model.enums.Priority newPriority;

    @Column(name = "old_due_date")
    private java.time.LocalDateTime oldDueDate;

    @Column(name = "new_due_date")
    private java.time.LocalDateTime newDueDate;

    @Column(nullable = false)
    private String action; // CREATED, UPDATED, STATUS_CHANGED, ASSIGNED, UNASSIGNED

    @Column(columnDefinition = "TEXT")
    private String details; // Additional details about the change

    // Helper method to create history entry
    public static TaskHistory createHistory(Task task, User changedBy, String action, String details) {
        TaskHistory history = new TaskHistory();
        history.setTask(task);
        history.setChangedBy(changedBy);
        history.setOldStatus(task.getStatus());
        history.setNewStatus(task.getStatus());
        history.setOldTitle(task.getTitle());
        history.setNewTitle(task.getTitle());
        history.setOldDescription(task.getDescription());
        history.setNewDescription(task.getDescription());
        history.setOldPriority(task.getPriority());
        history.setNewPriority(task.getPriority());
        history.setOldDueDate(task.getDueDate());
        history.setNewDueDate(task.getDueDate());
        history.setAction(action);
        history.setDetails(details);
        return history;
    }
}
