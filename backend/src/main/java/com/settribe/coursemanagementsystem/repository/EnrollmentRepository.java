package com.settribe.coursemanagementsystem.repository;

import com.settribe.coursemanagementsystem.model.Course;
import com.settribe.coursemanagementsystem.model.Enrollment;
import com.settribe.coursemanagementsystem.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    List<Enrollment> findByUser(User user);
    List<Enrollment> findByUserId(Long userId);
    Optional<Enrollment> findByUserIdAndCourseId(Long userId, Long courseId);
    boolean existsByUserAndCourse(User user, Course course);
    boolean existsByUserIdAndCourseId(Long userId, Long courseId);

    @Modifying
    @Transactional
    void deleteByCourseId(Long courseId);

    @Modifying
    @Transactional
    void deleteByUserIdAndCourseId(Long userId, Long courseId);
}
