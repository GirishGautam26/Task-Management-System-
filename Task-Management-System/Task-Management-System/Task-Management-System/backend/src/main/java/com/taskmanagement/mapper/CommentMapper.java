package com.taskmanagement.mapper;

import com.taskmanagement.dto.comment.CommentDto;
import com.taskmanagement.model.Comment;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class CommentMapper {

    private final UserMapper userMapper;

    public CommentDto toDto(Comment comment) {
        if (comment == null) {
            return null;
        }
        CommentDto dto = new CommentDto();
        dto.setId(comment.getId());
        dto.setContent(comment.getContent());
        if (comment.getUser() != null) {
            dto.setUser(userMapper.toDto(comment.getUser()));
        }
        dto.setCreatedAt(comment.getCreatedAt());
        dto.setUpdatedAt(comment.getUpdatedAt());
        return dto;
    }

    public Comment toEntity(CommentDto commentDto) {
        if (commentDto == null) {
            return null;
        }
        Comment comment = new Comment();
        comment.setContent(commentDto.getContent());
        return comment;
    }

    public void updateEntity(Comment comment, CommentDto commentDto) {
        if (commentDto == null) {
            return;
        }
        comment.setContent(commentDto.getContent());
    }

    public CommentDto toCommentDto(Comment comment) {
        return toDto(comment);
    }
}
