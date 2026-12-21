package com.bank.bankmanagementsystem.controller;

import com.bank.bankmanagementsystem.dto.AccountResponse;
import com.bank.bankmanagementsystem.dto.RecipientPreviewResponse;
import com.bank.bankmanagementsystem.enums.AccountType;
import com.bank.bankmanagementsystem.service.AccountService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.security.Principal;

//HTTP requests

@RestController
@RequestMapping("/api/accounts")
public class AccountController {

    private final AccountService accountService;

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    // CREATE ACCOUNT
   
    @PostMapping
    public ResponseEntity<AccountResponse> createAccount(
            @RequestParam("accountType") AccountType accountType,
            Principal principal
    ) {

        AccountResponse account =
                accountService.createAccount(
                        principal.getName(),
                        accountType
                );

        return ResponseEntity.ok(account);
    }

    // GET SIGNED-IN CUSTOMER ACCOUNTS
    
    @GetMapping
    public ResponseEntity<List<AccountResponse>> getMyAccounts(
            Principal principal
    ) {
        return ResponseEntity.ok(
                accountService.getAccountsForCustomer(principal.getName())
        );
    }

    @GetMapping("/recipient/{accountNumber}")
    public ResponseEntity<RecipientPreviewResponse> getRecipientPreview(
            @PathVariable String accountNumber
    ) {
        return ResponseEntity.ok(
                accountService.getRecipientPreview(accountNumber)
        );
    }

    // GET ACCOUNT

    @GetMapping("/{accountNumber}")
    public ResponseEntity<AccountResponse> getAccount(
            @PathVariable String accountNumber,
            Principal principal
    ) {
        return ResponseEntity.ok(
                accountService.getAccountForCustomer(
                        accountNumber,
                        principal.getName()
                )
        );
    }

    // GET BALANCE
   

    @GetMapping("/{accountNumber}/balance")
    public ResponseEntity<BigDecimal> getBalance(
            @PathVariable String accountNumber,
            Principal principal
    ) {

        AccountResponse account =
                accountService.getAccountForCustomer(
                        accountNumber,
                        principal.getName()
                );

        return ResponseEntity.ok(account.getBalance());
    }
}