package com.cdac.canteen.controller;

import com.cdac.canteen.dto.ChangePasswordRequest;
import com.cdac.canteen.dto.ForgotPasswordRequest;
import com.cdac.canteen.dto.ProfileUpdateRequest;
import com.cdac.canteen.dto.StudentLoginRequest;
import com.cdac.canteen.dto.StudentRegisterRequest;
import com.cdac.canteen.entity.Student;
import com.cdac.canteen.service.AuthHelper;
import com.cdac.canteen.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class StudentController {

    private final StudentService studentService;
    private final AuthHelper authHelper;

    public StudentController(StudentService studentService, AuthHelper authHelper) {
        this.studentService = studentService;
        this.authHelper = authHelper;
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@Valid @RequestBody StudentRegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(studentService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@Valid @RequestBody StudentLoginRequest request) {
        return ResponseEntity.ok(studentService.login(request));
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout(
            @RequestHeader(value = "X-Auth-Token", required = false) String token) {
        if (token != null && !token.isBlank()) {
            try {
                Student student = authHelper.requireStudent(token);
                studentService.logout(student);
            } catch (Exception ignored) {
                // Already logged out or expired
            }
        }
        return ResponseEntity.ok(Map.of("message", "Logged out successfully."));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, Object>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        return ResponseEntity.ok(studentService.resetPassword(request));
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getProfile(
            @RequestHeader(value = "X-Auth-Token", required = false) String token) {
        Student student = authHelper.requireStudent(token);
        return ResponseEntity.ok(Map.of("student", studentService.toStudentDto(student)));
    }

    @PutMapping("/profile")
    public ResponseEntity<Map<String, Object>> updateProfile(
            @RequestHeader(value = "X-Auth-Token", required = false) String token,
            @Valid @RequestBody ProfileUpdateRequest request) {
        Student student = authHelper.requireStudent(token);
        return ResponseEntity.ok(studentService.updateProfile(student, request));
    }

    @PutMapping("/change-password")
    public ResponseEntity<Map<String, Object>> changePassword(
            @RequestHeader(value = "X-Auth-Token", required = false) String token,
            @Valid @RequestBody ChangePasswordRequest request) {
        Student student = authHelper.requireStudent(token);
        return ResponseEntity.ok(studentService.changePassword(student, request));
    }
}
