package com.cdac.canteen.controller;

import com.cdac.canteen.dto.WalletAddRequest;
import com.cdac.canteen.entity.Student;
import com.cdac.canteen.service.AuthHelper;
import com.cdac.canteen.service.WalletService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/wallet")
public class WalletController {

    private final WalletService walletService;
    private final AuthHelper authHelper;

    public WalletController(WalletService walletService, AuthHelper authHelper) {
        this.walletService = walletService;
        this.authHelper = authHelper;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getWallet(
            @RequestHeader(value = "X-Auth-Token", required = false) String token) {
        Student student = authHelper.requireStudent(token);
        return ResponseEntity.ok(walletService.getWalletSummary(student));
    }

    @PostMapping("/add")
    public ResponseEntity<Map<String, Object>> addMoney(
            @RequestHeader(value = "X-Auth-Token", required = false) String token,
            @Valid @RequestBody WalletAddRequest request) {
        Student student = authHelper.requireStudent(token);
        return ResponseEntity.ok(walletService.addMoney(student, request));
    }
}
