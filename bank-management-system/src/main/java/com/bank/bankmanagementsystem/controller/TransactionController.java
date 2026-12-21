package com.bank.bankmanagementsystem.controller;

import com.bank.bankmanagementsystem.dto.DepositRequest;
import com.bank.bankmanagementsystem.dto.TransactionResponse;
import com.bank.bankmanagementsystem.dto.TransferRequest;
import com.bank.bankmanagementsystem.dto.WithdrawRequest;
import com.bank.bankmanagementsystem.service.TransactionService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.security.Principal;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(
            TransactionService transactionService
    ) {
        this.transactionService = transactionService;
    }

    
    // DEPOSIT
    
    @PostMapping("/{accountNumber}/deposit")
    public ResponseEntity<TransactionResponse> deposit(
            @PathVariable String accountNumber,
            @Valid @RequestBody DepositRequest request,
            Principal principal
    ) {

        TransactionResponse transaction =
                transactionService.deposit(
                        accountNumber,
                        request,
                        principal.getName()
                );

        return ResponseEntity.ok(transaction);
    }

    
    // WITHDRAW
    

    @PostMapping("/{accountNumber}/withdraw")
    public ResponseEntity<TransactionResponse> withdraw(
            @PathVariable String accountNumber,
            @Valid @RequestBody WithdrawRequest request,
            Principal principal
    ) {

        TransactionResponse transaction =
                transactionService.withdraw(
                        accountNumber,
                        request,
                        principal.getName()
                );

        return ResponseEntity.ok(transaction);
    }

    
    // TRANSFER
    
    @PostMapping("/{accountNumber}/transfer")
    public ResponseEntity<TransactionResponse> transfer(
            @PathVariable String accountNumber,
            @Valid @RequestBody TransferRequest request,
            Principal principal
    ) {

        TransactionResponse transaction =
                transactionService.transfer(
                        accountNumber,
                        request,
                        principal.getName()
                );

        return ResponseEntity.ok(transaction);
    }

    
    // TRANSACTION HISTORY
    

    @GetMapping("/{accountNumber}")
    public ResponseEntity<List<TransactionResponse>> getTransactionHistory(
            @PathVariable String accountNumber,
            Principal principal
    ) {

        List<TransactionResponse> transactions =
                transactionService.getTransactionHistory(
                        accountNumber,
                        principal.getName()
                );

        return ResponseEntity.ok(transactions);
    }
}