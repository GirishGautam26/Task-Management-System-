package com.taskmanagement.service.impl;

import com.taskmanagement.dto.auth.JwtResponse;
import com.taskmanagement.dto.auth.LoginRequest;
import com.taskmanagement.dto.user.CreateUserRequest;
import com.taskmanagement.dto.user.UserDto;
import com.taskmanagement.mapper.UserMapper;
import com.taskmanagement.model.User;
import com.taskmanagement.model.enums.Role;
import com.taskmanagement.model.enums.UserStatus;
import com.taskmanagement.repository.UserRepository;
import com.taskmanagement.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    @Override
    @Transactional
    public JwtResponse authenticateUser(LoginRequest loginRequest) {
        String email = loginRequest.getEmail();
        String password = loginRequest.getPassword();

        // Find existing user
        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null) {
            // User doesn't exist - they need to register first
            return JwtResponse.builder()
                    .token("user-not-found")
                    .refreshToken("user-not-found")
                    .user(null)
                    .build();
        }

        // Validate password
        if (!password.equals(user.getPassword())) {
            return JwtResponse.builder()
                    .token("invalid-password")
                    .refreshToken("invalid-password")
                    .user(null)
                    .build();
        }

        // Check if user is approved
        if (user.getStatus() != UserStatus.ACTIVE) {
            UserDto userDto = userMapper.toDto(user);
            return JwtResponse.builder()
                    .token("pending-approval")
                    .refreshToken("pending-approval")
                    .user(userDto)
                    .build();
        }

        // User is approved, allow login
        UserDto userDto = userMapper.toDto(user);
        return JwtResponse.builder()
                .token("no-auth-token")
                .refreshToken("no-refresh-token")
                .user(userDto)
                .build();
    }

    @Override
    @Transactional
    public UserDto registerUser(CreateUserRequest createUserRequest) {
        User user = new User();
        user.setEmail(createUserRequest.getEmail());
        user.setPassword(createUserRequest.getPassword()); // Store actual password
        user.setName(createUserRequest.getName());
        user.setRole(createUserRequest.getRole() != null ? createUserRequest.getRole() : Role.USER);
        user.setStatus(UserStatus.PENDING); // New users start as PENDING

        User savedUser = userRepository.save(user);
        return userMapper.toDto(savedUser);
    }

    @Override
    public UserDto getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return userMapper.toDto(user);
    }

    @Override
    public JwtResponse refreshToken(String refreshToken) {
        // No authentication needed
        return JwtResponse.builder()
                .token("no-auth-token")
                .refreshToken("no-refresh-token")
                .user(null)
                .build();
    }

    @Override
    @Transactional
    public void logoutUser(Long userId) {
        // No logout needed
    }
}
