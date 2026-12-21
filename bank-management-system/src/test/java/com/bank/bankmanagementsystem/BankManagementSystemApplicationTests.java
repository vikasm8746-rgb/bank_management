package com.bank.bankmanagementsystem;

import com.bank.bankmanagementsystem.dto.AccountResponse;
import com.bank.bankmanagementsystem.dto.AdminAnalyticsResponse;
import com.bank.bankmanagementsystem.dto.NotificationResponse;
import com.bank.bankmanagementsystem.dto.RecipientPreviewResponse;
import com.bank.bankmanagementsystem.dto.DepositRequest;
import com.bank.bankmanagementsystem.dto.TransferRequest;
import com.bank.bankmanagementsystem.dto.TransactionResponse;
import com.bank.bankmanagementsystem.dto.WithdrawRequest;
import com.bank.bankmanagementsystem.entity.Customer;
import com.bank.bankmanagementsystem.enums.AccountType;
import com.bank.bankmanagementsystem.enums.Role;
import com.bank.bankmanagementsystem.exception.AccountNotFoundException;
import com.bank.bankmanagementsystem.repository.CustomerRepository;
import com.bank.bankmanagementsystem.service.AccountService;
import com.bank.bankmanagementsystem.service.AdminAnalyticsService;
import com.bank.bankmanagementsystem.service.NotificationService;
import com.bank.bankmanagementsystem.service.TransactionService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest(properties = {
		"spring.datasource.url=jdbc:h2:mem:bank-management-system-test;DB_CLOSE_DELAY=-1",
		"spring.datasource.username=sa",
		"spring.datasource.password=",
		"spring.datasource.driver-class-name=org.h2.Driver",
		"spring.jpa.hibernate.ddl-auto=create-drop",
		"jwt.secret=test-only-signing-key-that-is-at-least-32-bytes-long",
		"app.admin.email=admin@example.test",
		"app.admin.password=test-only-password"
})
class BankManagementSystemApplicationTests {

	@Autowired
	private AccountService accountService;

	@Autowired
	private TransactionService transactionService;

	@Autowired
	private NotificationService notificationService;

	@Autowired
	private AdminAnalyticsService adminAnalyticsService;

	@Autowired
	private CustomerRepository customerRepository;

	@Test
	void contextLoads() {
	}

	@Test
	@Transactional
	void customerCanOpenAccountDepositWithdrawAndReadHistory() {
		Customer customer = createCustomer();
		AccountResponse account = accountService.createAccount(
				customer.getEmail(),
				AccountType.SAVINGS
		);

		assertNotNull(account.getId());
		assertNotNull(account.getAccountNumber());

		DepositRequest deposit = new DepositRequest();
		deposit.setAmount(new BigDecimal("100.00"));
		TransactionResponse depositResponse = transactionService.deposit(
				account.getAccountNumber(),
				deposit,
				customer.getEmail()
		);
		assertEquals(new BigDecimal("100.00"), depositResponse.getReceiverBalanceAfter());

		WithdrawRequest withdrawal = new WithdrawRequest();
		withdrawal.setAmount(new BigDecimal("25.00"));
		TransactionResponse withdrawalResponse = transactionService.withdraw(
				account.getAccountNumber(),
				withdrawal,
				customer.getEmail()
		);
		assertEquals(new BigDecimal("75.00"), withdrawalResponse.getSenderBalanceAfter());

		assertEquals(
				new BigDecimal("75.00"),
				accountService.getAccountForCustomer(
						account.getAccountNumber(),
						customer.getEmail()
				).getBalance()
		);
		List<TransactionResponse> history =
				transactionService.getTransactionHistory(
						account.getAccountNumber(),
						customer.getEmail()
				);
		assertEquals(2, history.size());
				assertNull(history.get(0).getSenderBalanceAfter());
		assertEquals(2, notificationService.getForCustomer(customer.getEmail()).size());
	}

	@Test
	@Transactional
	void customerCannotDepositToAnotherCustomersAccount() {
		Customer owner = createCustomer();
		Customer otherCustomer = createCustomer();
		AccountResponse account = accountService.createAccount(
				owner.getEmail(),
				AccountType.SAVINGS
		);
		DepositRequest deposit = new DepositRequest();
		deposit.setAmount(new BigDecimal("50.00"));

		assertThrows(
				AccountNotFoundException.class,
				() -> transactionService.deposit(
						account.getAccountNumber(),
						deposit,
						otherCustomer.getEmail()
				)
		);
	}

