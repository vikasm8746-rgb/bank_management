package com.bank.bankmanagementsystem.dto;

import com.bank.bankmanagementsystem.entity.Transaction;
import com.bank.bankmanagementsystem.enums.TransactionType;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class TransactionResponse {

    private final Long id;
    private final String transactionReference;
    private final TransactionType transactionType;
    private final BigDecimal amount;
    private final LocalDateTime transactionDate;
    private final String description;
    private final String senderAccountNumber;
    private final String receiverAccountNumber;
    private final BigDecimal senderBalanceAfter;
    private final BigDecimal receiverBalanceAfter;

    private TransactionResponse(Transaction transaction, boolean includeBalances) {
        this.id = transaction.getId();
        this.transactionReference = transaction.getTransactionReference();
        this.transactionType = transaction.getTransactionType();
        this.amount = transaction.getAmount();
        this.transactionDate = transaction.getTransactionDate();
        this.description = transaction.getDescription();
        this.senderAccountNumber = transaction.getSenderAccount() == null
                ? null
                : transaction.getSenderAccount().getAccountNumber();
        this.receiverAccountNumber = transaction.getReceiverAccount() == null
                ? null
                : transaction.getReceiverAccount().getAccountNumber();
        this.senderBalanceAfter = !includeBalances || transaction.getSenderAccount() == null
                ? null
                : transaction.getSenderAccount().getBalance();
        this.receiverBalanceAfter = !includeBalances || transaction.getReceiverAccount() == null
                ? null
                : transaction.getReceiverAccount().getBalance();
    }

    public static TransactionResponse fromTransaction(Transaction transaction) {
        return new TransactionResponse(transaction, false);
    }

    public static TransactionResponse fromTransactionResult(Transaction transaction) {
        return new TransactionResponse(transaction, true);
    }

    public Long getId() {
        return id;
    }

    public String getTransactionReference() {
        return transactionReference;
    }

    public TransactionType getTransactionType() {
        return transactionType;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public LocalDateTime getTransactionDate() {
        return transactionDate;
    }

    public String getDescription() {
        return description;
    }

    public String getSenderAccountNumber() {
        return senderAccountNumber;
    }

    public String getReceiverAccountNumber() {
        return receiverAccountNumber;
    }

    public BigDecimal getSenderBalanceAfter() {
        return senderBalanceAfter;
    }

    public BigDecimal getReceiverBalanceAfter() {
        return receiverBalanceAfter;
    }
}
