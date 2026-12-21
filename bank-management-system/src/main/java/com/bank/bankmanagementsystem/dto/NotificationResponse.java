package com.bank.bankmanagementsystem.dto;

import com.bank.bankmanagementsystem.entity.Notification;
import com.bank.bankmanagementsystem.enums.NotificationType;

import java.time.LocalDateTime;

public class NotificationResponse {

    private final Long id;
    private final NotificationType type;
    private final String message;
    private final LocalDateTime createdAt;
    private final boolean read;

    private NotificationResponse(Notification notification) {
        this.id = notification.getId();
        this.type = notification.getType();
        this.message = notification.getMessage();
        this.createdAt = notification.getCreatedAt();
        this.read = notification.isRead();
    }

    public static NotificationResponse fromNotification(Notification notification) {
        return new NotificationResponse(notification);
    }

    public Long getId() {
        return id;
    }

    public NotificationType getType() {
        return type;
    }

    public String getMessage() {
        return message;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public boolean isRead() {
        return read;
    }
}
