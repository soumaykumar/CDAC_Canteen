package com.cdac.canteen.service;

import com.cdac.canteen.dto.AdminLoginRequest;
import com.cdac.canteen.dto.AdminProfileUpdateRequest;
import com.cdac.canteen.dto.AdminRegisterRequest;
import com.cdac.canteen.dto.ChangePasswordRequest;
import com.cdac.canteen.entity.Admin;
import com.cdac.canteen.entity.CanteenOrder;
import com.cdac.canteen.entity.Feedback;
import com.cdac.canteen.entity.MenuItem;
import com.cdac.canteen.entity.OrderItem;
import com.cdac.canteen.entity.Student;
import com.cdac.canteen.exception.ApiException;
import com.cdac.canteen.repository.AdminRepository;
import com.cdac.canteen.repository.FeedbackRepository;
import com.cdac.canteen.repository.MenuItemRepository;
import com.cdac.canteen.repository.OrderRepository;
import com.cdac.canteen.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class AdminService {

    @Value("${app.admin.invitation-code:CDAC2026}")
    private String invitationCode;

    private final AdminRepository adminRepository;
    private final StudentRepository studentRepository;
    private final OrderRepository orderRepository;
    private final MenuItemRepository menuItemRepository;
    private final FeedbackRepository feedbackRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public AdminService(AdminRepository adminRepository,
                        StudentRepository studentRepository,
                        OrderRepository orderRepository,
                        MenuItemRepository menuItemRepository,
                        FeedbackRepository feedbackRepository,
                        BCryptPasswordEncoder passwordEncoder) {
        this.adminRepository = adminRepository;
        this.studentRepository = studentRepository;
        this.orderRepository = orderRepository;
        this.menuItemRepository = menuItemRepository;
        this.feedbackRepository = feedbackRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Map<String, Object> register(AdminRegisterRequest request) {
        if (!invitationCode.equals(request.getRegistrationCode().trim())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Invalid administrator invitation code.");
        }

        String email = request.getEmail().trim().toLowerCase();
        String employeeId = request.getEmployeeId().trim().toUpperCase();

        if (adminRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An administrator with this email already exists.");
        }

        if (adminRepository.existsByEmployeeIdIgnoreCase(employeeId)) {
            throw new ApiException(HttpStatus.CONFLICT, "This Employee / Staff ID is already registered.");
        }

        Admin admin = new Admin();
        admin.setName(request.getName().trim());
        admin.setEmail(email);
        admin.setEmployeeId(employeeId);
        admin.setPassword(passwordEncoder.encode(request.getPassword()));

        Admin saved = adminRepository.save(admin);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Administrator account created successfully!");
        response.put("admin", toAdminDto(saved));
        return response;
    }

    public Map<String, Object> login(AdminLoginRequest request) {
        Admin admin = adminRepository.findByEmailIgnoreCase(request.getEmail().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));

        if (!passwordEncoder.matches(request.getPassword(), admin.getPassword())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }

        String token = UUID.randomUUID().toString();
        admin.setAuthToken(token);
        adminRepository.save(admin);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Admin login successful");
        response.put("token", token);
        response.put("admin", toAdminDto(admin));
        return response;
    }

    public void logout(Admin admin) {
        admin.setAuthToken(null);
        adminRepository.save(admin);
    }

    public Map<String, Object> updateProfile(Admin admin, AdminProfileUpdateRequest request) {
        String newEmail = request.getEmail().trim().toLowerCase();
        if (!admin.getEmail().equalsIgnoreCase(newEmail) && adminRepository.existsByEmailIgnoreCase(newEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "This email is already registered to another admin.");
        }

        admin.setName(request.getName().trim());
        admin.setEmail(newEmail);
        Admin saved = adminRepository.save(admin);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Administrator profile updated successfully!");
        response.put("admin", toAdminDto(saved));
        return response;
    }

    public Map<String, Object> changePassword(Admin admin, ChangePasswordRequest request) {
        if (!passwordEncoder.matches(request.getCurrentPassword(), admin.getPassword())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Current password is incorrect.");
        }

        admin.setPassword(passwordEncoder.encode(request.getNewPassword()));
        adminRepository.save(admin);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Administrator password updated successfully!");
        return response;
    }

    public List<Map<String, Object>> getAllStudents() {
        List<Student> students = studentRepository.findAllByOrderByCreatedAtDesc();
        List<CanteenOrder> allOrders = orderRepository.findAll();

        Map<Long, List<CanteenOrder>> ordersByStudent = allOrders.stream()
                .collect(Collectors.groupingBy(o -> o.getStudent().getId()));

        List<Map<String, Object>> result = new ArrayList<>();
        for (Student s : students) {
            List<CanteenOrder> studentOrders = ordersByStudent.getOrDefault(s.getId(), List.of());
            double totalSpent = studentOrders.stream()
                    .filter(o -> !"Cancelled".equals(o.getOrderStatus()))
                    .mapToDouble(CanteenOrder::getTotalAmount)
                    .sum();

            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", s.getStudentId());
            row.put("dbId", s.getId());
            row.put("name", s.getFullName());
            row.put("course", s.getCategory());
            row.put("email", s.getEmail());
            row.put("phone", s.getPhone());
            row.put("walletBalance", roundTwo(s.getWalletBalance()));
            row.put("orders", studentOrders.size());
            row.put("totalSpent", roundTwo(totalSpent));
            result.add(row);
        }
        return result;
    }

    public Map<String, Object> getDashboardSummary() {
        List<CanteenOrder> allOrders = orderRepository.findAll();
        List<Student> allStudents = studentRepository.findAll();
        List<MenuItem> topItems = menuItemRepository.findAllByOrderBySoldCountDesc();
        List<Feedback> allFeedbacks = feedbackRepository.findAll();

        List<CanteenOrder> validOrders = allOrders.stream()
                .filter(o -> !"Cancelled".equals(o.getOrderStatus()))
                .collect(Collectors.toList());

        double totalRevenue = validOrders.stream()
                .mapToDouble(CanteenOrder::getTotalAmount)
                .sum();

        long completedOrders = allOrders.stream().filter(o -> "Completed".equals(o.getOrderStatus())).count();
        long cancelledOrders = allOrders.stream().filter(o -> "Cancelled".equals(o.getOrderStatus())).count();
        long activeOrders = allOrders.stream()
                .filter(o -> "Placed".equals(o.getOrderStatus())
                        || "Preparing".equals(o.getOrderStatus())
                        || "Ready".equals(o.getOrderStatus()))
                .count();

        double averageOrderValue = validOrders.isEmpty() ? 0.0 : totalRevenue / validOrders.size();

        LocalDate today = LocalDate.now();
        double todayRevenue = validOrders.stream()
                .filter(o -> o.getCreatedAt().toLocalDate().equals(today))
                .mapToDouble(CanteenOrder::getTotalAmount)
                .sum();

        long todayOrders = allOrders.stream()
                .filter(o -> o.getCreatedAt().toLocalDate().equals(today))
                .count();

        // Last 7 days daily revenue chart
        List<Map<String, Object>> dailyRevenue = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate day = today.minusDays(i);
            double dayRev = validOrders.stream()
                    .filter(o -> o.getCreatedAt().toLocalDate().equals(day))
                    .mapToDouble(CanteenOrder::getTotalAmount)
                    .sum();
            long dayCount = validOrders.stream()
                    .filter(o -> o.getCreatedAt().toLocalDate().equals(day))
                    .count();

            Map<String, Object> point = new LinkedHashMap<>();
            point.put("day", day.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH));
            point.put("date", day.toString());
            point.put("revenue", roundTwo(dayRev));
            point.put("orders", dayCount);
            dailyRevenue.add(point);
        }

        // Category-wise sales revenue
        Map<String, Double> categoryRevenue = new LinkedHashMap<>();
        for (CanteenOrder order : validOrders) {
            for (OrderItem item : order.getItems()) {
                String cat = item.getItemCategory() != null ? item.getItemCategory() : "Other";
                categoryRevenue.merge(cat, item.getSubtotal(), Double::sum);
            }
        }

        // Payment method breakdown
        Map<String, Long> paymentBreakdown = validOrders.stream()
                .collect(Collectors.groupingBy(CanteenOrder::getPaymentMethod, Collectors.counting()));

        double averageRating = allFeedbacks.isEmpty() ? 0.0
                : allFeedbacks.stream().mapToInt(Feedback::getRating).average().orElse(0.0);

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalRevenue", roundTwo(totalRevenue));
        summary.put("todayRevenue", roundTwo(todayRevenue));
        summary.put("totalOrders", allOrders.size());
        summary.put("todayOrders", todayOrders);
        summary.put("activeOrders", activeOrders);
        summary.put("completedOrders", completedOrders);
        summary.put("cancelledOrders", cancelledOrders);
        summary.put("activeStudents", allStudents.size());
        summary.put("averageOrderValue", roundTwo(averageOrderValue));
        summary.put("averageRating", roundTwo(averageRating));
        summary.put("totalFeedbacks", allFeedbacks.size());
        summary.put("dailyRevenue", dailyRevenue);
        summary.put("categoryRevenue", categoryRevenue);
        summary.put("paymentBreakdown", paymentBreakdown);
        summary.put("popularItems", topItems);
        return summary;
    }

    public Map<String, Object> toAdminDto(Admin admin) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", admin.getId());
        map.put("name", admin.getName());
        map.put("email", admin.getEmail());
        map.put("employeeId", admin.getEmployeeId());
        map.put("createdAt", admin.getCreatedAt());
        return map;
    }

    private double roundTwo(double val) {
        return Math.round(val * 100.0) / 100.0;
    }
}
