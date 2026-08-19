package com.settribe.coursemanagementsystem.config;

import com.settribe.coursemanagementsystem.model.Course;
import com.settribe.coursemanagementsystem.model.User;
import com.settribe.coursemanagementsystem.repository.CourseRepository;
import com.settribe.coursemanagementsystem.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           CourseRepository courseRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        // 1. Seed Default Admin User if missing
        if (!userRepository.existsByEmail("admin@settribe.com")) {
            User admin = new User();
            admin.setName("System Admin");
            admin.setEmail("admin@settribe.com");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setRole("ADMIN");
            userRepository.save(admin);
            System.out.println(">>> Initialized Default Admin Account: admin@settribe.com / admin123");
        }

        // 2. Seed Default Student User if missing
        if (!userRepository.existsByEmail("student@settribe.com")) {
            User student = new User();
            student.setName("Alex Johnson");
            student.setEmail("student@settribe.com");
            student.setPassword(passwordEncoder.encode("student123"));
            student.setRole("STUDENT");
            userRepository.save(student);
            System.out.println(">>> Initialized Default Student Account: student@settribe.com / student123");
        }

        // 3. Seed Starter Courses if fewer than 5 courses exist
        if (courseRepository.count() < 5) {
            courseRepository.deleteAll(); // Clean reset to ensure fresh 5 courses

            Course course1 = new Course();
            course1.setTitle("Full Stack Web Development with Spring Boot & React");
            course1.setDescription("Master modern web application development using Spring Boot 3 REST APIs, Spring Security with JWT authentication, and React with Vite.");
            course1.setInstructor("Dr. Jane Smith");
            course1.setDuration("8 weeks");
            courseRepository.save(course1);

            Course course2 = new Course();
            course2.setTitle("Data Structures & Algorithms in Java");
            course2.setDescription("A comprehensive guide to fundamental data structures, graph algorithms, dynamic programming, and complexity analysis.");
            course2.setInstructor("Prof. Michael Brown");
            course2.setDuration("6 weeks");
            courseRepository.save(course2);

            Course course3 = new Course();
            course3.setTitle("Database Management Systems & SQL Fundamentals");
            course3.setDescription("Learn relational database modeling, normalization, complex SQL joins, indexing, and transaction management with MySQL and H2.");
            course3.setInstructor("Sarah Jenkins");
            course3.setDuration("4 weeks");
            courseRepository.save(course3);

            Course course4 = new Course();
            course4.setTitle("Introduction to Cloud Computing & DevOps");
            course4.setDescription("Understand cloud architecture, containerization with Docker, CI/CD pipelines, and microservice deployment practices.");
            course4.setInstructor("Dr. Jane Smith");
            course4.setDuration("5 weeks");
            courseRepository.save(course4);

            Course course5 = new Course();
            course5.setTitle("Artificial Intelligence & Machine Learning Fundamentals");
            course5.setDescription("Explore foundational ML algorithms, neural networks, computer vision, natural language processing, and practical Python implementations.");
            course5.setInstructor("Prof. David Wilson");
            course5.setDuration("10 weeks");
            courseRepository.save(course5);

            System.out.println(">>> Initialized 5 Starter Courses in Catalog.");
        }
    }
}
