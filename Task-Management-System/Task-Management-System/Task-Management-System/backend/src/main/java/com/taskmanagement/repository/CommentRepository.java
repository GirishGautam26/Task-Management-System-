package com.taskmanagement.repository;

import com.taskmanagement.model.Comment;
import com.taskmanagement.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByTask(Task task);

    List<Comment> findByTaskId(Long taskId);

    @Query("SELECT c FROM Comment c WHERE c.task = :task ORDER BY c.createdAt DESC")
    List<Comment> findByTaskOrderByCreatedAtDesc(@Param("task") Task task);
}
