package com.cdac.canteen.repository;

import com.cdac.canteen.entity.Feedback;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FeedbackRepository extends JpaRepository<Feedback, Long> {

    List<Feedback> findByStudentIdOrderByCreatedAtDesc(Long studentDbId);

    List<Feedback> findAllByOrderByCreatedAtDesc();
}
