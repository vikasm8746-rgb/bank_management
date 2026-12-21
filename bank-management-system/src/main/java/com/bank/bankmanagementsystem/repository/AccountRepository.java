package com.bank.bankmanagementsystem.repository;

import com.bank.bankmanagementsystem.entity.Account;
import com.bank.bankmanagementsystem.enums.AccountStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.List;

public interface AccountRepository extends JpaRepository<Account, Long> {

    Optional<Account> findByAccountNumber(String accountNumber);

    Optional<Account> findByAccountNumberAndCustomer_Email(
            String accountNumber,
            String email
    );

    List<Account> findAllByCustomer_Email(String email);

    boolean existsByAccountNumber(String accountNumber);

    long countByStatus(AccountStatus status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            select account from Account account
            where account.accountNumber = :accountNumber
              and account.customer.email = :email
            """)
    Optional<Account> findByAccountNumberAndCustomerEmailForUpdate(
            @Param("accountNumber") String accountNumber,
            @Param("email") String email
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            select account from Account account
            where account.accountNumber in :accountNumbers
            order by account.accountNumber
            """)
    List<Account> findAllByAccountNumbersForUpdate(
            @Param("accountNumbers") List<String> accountNumbers
    );
}

//database access layer