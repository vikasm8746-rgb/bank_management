package com.bank.bankmanagementsystem.dto;

import com.bank.bankmanagementsystem.entity.Account;
import com.bank.bankmanagementsystem.enums.AccountStatus;
import com.bank.bankmanagementsystem.enums.AccountType;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class AccountResponse {

    private final Long id;
    private final String accountNumber;
    private final AccountType accountType;
    private final BigDecimal balance;
    private final AccountStatus status;
    private final LocalDateTime createdAt;

    private AccountResponse(Account account) {
        this.id = account.getId();
        this.accountNumber = account.getAccountNumber();
        this.accountType = account.getAccountType();
        this.balance = account.getBalance();
        this.status = account.getStatus();
        this.createdAt = account.getCreatedAt();
    }

    public static AccountResponse fromAccount(Account account) {
        return new AccountResponse(account);
    }

    public Long getId() {
        return id;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public AccountType getAccountType() {
        return accountType;
    }

    public BigDecimal getBalance() {
        return balance;
    }

    public AccountStatus getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
