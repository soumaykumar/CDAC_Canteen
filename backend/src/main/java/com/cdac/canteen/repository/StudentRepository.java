package com.cdac.canteen.repository;

import com.cdac.canteen.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {

    Optional<Student> findByStudentIdIgnoreCase(String studentId);

    Optional<Student> findByStudentIdIgnoreCaseAndCategory(String studentId, String category);

    Optional<Student> findByEmailIgnoreCase(String email);

    Optional<Student> findByAuthToken(String authToken);

    boolean existsByStudentIdIgnoreCase(String studentId);

    boolean existsByEmailIgnoreCase(String email);

    List<Student> findAllByOrderByCreatedAtDesc();
}
