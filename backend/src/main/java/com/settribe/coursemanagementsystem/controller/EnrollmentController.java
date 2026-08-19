package com.settribe.coursemanagementsystem.controller;

import com.settribe.coursemanagementsystem.model.Course;
import com.settribe.coursemanagementsystem.model.Enrollment;
import com.settribe.coursemanagementsystem.model.User;
import com.settribe.coursemanagementsystem.repository.UserRepository;
import com.settribe.coursemanagementsystem.service.CourseService;
import com.settribe.coursemanagementsystem.service.EnrollmentService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api")
public class EnrollmentController {

    private final EnrollmentService enrollmentService;
    private final CourseService courseService;
    private final UserRepository userRepository;

    public EnrollmentController(
            EnrollmentService enrollmentService,
            CourseService courseService,
            UserRepository userRepository) {

        this.enrollmentService = enrollmentService;
        this.courseService = courseService;
        this.userRepository = userRepository;
    }

    // Get currently logged-in user
    private User getCurrentUser() {

        Object principal = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getPrincipal();

        String email = "";

        if (principal instanceof UserDetails) {
            email = ((UserDetails) principal).getUsername();
        } else if (principal != null) {
            email = principal.toString();
        }

        return userRepository.findByEmail(email).orElse(null);
    }

    // Enroll student in a course
    @PostMapping("/courses/{id}/enroll")
    public ResponseEntity<?> enrollInCourse(
            @PathVariable("id") Long courseId) {

        // Get logged-in user
        User user = getCurrentUser();

        if (user == null) {
            Map<String, String> response = new HashMap<>();
            response.put("error", "Unauthorized user context");

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(response);
        }

        // Only students can enroll
        if (user.getRole() == null ||
                !user.getRole().equalsIgnoreCase("STUDENT")) {

            Map<String, String> response = new HashMap<>();
            response.put("error", "Only students can enroll in courses");

            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body(response);
        }

        // Find course
        Optional<Course> courseOpt =
                courseService.getCourseById(courseId);

        if (!courseOpt.isPresent()) {

            Map<String, String> response = new HashMap<>();
            response.put("error", "Course not found");

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(response);
        }

        Course course = courseOpt.get();

        // Check if already enrolled
        if (enrollmentService.isAlreadyEnrolled(
                user.getId(), courseId)) {

            Map<String, String> response = new HashMap<>();
            response.put(
                    "error",
                    "You are already enrolled in this course"
            );

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(response);
        }

        // Enroll student
        try {

            Enrollment enrollment =
                    enrollmentService.enroll(user, course);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(enrollment);

        } catch (IllegalArgumentException e) {

            Map<String, String> response = new HashMap<>();
            response.put("error", e.getMessage());

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(response);
        }
    }

    // Get courses/enrollments of logged-in student
    @GetMapping("/enrollments")
    public ResponseEntity<?> getMyEnrollments() {

        User user = getCurrentUser();

        if (user == null) {

            Map<String, String> response = new HashMap<>();
            response.put("error", "Unauthorized user context");

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(response);
        }

        List<Enrollment> enrollments =
                enrollmentService.getEnrollmentsByUserId(user.getId());

        return ResponseEntity.ok(enrollments);
    }

    // Unenroll student from course
    @DeleteMapping("/courses/{id}/unenroll")
    public ResponseEntity<?> unenrollFromCourse(
            @PathVariable("id") Long courseId) {

        User user = getCurrentUser();

        if (user == null) {

            Map<String, String> response = new HashMap<>();
            response.put("error", "Unauthorized user context");

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(response);
        }

        boolean unenrolled =
                enrollmentService.unenroll(
                        user.getId(),
                        courseId
                );

        if (unenrolled) {

            Map<String, String> response = new HashMap<>();
            response.put(
                    "message",
                    "Successfully dropped course"
            );

            return ResponseEntity.ok(response);

        } else {

            Map<String, String> response = new HashMap<>();
            response.put(
                    "error",
                    "You are not enrolled in this course"
            );

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(response);
        }
    }
}