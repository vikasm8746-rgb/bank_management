package com.bank.bankmanagementsystem.controller;

import com.bank.bankmanagementsystem.dto.NotificationResponse;
import com.bank.bankmanagementsystem.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public ResponseEntity<List<NotificationResponse>> getMyNotifications(
            Principal principal
    ) {
        return ResponseEntity.ok(
                notificationService.getForCustomer(principal.getName())
        );
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<NotificationResponse> markRead(
            @PathVariable Long id,
            Principal principal
    ) {
        return ResponseEntity.ok(
                notificationService.markRead(id, principal.getName())
        );
    }
}
