package com.cdac.canteen.service;

import com.cdac.canteen.dto.FeedbackRequest;
import com.cdac.canteen.entity.Feedback;
import com.cdac.canteen.entity.Student;
import com.cdac.canteen.exception.ApiException;
import com.cdac.canteen.repository.FeedbackRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class FeedbackService {

    private static final DateTimeFormatter DATE_TIME_FMT = DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");

    private final FeedbackRepository feedbackRepository;

    public FeedbackService(FeedbackRepository feedbackRepository) {
        this.feedbackRepository = feedbackRepository;
    }

    public Map<String, Object> submitFeedback(Student student, FeedbackRequest request) {
        Feedback feedback = new Feedback();
        feedback.setStudent(student);
        feedback.setRating(request.getRating());
        feedback.setCategory(request.getCategory().trim());
        feedback.setComment(request.getComment().trim());

        Feedback saved = feedbackRepository.save(feedback);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Thank you! Your feedback has been submitted.");
        response.put("feedback", toFeedbackDto(saved));
        return response;
    }

    public List<Map<String, Object>> getStudentFeedback(Student student) {
        return feedbackRepository.findByStudentIdOrderByCreatedAtDesc(student.getId()).stream()
                .map(this::toFeedbackDto)
                .collect(Collectors.toList());
    }

    public List<Map<String, Object>> getAllFeedback() {
        return feedbackRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toFeedbackDto)
                .collect(Collectors.toList());
    }

    public Map<String, Object> replyToFeedback(Long feedbackId, String reply) {
        Feedback feedback = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Feedback record not found."));

        feedback.setAdminReply(reply.trim());
        Feedback saved = feedbackRepository.save(feedback);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Reply saved successfully.");
        response.put("feedback", toFeedbackDto(saved));
        return response;
    }

    private Map<String, Object> toFeedbackDto(Feedback fb) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", fb.getId());
        map.put("studentName", fb.getStudent().getFullName());
        map.put("studentId", fb.getStudent().getStudentId());
        map.put("studentCategory", fb.getStudent().getCategory());
        map.put("rating", fb.getRating());
        map.put("category", fb.getCategory());
        map.put("comment", fb.getComment());
        map.put("adminReply", fb.getAdminReply());
        map.put("formattedDate", fb.getCreatedAt().format(DATE_TIME_FMT));
        map.put("createdAt", fb.getCreatedAt());
        return map;
    }
}
