package com.cdac.canteen.controller;

import com.cdac.canteen.dto.*;
import com.cdac.canteen.entity.Admin;
import com.cdac.canteen.entity.MenuItem;
import com.cdac.canteen.service.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;
    private final MenuService menuService;
    private final OrderService orderService;
    private final FeedbackService feedbackService;
    private final AuthHelper authHelper;

    public AdminController(AdminService adminService,
                           MenuService menuService,
                           OrderService orderService,
                           FeedbackService feedbackService,
                           AuthHelper authHelper) {
        this.adminService = adminService;
        this.menuService = menuService;
        this.orderService = orderService;
        this.feedbackService = feedbackService;
        this.authHelper = authHelper;
    }

    // --- ADMIN AUTH ---

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@Valid @RequestBody AdminRegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@Valid @RequestBody AdminLoginRequest request) {
        return ResponseEntity.ok(adminService.login(request));
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout(
            @RequestHeader(value = "X-Auth-Token", required = false) String token) {
        if (token != null && !token.isBlank()) {
            try {
                Admin admin = authHelper.requireAdmin(token);
                adminService.logout(admin);
            } catch (Exception ignored) {
                // Already logged out
            }
        }
        return ResponseEntity.ok(Map.of("message", "Admin logged out successfully."));
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getProfile(
            @RequestHeader(value = "X-Auth-Token", required = false) String token) {
        Admin admin = authHelper.requireAdmin(token);
        return ResponseEntity.ok(Map.of("admin", adminService.toAdminDto(admin)));
    }

    @PutMapping("/profile")
    public ResponseEntity<Map<String, Object>> updateProfile(
            @RequestHeader(value = "X-Auth-Token", required = false) String token,
            @Valid @RequestBody AdminProfileUpdateRequest request) {
        Admin admin = authHelper.requireAdmin(token);
        return ResponseEntity.ok(adminService.updateProfile(admin, request));
    }

    @PutMapping("/change-password")
    public ResponseEntity<Map<String, Object>> changePassword(
            @RequestHeader(value = "X-Auth-Token", required = false) String token,
            @Valid @RequestBody ChangePasswordRequest request) {
        Admin admin = authHelper.requireAdmin(token);
        return ResponseEntity.ok(adminService.changePassword(admin, request));
    }

    // --- DASHBOARD & ANALYTICS ---

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboard(
            @RequestHeader(value = "X-Auth-Token", required = false) String token) {
        authHelper.requireAdmin(token);
        return ResponseEntity.ok(adminService.getDashboardSummary());
    }

    // --- ORDERS MANAGEMENT ---

    @GetMapping("/orders")
    public ResponseEntity<List<Map<String, Object>>> getAllOrders(
            @RequestHeader(value = "X-Auth-Token", required = false) String token,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search) {
        authHelper.requireAdmin(token);
        return ResponseEntity.ok(orderService.getAllOrders(status, search));
    }

    @PatchMapping("/orders/{id}/status")
    public ResponseEntity<Map<String, Object>> updateOrderStatus(
            @RequestHeader(value = "X-Auth-Token", required = false) String token,
            @PathVariable Long id,
            @Valid @RequestBody OrderStatusRequest request) {
        authHelper.requireAdmin(token);
        return ResponseEntity.ok(orderService.updateOrderStatus(id, request.getStatus()));
    }

    // --- MENU MANAGEMENT ---

    @GetMapping("/menu")
    public ResponseEntity<List<MenuItem>> getAllMenu(
            @RequestHeader(value = "X-Auth-Token", required = false) String token) {
        authHelper.requireAdmin(token);
        return ResponseEntity.ok(menuService.getMenuItems(null, null, null, null));
    }

    @PostMapping("/menu")
    public ResponseEntity<MenuItem> createMenuItem(
            @RequestHeader(value = "X-Auth-Token", required = false) String token,
            @Valid @RequestBody MenuItemRequest request) {
        authHelper.requireAdmin(token);
        return ResponseEntity.status(HttpStatus.CREATED).body(menuService.createItem(request));
    }

    @PutMapping("/menu/{id}")
    public ResponseEntity<MenuItem> updateMenuItem(
            @RequestHeader(value = "X-Auth-Token", required = false) String token,
            @PathVariable Long id,
            @Valid @RequestBody MenuItemRequest request) {
        authHelper.requireAdmin(token);
        return ResponseEntity.ok(menuService.updateItem(id, request));
    }

    @PatchMapping("/menu/{id}/availability")
    public ResponseEntity<MenuItem> toggleAvailability(
            @RequestHeader(value = "X-Auth-Token", required = false) String token,
            @PathVariable Long id) {
        authHelper.requireAdmin(token);
        return ResponseEntity.ok(menuService.toggleAvailability(id));
    }

    @PatchMapping("/menu/{id}/special")
    public ResponseEntity<MenuItem> toggleSpecial(
            @RequestHeader(value = "X-Auth-Token", required = false) String token,
            @PathVariable Long id) {
        authHelper.requireAdmin(token);
        return ResponseEntity.ok(menuService.toggleSpecial(id));
    }

    @DeleteMapping("/menu/{id}")
    public ResponseEntity<Map<String, String>> deleteMenuItem(
            @RequestHeader(value = "X-Auth-Token", required = false) String token,
            @PathVariable Long id) {
        authHelper.requireAdmin(token);
        menuService.deleteItem(id);
        return ResponseEntity.ok(Map.of("message", "Menu item deleted successfully."));
    }

    // --- STUDENTS DIRECTORY ---

    @GetMapping("/students")
    public ResponseEntity<List<Map<String, Object>>> getStudents(
            @RequestHeader(value = "X-Auth-Token", required = false) String token) {
        authHelper.requireAdmin(token);
        return ResponseEntity.ok(adminService.getAllStudents());
    }

    // --- FEEDBACK MANAGEMENT ---

    @GetMapping("/feedback")
    public ResponseEntity<List<Map<String, Object>>> getFeedback(
            @RequestHeader(value = "X-Auth-Token", required = false) String token) {
        authHelper.requireAdmin(token);
        return ResponseEntity.ok(feedbackService.getAllFeedback());
    }

    @PatchMapping("/feedback/{id}/reply")
    public ResponseEntity<Map<String, Object>> replyFeedback(
            @RequestHeader(value = "X-Auth-Token", required = false) String token,
            @PathVariable Long id,
            @Valid @RequestBody FeedbackReplyRequest request) {
        authHelper.requireAdmin(token);
        return ResponseEntity.ok(feedbackService.replyToFeedback(id, request.getReply()));
    }
}
