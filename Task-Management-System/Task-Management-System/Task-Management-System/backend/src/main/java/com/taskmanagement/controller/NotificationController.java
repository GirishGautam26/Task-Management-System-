package com.taskmanagement.controller;

import com.taskmanagement.dto.notification.NotificationDto;
import com.taskmanagement.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {
    @Autowired
    private NotificationService notificationService;

    @GetMapping
    public ResponseEntity<List<NotificationDto>> getNotifications(@RequestParam Long userId) {
        List<NotificationDto> notifications = notificationService.getNotificationsForUser(userId);
        return ResponseEntity.ok(notifications);
    }

    @PostMapping("/mark-read/{id}")
    public ResponseEntity<NotificationDto> markAsRead(@PathVariable Long id) {
        NotificationDto dto = notificationService.markAsRead(id);
        return ResponseEntity.ok(dto);
    }
}
