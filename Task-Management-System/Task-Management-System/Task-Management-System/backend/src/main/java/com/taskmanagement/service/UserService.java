package com.taskmanagement.service;

import com.taskmanagement.dto.user.UpdateUserRequest;
import com.taskmanagement.dto.user.UserDto;
import com.taskmanagement.model.User;

import java.util.List;

public interface UserService {
    List<UserDto> getAllUsers();
    List<UserDto> getAllUsersIncludingPending();
    UserDto getUserById(Long id);
    UserDto updateUser(Long id, UpdateUserRequest updateUserRequest);
    void deleteUser(Long id);
    UserDto updateUserStatus(Long id, String status);
    User getCurrentUser();
    UserDto getCurrentUserDto();
    UserDto approveUser(Long id);
    UserDto rejectUser(Long id);
    List<UserDto> getPendingUsers();
}
