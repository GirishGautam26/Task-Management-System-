package com.taskmanagement.controller;

import com.taskmanagement.dto.auth.JwtResponse;
import com.taskmanagement.dto.auth.LoginRequest;
import com.taskmanagement.dto.user.CreateUserRequest;
import com.taskmanagement.dto.user.UserDto;
import com.taskmanagement.model.enums.Role;
import com.taskmanagement.model.enums.UserStatus;
import com.taskmanagement.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:3000", "http://127.0.0.1:5173"}, maxAge = 3600, allowCredentials = "true")
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Authentication APIs")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/signin")
    @Operation(summary = "Sign in a user and return JWT token")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        try {
            return ResponseEntity.ok(authService.authenticateUser(loginRequest));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized", "message", "Invalid email or password"));
        }
    }

    @PostMapping("/login")
    @Operation(summary = "Login endpoint - requires proper authentication")
    public ResponseEntity<JwtResponse> login(@RequestBody LoginRequest loginRequest) {
        // Use the proper authentication method
        return ResponseEntity.ok(authService.authenticateUser(loginRequest));
    }

    @PostMapping("/signup")
    @Operation(summary = "Register a new user")
    public ResponseEntity<UserDto> registerUser(@Valid @RequestBody CreateUserRequest createUserRequest) {
        return ResponseEntity.ok(authService.registerUser(createUserRequest));
    }

    @PostMapping("/register")
    @Operation(summary = "Alias for signup - Register a new user")
    public ResponseEntity<UserDto> register(@Valid @RequestBody CreateUserRequest createUserRequest) {
        return ResponseEntity.ok(authService.registerUser(createUserRequest));
    }

    @PostMapping("/refresh-token")
    @Operation(summary = "Refresh JWT token")
    public ResponseEntity<JwtResponse> refreshToken(@RequestParam String refreshToken) {
        return ResponseEntity.ok(authService.refreshToken(refreshToken));
    }

    @PostMapping("/signout")
    @Operation(summary = "Sign out a user")
    public ResponseEntity<?> logoutUser(@RequestParam Long userId) {
        authService.logoutUser(userId);
        return ResponseEntity.ok("Log out successful!");
    }
}
