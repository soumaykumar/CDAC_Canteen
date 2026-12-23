package com.cdac.canteen.controller;

import com.cdac.canteen.dto.CreateOrderRequest;
import com.cdac.canteen.entity.Student;
import com.cdac.canteen.service.AuthHelper;
import com.cdac.canteen.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;
    private final AuthHelper authHelper;

    public OrderController(OrderService orderService, AuthHelper authHelper) {
        this.orderService = orderService;
        this.authHelper = authHelper;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> placeOrder(
            @RequestHeader(value = "X-Auth-Token", required = false) String token,
            @Valid @RequestBody CreateOrderRequest request) {
        Student student = authHelper.requireStudent(token);
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.placeOrder(student, request));
    }

    @GetMapping("/my")
    public ResponseEntity<List<Map<String, Object>>> getMyOrders(
            @RequestHeader(value = "X-Auth-Token", required = false) String token,
            @RequestParam(required = false) String date,
            @RequestParam(required = false) String status) {
        Student student = authHelper.requireStudent(token);
        return ResponseEntity.ok(orderService.getStudentOrders(student, date, status));
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<Map<String, Object>> cancelOrder(
            @RequestHeader(value = "X-Auth-Token", required = false) String token,
            @PathVariable Long id) {
        Student student = authHelper.requireStudent(token);
        return ResponseEntity.ok(orderService.cancelStudentOrder(student, id));
    }
}
