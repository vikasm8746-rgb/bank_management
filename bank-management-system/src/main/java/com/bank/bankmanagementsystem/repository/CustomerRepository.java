package com.bank.bankmanagementsystem.repository;

import com.bank.bankmanagementsystem.entity.Customer;
import com.bank.bankmanagementsystem.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CustomerRepository extends JpaRepository<Customer, Long> {

    Optional<Customer> findByEmail(String email);

    boolean existsByEmail(String email);

    long countByRole(Role role);
}