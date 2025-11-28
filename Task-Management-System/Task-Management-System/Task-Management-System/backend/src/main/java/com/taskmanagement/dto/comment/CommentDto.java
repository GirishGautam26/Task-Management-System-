package com.taskmanagement.dto.comment;

import com.taskmanagement.dto.BaseDto;
import com.taskmanagement.dto.user.UserDto;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class CommentDto extends BaseDto {
    private String content;
    private UserDto user;
}
