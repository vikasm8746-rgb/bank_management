package com.bank.bankmanagementsystem.repository;

import com.bank.bankmanagementsystem.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByCustomer_EmailOrderByCreatedAtDesc(String email);

    Optional<Notification> findByIdAndCustomer_Email(Long id, String email);
}
