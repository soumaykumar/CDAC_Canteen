package com.cdac.canteen.controller;

import com.cdac.canteen.dto.FeedbackRequest;
import com.cdac.canteen.entity.Student;
import com.cdac.canteen.service.AuthHelper;
import com.cdac.canteen.service.FeedbackService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/feedback")
public class FeedbackController {

    private final FeedbackService feedbackService;
    private final AuthHelper authHelper;

    public FeedbackController(FeedbackService feedbackService, AuthHelper authHelper) {
        this.feedbackService = feedbackService;
        this.authHelper = authHelper;
    }

    @GetMapping("/my")
    public ResponseEntity<List<Map<String, Object>>> getMyFeedback(
            @RequestHeader(value = "X-Auth-Token", required = false) String token) {
        Student student = authHelper.requireStudent(token);
        return ResponseEntity.ok(feedbackService.getStudentFeedback(student));
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> submitFeedback(
            @RequestHeader(value = "X-Auth-Token", required = false) String token,
            @Valid @RequestBody FeedbackRequest request) {
        Student student = authHelper.requireStudent(token);
        return ResponseEntity.status(HttpStatus.CREATED).body(feedbackService.submitFeedback(student, request));
    }
}
