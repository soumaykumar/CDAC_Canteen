package com.cdac.canteen.service;

import com.cdac.canteen.dto.WalletAddRequest;
import com.cdac.canteen.entity.Student;
import com.cdac.canteen.entity.WalletTransaction;
import com.cdac.canteen.exception.ApiException;
import com.cdac.canteen.repository.StudentRepository;
import com.cdac.canteen.repository.WalletTransactionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class WalletService {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("hh:mm a");

    private final StudentRepository studentRepository;
    private final WalletTransactionRepository transactionRepository;

    public WalletService(StudentRepository studentRepository, WalletTransactionRepository transactionRepository) {
        this.studentRepository = studentRepository;
        this.transactionRepository = transactionRepository;
    }

    public Map<String, Object> getWalletSummary(Student student) {
        List<WalletTransaction> transactions = transactionRepository.findByStudentIdOrderByCreatedAtDesc(student.getId());

        double totalCredited = transactions.stream()
                .filter(t -> "CREDIT".equals(t.getType()))
                .mapToDouble(WalletTransaction::getAmount)
                .sum();

        double totalSpent = transactions.stream()
                .filter(t -> "DEBIT".equals(t.getType()))
                .mapToDouble(WalletTransaction::getAmount)
                .sum();

        List<Map<String, Object>> txList = transactions.stream()
                .map(this::toTransactionDto)
                .collect(Collectors.toList());

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("balance", roundTwo(student.getWalletBalance()));
        response.put("totalCredited", roundTwo(totalCredited));
        response.put("totalSpent", roundTwo(totalSpent));
        response.put("transactions", txList);
        return response;
    }

    @Transactional
    public Map<String, Object> addMoney(Student student, WalletAddRequest request) {
        double amount = roundTwo(request.getAmount());
        double updatedBalance = roundTwo(student.getWalletBalance() + amount);

        student.setWalletBalance(updatedBalance);
        studentRepository.save(student);

        String mode = (request.getPaymentMode() != null && !request.getPaymentMode().isBlank())
                ? request.getPaymentMode().trim()
                : "UPI (Demo)";

        WalletTransaction tx = new WalletTransaction();
        tx.setStudent(student);
        tx.setType("CREDIT");
        tx.setAmount(amount);
        tx.setDescription("Wallet Top-Up via " + mode);
        tx.setBalanceAfter(updatedBalance);
        transactionRepository.save(tx);

        Map<String, Object> response = getWalletSummary(student);
        response.put("message", "₹" + String.format("%.0f", amount) + " added to your Campus Wallet!");
        return response;
    }

    @Transactional
    public void debitForOrder(Student student, double amount, String orderCode) {
        double current = student.getWalletBalance();
        if (current < amount) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Insufficient Campus Wallet balance. Available: ₹" + String.format("%.2f", current));
        }

        double updatedBalance = roundTwo(current - amount);
        student.setWalletBalance(updatedBalance);
        studentRepository.save(student);

        WalletTransaction tx = new WalletTransaction();
        tx.setStudent(student);
        tx.setType("DEBIT");
        tx.setAmount(roundTwo(amount));
        tx.setDescription("Order Payment (" + orderCode + ")");
        tx.setBalanceAfter(updatedBalance);
        transactionRepository.save(tx);
    }

    @Transactional
    public void refundForOrder(Student student, double amount, String orderCode) {
        double updatedBalance = roundTwo(student.getWalletBalance() + amount);
        student.setWalletBalance(updatedBalance);
        studentRepository.save(student);

        WalletTransaction tx = new WalletTransaction();
        tx.setStudent(student);
        tx.setType("CREDIT");
        tx.setAmount(roundTwo(amount));
        tx.setDescription("Refund for Cancelled Order (" + orderCode + ")");
        tx.setBalanceAfter(updatedBalance);
        transactionRepository.save(tx);
    }

    private Map<String, Object> toTransactionDto(WalletTransaction tx) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", tx.getId());
        map.put("type", tx.getType());
        map.put("amount", roundTwo(tx.getAmount()));
        map.put("description", tx.getDescription());
        map.put("balanceAfter", roundTwo(tx.getBalanceAfter()));
        map.put("date", tx.getCreatedAt().format(DATE_FMT));
        map.put("time", tx.getCreatedAt().format(TIME_FMT));
        map.put("createdAt", tx.getCreatedAt());
        return map;
    }

    private double roundTwo(double val) {
        return Math.round(val * 100.0) / 100.0;
    }
}
