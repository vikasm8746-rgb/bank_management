package com.bank.bankmanagementsystem.service;

import com.bank.bankmanagementsystem.dto.DepositRequest;
import com.bank.bankmanagementsystem.dto.TransactionResponse;
import com.bank.bankmanagementsystem.dto.TransferRequest;
import com.bank.bankmanagementsystem.dto.WithdrawRequest;
import com.bank.bankmanagementsystem.entity.Account;
import com.bank.bankmanagementsystem.entity.Transaction;
import com.bank.bankmanagementsystem.enums.AccountStatus;
import com.bank.bankmanagementsystem.enums.NotificationType;
import com.bank.bankmanagementsystem.enums.TransactionType;
import com.bank.bankmanagementsystem.exception.AccountNotFoundException;
import com.bank.bankmanagementsystem.exception.InsufficientBalanceException;
import com.bank.bankmanagementsystem.repository.AccountRepository;
import com.bank.bankmanagementsystem.repository.TransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Map;
import java.util.List;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.UUID;

@Service
public class TransactionService {

    private static final BigDecimal MAX_ACCOUNT_BALANCE =
            new BigDecimal("9999999999999.99");

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final NotificationService notificationService;

    public TransactionService(
            AccountRepository accountRepository,
            TransactionRepository transactionRepository,
            NotificationService notificationService
    ) {
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
        this.notificationService = notificationService;
    }

    // DEPOSIT

    @Transactional
    public TransactionResponse deposit(
            String accountNumber,
            DepositRequest request,
            String customerEmail
    ) {

        Account account = getAccountForCustomerForUpdate(accountNumber, customerEmail);

        validateAccount(account);

        BigDecimal amount = request.getAmount();
        validateAmount(amount);
        validateCreditLimit(account, amount);

        account.setBalance(
                account.getBalance().add(amount)
        );

        accountRepository.save(account);

        Transaction transaction = new Transaction();

        transaction.setTransactionReference(
                generateTransactionReference()
        );

        transaction.setTransactionType(
                TransactionType.DEPOSIT
        );

        transaction.setAmount(amount);

        transaction.setReceiverAccount(account);

        transaction.setDescription("Cash deposit");

        Transaction savedTransaction = transactionRepository.save(transaction);
        notificationService.createForCustomer(
                account.getCustomer(),
                NotificationType.DEPOSIT,
                "Cash deposit of ₹" + amount.toPlainString()
                        + " credited to account ending in " + accountSuffix(account)
        );
        return TransactionResponse.fromTransactionResult(savedTransaction);
    }

    // WITHDRAW

    @Transactional
    public TransactionResponse withdraw(
            String accountNumber,
            WithdrawRequest request,
            String customerEmail
    ) {

        Account account = getAccountForCustomerForUpdate(accountNumber, customerEmail);

        validateAccount(account);

        BigDecimal amount = request.getAmount();
        validateAmount(amount);

        if (account.getBalance().compareTo(amount) < 0) {
            throw new InsufficientBalanceException("Insufficient balance");
        }

        account.setBalance(
                account.getBalance().subtract(amount)
        );

        accountRepository.save(account);

        Transaction transaction = new Transaction();

        transaction.setTransactionReference(
                generateTransactionReference()
        );

        transaction.setTransactionType(
                TransactionType.WITHDRAW
        );

        transaction.setAmount(amount);

        transaction.setSenderAccount(account);

        transaction.setDescription("Cash withdrawal");

        Transaction savedTransaction = transactionRepository.save(transaction);
        notificationService.createForCustomer(
                account.getCustomer(),
                NotificationType.WITHDRAWAL,
                "Cash withdrawal of ₹" + amount.toPlainString()
                        + " debited from account ending in " + accountSuffix(account)
        );
        return TransactionResponse.fromTransactionResult(savedTransaction);
    }

    // TRANSFER

