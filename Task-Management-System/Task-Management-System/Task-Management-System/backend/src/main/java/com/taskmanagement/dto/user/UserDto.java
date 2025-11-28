package com.taskmanagement.dto.user;

import com.taskmanagement.dto.BaseDto;
import com.taskmanagement.model.enums.Role;
import com.taskmanagement.model.enums.UserStatus;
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
public class UserDto extends BaseDto {
    private String name;
    private String email;
    private Role role;
    private UserStatus status;
}
