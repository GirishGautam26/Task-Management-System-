package com.taskmanagement.service;

import com.taskmanagement.dto.notification.NotificationDto;
import java.util.List;

public interface NotificationService {
    NotificationDto createNotification(Long userId, String message);
    List<NotificationDto> getNotificationsForUser(Long userId);
    NotificationDto markAsRead(Long notificationId);
}
