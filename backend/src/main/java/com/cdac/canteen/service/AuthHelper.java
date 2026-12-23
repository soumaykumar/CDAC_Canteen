package com.cdac.canteen.service;

import com.cdac.canteen.entity.Admin;
import com.cdac.canteen.entity.Student;
import com.cdac.canteen.exception.ApiException;
import com.cdac.canteen.repository.AdminRepository;
import com.cdac.canteen.repository.StudentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

@Component
public class AuthHelper {

    private final StudentRepository studentRepository;
    private final AdminRepository adminRepository;

    public AuthHelper(StudentRepository studentRepository, AdminRepository adminRepository) {
        this.studentRepository = studentRepository;
        this.adminRepository = adminRepository;
    }

    public Student requireStudent(String token) {
        if (token == null || token.isBlank()) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Please log in to continue.");
        }
        return studentRepository.findByAuthToken(token.trim())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Session expired. Please log in again."));
    }

    public Admin requireAdmin(String token) {
        if (token == null || token.isBlank()) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Admin authentication required.");
        }
        return adminRepository.findByAuthToken(token.trim())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Admin session expired. Please sign in again."));
    }
}
