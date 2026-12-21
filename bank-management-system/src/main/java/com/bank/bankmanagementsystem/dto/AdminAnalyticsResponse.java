package com.bank.bankmanagementsystem.dto;

import java.math.BigDecimal;

public class AdminAnalyticsResponse {

    private final long customerCount;
    private final long accountCount;
    private final long activeAccountCount;
    private final long blockedAccountCount;
    private final long transactionCount;
    private final long depositCount;
    private final long withdrawalCount;
    private final long transferCount;
    private final BigDecimal depositVolume;
    private final BigDecimal withdrawalVolume;
    private final BigDecimal transferVolume;

    public AdminAnalyticsResponse(
            long customerCount,
            long accountCount,
            long activeAccountCount,
            long blockedAccountCount,
            long transactionCount,
            long depositCount,
            long withdrawalCount,
            long transferCount,
            BigDecimal depositVolume,
            BigDecimal withdrawalVolume,
            BigDecimal transferVolume
    ) {
        this.customerCount = customerCount;
        this.accountCount = accountCount;
        this.activeAccountCount = activeAccountCount;
        this.blockedAccountCount = blockedAccountCount;
        this.transactionCount = transactionCount;
        this.depositCount = depositCount;
        this.withdrawalCount = withdrawalCount;
        this.transferCount = transferCount;
        this.depositVolume = depositVolume;
        this.withdrawalVolume = withdrawalVolume;
        this.transferVolume = transferVolume;
    }

    public long getCustomerCount() {
        return customerCount;
    }

    public long getAccountCount() {
        return accountCount;
    }

    public long getActiveAccountCount() {
        return activeAccountCount;
    }

    public long getBlockedAccountCount() {
        return blockedAccountCount;
    }

    public long getTransactionCount() {
        return transactionCount;
    }

    public long getDepositCount() {
        return depositCount;
    }

    public long getWithdrawalCount() {
        return withdrawalCount;
    }

    public long getTransferCount() {
        return transferCount;
    }

    public BigDecimal getDepositVolume() {
        return depositVolume;
    }

    public BigDecimal getWithdrawalVolume() {
        return withdrawalVolume;
    }

    public BigDecimal getTransferVolume() {
        return transferVolume;
    }
}