    @Transactional
    public TransactionResponse transfer(
            String senderAccountNumber,
            TransferRequest request,
            String customerEmail
    ) {

        List<Account> lockedAccounts = accountRepository.findAllByAccountNumbersForUpdate(
                List.of(senderAccountNumber, request.getReceiverAccountNumber())
        );
        Map<String, Account> accountsByNumber = lockedAccounts.stream()
                .collect(Collectors.toMap(Account::getAccountNumber, Function.identity()));
        Account sender = accountsByNumber.get(senderAccountNumber);
        Account receiver = accountsByNumber.get(request.getReceiverAccountNumber());

        if (sender == null || !sender.getCustomer().getEmail().equals(customerEmail)) {
            throw new AccountNotFoundException(
                    "Account not found for the signed-in customer"
            );
        }
        if (receiver == null) {
            throw new AccountNotFoundException(
                    "Recipient account not found"
            );
        }

        validateAccount(sender);
        validateAccount(receiver);

        if (sender.getAccountNumber()
                .equals(receiver.getAccountNumber())) {

            throw new IllegalArgumentException(
                    "Cannot transfer money to the same account"
            );
        }

        BigDecimal amount = request.getAmount();
        validateAmount(amount);
        validateCreditLimit(receiver, amount);

        if (sender.getBalance().compareTo(amount) < 0) {

            throw new InsufficientBalanceException(
                    "Insufficient balance"
            );
        }

        // Remove money from sender
        sender.setBalance(
                sender.getBalance().subtract(amount)
        );

        // Add money to receiver
        receiver.setBalance(
                receiver.getBalance().add(amount)
        );

        accountRepository.save(sender);
        accountRepository.save(receiver);

        Transaction transaction = new Transaction();

        transaction.setTransactionReference(
                generateTransactionReference()
        );

        transaction.setTransactionType(
                TransactionType.TRANSFER
        );

        transaction.setAmount(amount);

        transaction.setSenderAccount(sender);

        transaction.setReceiverAccount(receiver);

        transaction.setDescription(
                request.getDescription()
        );

        Transaction savedTransaction = transactionRepository.save(transaction);
        notificationService.createForCustomer(
                sender.getCustomer(),
                NotificationType.TRANSFER_SENT,
                "Transfer of ₹" + amount.toPlainString()
                        + " sent to account ending in " + accountSuffix(receiver)
        );
        notificationService.createForCustomer(
                receiver.getCustomer(),
                NotificationType.TRANSFER_RECEIVED,
                "Transfer of ₹" + amount.toPlainString()
                        + " received from account ending in " + accountSuffix(sender)
        );
        return TransactionResponse.fromTransactionResult(savedTransaction);
    }

    // TRANSACTION HISTORY

    @Transactional(readOnly = true)
    public List<TransactionResponse> getTransactionHistory(
            String accountNumber,
            String customerEmail
    ) {

        getAccountForCustomer(accountNumber, customerEmail);

        List<Transaction> sentTransactions =
                transactionRepository
                        .findBySenderAccount_AccountNumberOrderByTransactionDateDesc(
                                accountNumber
                        );

        List<Transaction> receivedTransactions =
                transactionRepository
                        .findByReceiverAccount_AccountNumberOrderByTransactionDateDesc(
                                accountNumber
                        );

        List<Transaction> transactions =
                new ArrayList<>();

        transactions.addAll(sentTransactions);
        transactions.addAll(receivedTransactions);

        transactions.sort(
                Comparator.comparing(
                        Transaction::getTransactionDate
                ).reversed()
        );

        return transactions.stream()
                .map(TransactionResponse::fromTransaction)
                .toList();
    }

    // GET ACCOUNT

    private Account getAccountForCustomer(
            String accountNumber,
            String customerEmail
    ) {
        return accountRepository
                .findByAccountNumberAndCustomer_Email(
                        accountNumber,
                        customerEmail
                )
                .orElseThrow(() ->
                        new AccountNotFoundException(
                                "Account not found for the signed-in customer"
                        )
                );
    }

    private Account getAccountForCustomerForUpdate(
            String accountNumber,
            String customerEmail
    ) {
        return accountRepository.findByAccountNumberAndCustomerEmailForUpdate(
                        accountNumber,
                        customerEmail
                )
                .orElseThrow(() -> new AccountNotFoundException(
                        "Account not found for the signed-in customer"
                ));
    }

    private void validateAmount(BigDecimal amount) {
        if (amount == null
                || amount.compareTo(BigDecimal.ONE) < 0
                || amount.scale() > 2
                || amount.precision() - amount.scale() > 13) {
            throw new IllegalArgumentException(
                    "Amount must be at least ₹1.00 and have no more than 13 integer digits or 2 decimal places"
            );
        }
    }

    private void validateCreditLimit(Account account, BigDecimal amount) {
        if (account.getBalance().add(amount).compareTo(MAX_ACCOUNT_BALANCE) > 0) {
            throw new IllegalArgumentException(
                    "The transaction would exceed the maximum supported account balance"
            );
        }
    }

    private String accountSuffix(Account account) {
        String accountNumber = account.getAccountNumber();
        return accountNumber.substring(Math.max(0, accountNumber.length() - 4));
    }

    // VALIDATE ACCOUNT

    private void validateAccount(Account account) {

        if (account.getStatus() != AccountStatus.ACTIVE) {

            throw new IllegalArgumentException(
                    "Account is not active"
            );
        }
    }

    // TRANSACTION REFERENCE

    private String generateTransactionReference() {

        return "TXN-" +
                UUID.randomUUID()
                        .toString()
                        .replace("-", "")
                        .substring(0, 20)
                        .toUpperCase();
    }
}