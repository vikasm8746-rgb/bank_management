package com.bank.bankmanagementsystem.service;

import com.bank.bankmanagementsystem.dto.AdminAnalyticsResponse;
import com.bank.bankmanagementsystem.enums.AccountStatus;
import com.bank.bankmanagementsystem.enums.Role;
import com.bank.bankmanagementsystem.enums.TransactionType;
import com.bank.bankmanagementsystem.repository.AccountRepository;
import com.bank.bankmanagementsystem.repository.CustomerRepository;
import com.bank.bankmanagementsystem.repository.TransactionRepository;
import org.springframework.stereotype.Service;

@Service
public class AdminAnalyticsService {

    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;

    public AdminAnalyticsService(
            CustomerRepository customerRepository,
            AccountRepository accountRepository,
            TransactionRepository transactionRepository
    ) {
        this.customerRepository = customerRepository;
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
    }

    public AdminAnalyticsResponse getAnalytics() {
        return new AdminAnalyticsResponse(
                customerRepository.countByRole(Role.CUSTOMER),
                accountRepository.count(),
                accountRepository.countByStatus(AccountStatus.ACTIVE),
                accountRepository.countByStatus(AccountStatus.BLOCKED),
                transactionRepository.count(),
                transactionRepository.countByTransactionType(TransactionType.DEPOSIT),
                transactionRepository.countByTransactionType(TransactionType.WITHDRAW),
                transactionRepository.countByTransactionType(TransactionType.TRANSFER),
                transactionRepository.sumAmountByTransactionType(TransactionType.DEPOSIT),
                transactionRepository.sumAmountByTransactionType(TransactionType.WITHDRAW),
                transactionRepository.sumAmountByTransactionType(TransactionType.TRANSFER)
        );
    }
}
