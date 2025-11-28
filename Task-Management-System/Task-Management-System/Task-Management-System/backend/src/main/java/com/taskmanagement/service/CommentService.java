package com.taskmanagement.service;

import com.taskmanagement.dto.comment.CommentDto;
import com.taskmanagement.dto.comment.CreateCommentRequest;

import java.util.List;

public interface CommentService {
    List<CommentDto> getCommentsByTaskId(Long taskId);
    CommentDto addComment(CreateCommentRequest createCommentRequest);
    void deleteComment(Long id);
}
