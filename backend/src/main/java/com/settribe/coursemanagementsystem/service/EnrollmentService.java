package com.settribe.coursemanagementsystem.service;

import com.settribe.coursemanagementsystem.model.Course;
import com.settribe.coursemanagementsystem.model.Enrollment;
import com.settribe.coursemanagementsystem.model.User;
import com.settribe.coursemanagementsystem.repository.EnrollmentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;

    public EnrollmentService(EnrollmentRepository enrollmentRepository) {
        this.enrollmentRepository = enrollmentRepository;
    }

    public boolean isAlreadyEnrolled(Long userId, Long courseId) {
        return enrollmentRepository.existsByUserIdAndCourseId(userId, courseId);
    }

    public Enrollment enroll(User user, Course course) {
        if (isAlreadyEnrolled(user.getId(), course.getId())) {
            throw new IllegalArgumentException("User is already enrolled in this course.");
        }
        
        Enrollment enrollment = new Enrollment();
        enrollment.setUser(user);
        enrollment.setCourse(course);
        enrollment.setStatus("ENROLLED");
        
        return enrollmentRepository.save(enrollment);
    }

    public List<Enrollment> getEnrollmentsByUserId(Long userId) {
        return enrollmentRepository.findByUserId(userId);
    }

    public boolean unenroll(Long userId, Long courseId) {
        if (isAlreadyEnrolled(userId, courseId)) {
            enrollmentRepository.deleteByUserIdAndCourseId(userId, courseId);
            return true;
        }
        return false;
    }
}