	@Test
	@Transactional
	void transferUpdatesBothAccountsAndAppearsInReceiverHistory() {
		Customer sender = createCustomer();
		Customer receiver = createCustomer();
		AccountResponse senderAccount = accountService.createAccount(
				sender.getEmail(),
				AccountType.SAVINGS
		);
		AccountResponse receiverAccount = accountService.createAccount(
				receiver.getEmail(),
				AccountType.SAVINGS
		);

		DepositRequest deposit = new DepositRequest();
		deposit.setAmount(new BigDecimal("100.00"));
		transactionService.deposit(
				senderAccount.getAccountNumber(),
				deposit,
				sender.getEmail()
		);

		TransferRequest transfer = new TransferRequest();
		transfer.setReceiverAccountNumber(receiverAccount.getAccountNumber());
		transfer.setAmount(new BigDecimal("40.00"));
		transfer.setDescription("Test transfer");
		TransactionResponse response = transactionService.transfer(
				senderAccount.getAccountNumber(),
				transfer,
				sender.getEmail()
		);

		assertEquals(senderAccount.getAccountNumber(), response.getSenderAccountNumber());
		assertEquals(receiverAccount.getAccountNumber(), response.getReceiverAccountNumber());
		assertEquals(new BigDecimal("60.00"), response.getSenderBalanceAfter());
		assertEquals(new BigDecimal("40.00"), response.getReceiverBalanceAfter());
		assertEquals(
				new BigDecimal("60.00"),
				accountService.getAccountForCustomer(
						senderAccount.getAccountNumber(),
						sender.getEmail()
				).getBalance()
		);
		assertEquals(
				new BigDecimal("40.00"),
				accountService.getAccountForCustomer(
						receiverAccount.getAccountNumber(),
						receiver.getEmail()
				).getBalance()
		);
		assertEquals(
				1,
				transactionService.getTransactionHistory(
						receiverAccount.getAccountNumber(),
						receiver.getEmail()
				).size()
		);
		assertEquals(2, notificationService.getForCustomer(sender.getEmail()).size());
		assertEquals(1, notificationService.getForCustomer(receiver.getEmail()).size());
		NotificationResponse receiverNotification =
				notificationService.getForCustomer(receiver.getEmail()).get(0);
		assertTrue(
				notificationService.markRead(
						receiverNotification.getId(),
						receiver.getEmail()
				).isRead()
		);
		RecipientPreviewResponse preview = accountService.getRecipientPreview(
				receiverAccount.getAccountNumber()
		);
		assertEquals("Test Customer", preview.getHolderName());
		assertEquals(receiverAccount.getAccountNumber(), preview.getAccountNumber());
	}

	@Test
	@Transactional
	void withdrawalCannotOverdrawAccount() {
		Customer customer = createCustomer();
		AccountResponse account = accountService.createAccount(
				customer.getEmail(),
				AccountType.CURRENT
		);
		WithdrawRequest withdrawal = new WithdrawRequest();
		withdrawal.setAmount(new BigDecimal("1.00"));

		assertThrows(
				com.bank.bankmanagementsystem.exception.InsufficientBalanceException.class,
				() -> transactionService.withdraw(
						account.getAccountNumber(),
						withdrawal,
						customer.getEmail()
				)
		);
		assertEquals(
				0,
				accountService.getAccountForCustomer(
						account.getAccountNumber(),
						customer.getEmail()
				).getBalance().compareTo(BigDecimal.ZERO)
		);
	}

	@Test
	@Transactional
	void depositRejectsAmountsWithMoreThanTwoDecimalPlaces() {
		Customer customer = createCustomer();
		AccountResponse account = accountService.createAccount(
				customer.getEmail(),
				AccountType.SAVINGS
		);
		DepositRequest deposit = new DepositRequest();
		deposit.setAmount(new BigDecimal("1.001"));

		assertThrows(
				IllegalArgumentException.class,
				() -> transactionService.deposit(
						account.getAccountNumber(),
						deposit,
						customer.getEmail()
				)
		);
	}

	@Test
	@Transactional
	void customerCannotMarkAnotherCustomersNotificationAsRead() {
		Customer owner = createCustomer();
		Customer otherCustomer = createCustomer();
		AccountResponse account = accountService.createAccount(
				owner.getEmail(),
				AccountType.SAVINGS
		);
		DepositRequest deposit = new DepositRequest();
		deposit.setAmount(new BigDecimal("10.00"));
		transactionService.deposit(
				account.getAccountNumber(),
				deposit,
				owner.getEmail()
		);
		NotificationResponse notification =
				notificationService.getForCustomer(owner.getEmail()).get(0);

		assertThrows(
				com.bank.bankmanagementsystem.exception.NotificationNotFoundException.class,
				() -> notificationService.markRead(
						notification.getId(),
						otherCustomer.getEmail()
				)
		);
	}

	@Test
	@Transactional
	void adminAnalyticsAggregateExistingDatabaseTransactions() {
		Customer customer = createCustomer();
		AccountResponse account = accountService.createAccount(
				customer.getEmail(),
				AccountType.SAVINGS
		);
		DepositRequest deposit = new DepositRequest();
		deposit.setAmount(new BigDecimal("125.50"));
		transactionService.deposit(
				account.getAccountNumber(),
				deposit,
				customer.getEmail()
		);

		AdminAnalyticsResponse analytics = adminAnalyticsService.getAnalytics();

		assertEquals(1, analytics.getCustomerCount());
		assertEquals(1, analytics.getAccountCount());
		assertEquals(1, analytics.getActiveAccountCount());
		assertEquals(1, analytics.getTransactionCount());
		assertEquals(new BigDecimal("125.50"), analytics.getDepositVolume());
	}

	private Customer createCustomer() {
		String suffix = UUID.randomUUID().toString();
		Customer customer = new Customer();
		customer.setName("Test Customer");
		customer.setEmail(suffix + "@example.test");
		customer.setPhone("5550000000");
		customer.setAddress("Test Address");
		customer.setPassword("test-only-password");
		customer.setRole(Role.CUSTOMER);
		return customerRepository.save(customer);
	}
}
