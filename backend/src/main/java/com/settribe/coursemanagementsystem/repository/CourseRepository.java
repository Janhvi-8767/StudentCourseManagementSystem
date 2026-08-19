package com.settribe.coursemanagementsystem.repository;

import com.settribe.coursemanagementsystem.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long> {
    List<Course> findByInstructorContainingIgnoreCase(String instructor);
}
