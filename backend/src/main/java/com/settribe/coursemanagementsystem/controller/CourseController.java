package com.settribe.coursemanagementsystem.controller;

import com.settribe.coursemanagementsystem.model.Course;
import com.settribe.coursemanagementsystem.service.CourseService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }


    @GetMapping
    public ResponseEntity<List<Course>> getCourses(@RequestParam(value = "instructor", required = false) String instructor) {
        if (instructor != null && !instructor.trim().isEmpty()) {
            return ResponseEntity.ok(courseService.getCoursesByInstructor(instructor));
        }
        return ResponseEntity.ok(courseService.getAllCourses());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Course> getCourseById(@PathVariable("id") Long id) {
        return courseService.getCourseById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
