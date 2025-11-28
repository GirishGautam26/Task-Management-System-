package com.taskmanagement.repository;

import com.taskmanagement.model.Task;
import com.taskmanagement.model.TaskHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskHistoryRepository extends JpaRepository<TaskHistory, Long> {

    List<TaskHistory> findByTaskOrderByCreatedAtDesc(Task task);

    @Query("SELECT th FROM TaskHistory th WHERE th.task.id = :taskId ORDER BY th.createdAt DESC")
    List<TaskHistory> findByTaskIdOrderByCreatedAtDesc(@Param("taskId") Long taskId);

    @Query("SELECT th FROM TaskHistory th WHERE th.changedBy.id = :userId ORDER BY th.createdAt DESC")
    List<TaskHistory> findByChangedByIdOrderByCreatedAtDesc(@Param("userId") Long userId);

    @Query("SELECT th FROM TaskHistory th WHERE th.action = :action ORDER BY th.createdAt DESC")
    List<TaskHistory> findByActionOrderByCreatedAtDesc(@Param("action") String action);

    void deleteByTaskId(Long taskId);
}
