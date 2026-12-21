package com.bank.bankmanagementsystem.dto;

import com.bank.bankmanagementsystem.entity.Account;
import com.bank.bankmanagementsystem.enums.AccountStatus;
import com.bank.bankmanagementsystem.enums.AccountType;

public class RecipientPreviewResponse {

    private final String accountNumber;
    private final String holderName;
    private final AccountType accountType;
    private final AccountStatus status;

    private RecipientPreviewResponse(Account account) {
        this.accountNumber = account.getAccountNumber();
        this.holderName = account.getCustomer().getName();
        this.accountType = account.getAccountType();
        this.status = account.getStatus();
    }

    public static RecipientPreviewResponse fromAccount(Account account) {
        return new RecipientPreviewResponse(account);
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public String getHolderName() {
        return holderName;
    }

    public AccountType getAccountType() {
        return accountType;
    }

    public AccountStatus getStatus() {
        return status;
    }
}
