package com.taskmanagement.service;

import com.taskmanagement.dto.auth.JwtResponse;
import com.taskmanagement.dto.auth.LoginRequest;
import com.taskmanagement.dto.user.CreateUserRequest;
import com.taskmanagement.dto.user.UserDto;

public interface AuthService {

    JwtResponse authenticateUser(LoginRequest loginRequest);

    UserDto registerUser(CreateUserRequest createUserRequest);

    UserDto getCurrentUser(String email);

    void logoutUser(Long userId);

    JwtResponse refreshToken(String refreshToken);
}
