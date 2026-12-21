package com.bank.bankmanagementsystem.service;

import com.bank.bankmanagementsystem.dto.NotificationResponse;
import com.bank.bankmanagementsystem.entity.Customer;
import com.bank.bankmanagementsystem.entity.Notification;
import com.bank.bankmanagementsystem.enums.NotificationType;
import com.bank.bankmanagementsystem.exception.NotificationNotFoundException;
import com.bank.bankmanagementsystem.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void createForCustomer(
            Customer customer,
            NotificationType type,
            String message
    ) {
        Notification notification = new Notification();
        notification.setCustomer(customer);
        notification.setType(type);
        notification.setMessage(message);
        notificationRepository.save(notification);
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getForCustomer(String email) {
        return notificationRepository
                .findByCustomer_EmailOrderByCreatedAtDesc(email)
                .stream()
                .map(NotificationResponse::fromNotification)
                .toList();
    }

    @Transactional
    public NotificationResponse markRead(Long id, String email) {
        Notification notification = notificationRepository
                .findByIdAndCustomer_Email(id, email)
                .orElseThrow(() -> new NotificationNotFoundException(
                        "Notification not found for the signed-in customer"
                ));
        notification.setRead(true);
        return NotificationResponse.fromNotification(notification);
    }
}
