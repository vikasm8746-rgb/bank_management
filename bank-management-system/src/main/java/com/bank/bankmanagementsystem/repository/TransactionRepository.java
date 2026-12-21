package com.bank.bankmanagementsystem.repository;

import com.bank.bankmanagementsystem.entity.Transaction;
import com.bank.bankmanagementsystem.enums.TransactionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findBySenderAccount_AccountNumberOrderByTransactionDateDesc(
            String accountNumber
    );

    List<Transaction> findByReceiverAccount_AccountNumberOrderByTransactionDateDesc(
            String accountNumber
    );

    long countByTransactionType(TransactionType transactionType);

    @Query("""
            select coalesce(sum(transaction.amount), 0)
            from Transaction transaction
            where transaction.transactionType = :transactionType
            """)
    BigDecimal sumAmountByTransactionType(
            @Param("transactionType") TransactionType transactionType
    );
}