package com.taskmanagement.service.impl;

import com.taskmanagement.dto.comment.CommentDto;
import com.taskmanagement.dto.comment.CreateCommentRequest;
import com.taskmanagement.exception.ResourceNotFoundException;
import com.taskmanagement.mapper.CommentMapper;
import com.taskmanagement.model.Comment;
import com.taskmanagement.model.Task;
import com.taskmanagement.model.User;
import com.taskmanagement.repository.CommentRepository;
import com.taskmanagement.repository.TaskRepository;
import com.taskmanagement.service.CommentService;
import com.taskmanagement.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CommentServiceImpl implements CommentService {

    private final CommentRepository commentRepository;
    private final TaskRepository taskRepository;
    private final UserService userService;
    private final CommentMapper commentMapper;

    @Override
    @Transactional(readOnly = true)
    public List<CommentDto> getCommentsByTaskId(Long taskId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task", "id", taskId));

        return commentRepository.findByTaskOrderByCreatedAtDesc(task).stream()
                .map(commentMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public CommentDto addComment(CreateCommentRequest createCommentRequest) {
        User currentUser = userService.getCurrentUser();
        Task task = taskRepository.findById(createCommentRequest.getTaskId())
                .orElseThrow(() -> new ResourceNotFoundException("Task", "id", createCommentRequest.getTaskId()));

        Comment comment = new Comment();
        comment.setContent(createCommentRequest.getContent());
        comment.setTask(task);
        comment.setUser(currentUser);

        Comment savedComment = commentRepository.save(comment);
        return commentMapper.toDto(savedComment);
    }

    @Override
    @Transactional
    public void deleteComment(Long id) {
        Comment comment = commentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Comment", "id", id));

        // Check if the current user is the owner of the comment or an admin
        User currentUser = userService.getCurrentUser();
        if (!comment.getUser().getId().equals(currentUser.getId()) &&
            !currentUser.getRole().name().equals("ADMIN")) {
            throw new SecurityException("You are not authorized to delete this comment");
        }

        commentRepository.delete(comment);
    }
}
