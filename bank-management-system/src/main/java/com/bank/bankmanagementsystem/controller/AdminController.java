package com.bank.bankmanagementsystem.controller;

import com.bank.bankmanagementsystem.dto.AccountResponse;
import com.bank.bankmanagementsystem.dto.AdminAnalyticsResponse;
import com.bank.bankmanagementsystem.dto.CustomerResponse;
import com.bank.bankmanagementsystem.enums.Role;
import com.bank.bankmanagementsystem.service.AccountService;
import com.bank.bankmanagementsystem.service.AdminAnalyticsService;
import com.bank.bankmanagementsystem.service.CustomerService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final CustomerService customerService;
    private final AccountService accountService;
    private final AdminAnalyticsService adminAnalyticsService;

    public AdminController(
            CustomerService customerService,
            AccountService accountService,
            AdminAnalyticsService adminAnalyticsService
    ) {
        this.customerService = customerService;
        this.accountService = accountService;
        this.adminAnalyticsService = adminAnalyticsService;
    }

    
    // GET ALL CUSTOMERS
   

    @GetMapping("/customers")
    public ResponseEntity<List<CustomerResponse>> getAllCustomers() {

        return ResponseEntity.ok(
                customerService.getAllCustomers().stream()
                        .filter(customer -> customer.getRole() == Role.CUSTOMER)
                        .map(CustomerResponse::fromCustomer)
                        .toList()
        );
    }

    @GetMapping("/analytics")
    public ResponseEntity<AdminAnalyticsResponse> getAnalytics() {
        return ResponseEntity.ok(adminAnalyticsService.getAnalytics());
    }

   
    // GET ALL ACCOUNTS
    

    @GetMapping("/accounts")
    public ResponseEntity<List<AccountResponse>> getAllAccounts() {

        return ResponseEntity.ok(
                accountService.getAllAccountResponses()
        );
    }

    
    // BLOCK ACCOUNT
    
    @PutMapping("/accounts/{accountNumber}/block")
    public ResponseEntity<AccountResponse> blockAccount(
            @PathVariable String accountNumber
    ) {

        return ResponseEntity.ok(
                AccountResponse.fromAccount(
                        accountService.blockAccount(accountNumber)
                )
        );
    }

   
    // UNBLOCK ACCOUNT
    

    @PutMapping("/accounts/{accountNumber}/unblock")
    public ResponseEntity<AccountResponse> unblockAccount(
            @PathVariable String accountNumber
    ) {

        return ResponseEntity.ok(
                AccountResponse.fromAccount(
                        accountService.unblockAccount(accountNumber)
                )
        );
    }
}