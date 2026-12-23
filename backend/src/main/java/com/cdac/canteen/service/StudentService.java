package com.cdac.canteen.service;

import com.cdac.canteen.dto.ChangePasswordRequest;
import com.cdac.canteen.dto.ForgotPasswordRequest;
import com.cdac.canteen.dto.ProfileUpdateRequest;
import com.cdac.canteen.dto.StudentLoginRequest;
import com.cdac.canteen.dto.StudentRegisterRequest;
import com.cdac.canteen.entity.Student;
import com.cdac.canteen.exception.ApiException;
import com.cdac.canteen.repository.StudentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class StudentService {

    private static final List<String> VALID_CATEGORIES = List.of("PG Diploma", "MCA", "MBA");

    private final StudentRepository studentRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public StudentService(StudentRepository studentRepository, BCryptPasswordEncoder passwordEncoder) {
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Map<String, Object> register(StudentRegisterRequest request) {
        String category = request.getCategory().trim();
        if (!VALID_CATEGORIES.contains(category)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid student category. Choose PG Diploma, MCA, or MBA.");
        }

        String studentId = request.getStudentId().trim().toUpperCase();
        String email = request.getEmail().trim().toLowerCase();

        if (studentRepository.existsByStudentIdIgnoreCase(studentId)) {
            throw new ApiException(HttpStatus.CONFLICT, "This Student ID is already registered.");
        }

        if (studentRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "This Email address is already registered.");
        }

        Student student = new Student();
        student.setCategory(category);
        student.setStudentId(studentId);
        student.setFullName(request.getFullName().trim());
        student.setEmail(email);
        student.setPhone(request.getPhone().trim());
        student.setPassword(passwordEncoder.encode(request.getPassword()));
        student.setWalletBalance(0.0);

        Student saved = studentRepository.save(student);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", category + " student registered successfully!");
        response.put("studentId", saved.getStudentId());
        response.put("student", toStudentDto(saved));
        return response;
    }

    public Map<String, Object> login(StudentLoginRequest request) {
        String category = request.getCategory().trim();
        if (!VALID_CATEGORIES.contains(category)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid student category.");
        }

        Student student = studentRepository
                .findByStudentIdIgnoreCaseAndCategory(request.getStudentId().trim(), category)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Student ID not found for " + category + "."));

        if (!passwordEncoder.matches(request.getPassword(), student.getPassword())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid password. Please try again.");
        }

        String token = UUID.randomUUID().toString();
        student.setAuthToken(token);
        studentRepository.save(student);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Login successful");
        response.put("token", token);
        response.put("student", toStudentDto(student));
        return response;
    }

    public void logout(Student student) {
        student.setAuthToken(null);
        studentRepository.save(student);
    }

    public Map<String, Object> resetPassword(ForgotPasswordRequest request) {
        String category = request.getCategory().trim();
        if (!VALID_CATEGORIES.contains(category)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid student category.");
        }

        Student student = studentRepository
                .findByStudentIdIgnoreCaseAndCategory(request.getStudentId().trim(), category)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No matching student record found."));

        boolean emailMatches = student.getEmail().equalsIgnoreCase(request.getEmail().trim());
        boolean phoneMatches = student.getPhone().equals(request.getPhone().trim());

        if (!emailMatches || !phoneMatches) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Email or mobile number does not match our records.");
        }

        student.setPassword(passwordEncoder.encode(request.getNewPassword()));
        student.setAuthToken(null);
        studentRepository.save(student);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Password reset successfully! You can now log in with your new password.");
        return response;
    }

    public Map<String, Object> updateProfile(Student student, ProfileUpdateRequest request) {
        String newEmail = request.getEmail().trim().toLowerCase();

        if (!student.getEmail().equalsIgnoreCase(newEmail) && studentRepository.existsByEmailIgnoreCase(newEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "This email is already in use by another account.");
        }

        student.setFullName(request.getFullName().trim());
        student.setEmail(newEmail);
        student.setPhone(request.getPhone().trim());

        Student saved = studentRepository.save(student);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Profile updated successfully!");
        response.put("student", toStudentDto(saved));
        return response;
    }

    public Map<String, Object> changePassword(Student student, ChangePasswordRequest request) {
        if (!passwordEncoder.matches(request.getCurrentPassword(), student.getPassword())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Current password is incorrect.");
        }

        if (request.getCurrentPassword().equals(request.getNewPassword())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "New password must be different from your current password.");
        }

        student.setPassword(passwordEncoder.encode(request.getNewPassword()));
        studentRepository.save(student);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Password changed successfully!");
        return response;
    }

    public Map<String, Object> toStudentDto(Student student) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", student.getId());
        map.put("studentId", student.getStudentId());
        map.put("fullName", student.getFullName());
        map.put("name", student.getFullName());
        map.put("category", student.getCategory());
        map.put("email", student.getEmail());
        map.put("phone", student.getPhone());
        map.put("walletBalance", student.getWalletBalance());
        map.put("createdAt", student.getCreatedAt());
        return map;
    }
}
