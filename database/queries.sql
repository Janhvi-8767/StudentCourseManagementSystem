-- SQL Assessment Queries
-- Student Course Management System

-- 1. Display all courses
SELECT * FROM courses;

-- 2. Find courses by instructor (e.g., search for instructor 'Dr. Jane Smith')
-- Exact match:
SELECT * FROM courses 
WHERE instructor = 'Dr. Jane Smith';

-- Case-insensitive partial match:
SELECT * FROM courses 
WHERE LOWER(instructor) LIKE LOWER('%smith%');

-- 3. Count total courses
SELECT COUNT(*) AS total_courses 
FROM courses;

-- 4. Display enrolled courses for a student (e.g., for a student with user_id = 2)
SELECT c.id AS course_id, c.title, c.instructor, c.duration, e.enrolled_at, e.status
FROM courses c
JOIN enrollments e ON c.id = e.course_id
WHERE e.user_id = 2;

-- 5. Join students and courses (Lists all enrollments showing student info and course info)
SELECT 
    u.id AS student_id, 
    u.name AS student_name, 
    u.email AS student_email,
    c.id AS course_id, 
    c.title AS course_title, 
    c.instructor, 
    e.enrolled_at, 
    e.status
FROM enrollments e
JOIN users u ON e.user_id = u.id
JOIN courses c ON e.course_id = c.id;

-- 6. Find students enrolled in a course (e.g., for a course with course_id = 1)
SELECT u.id AS student_id, u.name, u.email, e.enrolled_at, e.status
FROM users u
JOIN enrollments e ON u.id = e.user_id
WHERE e.course_id = 1;

-- 7. Check duplicate enrollment (Queries database to find any duplicate user-course combinations)
-- Note: Our schema has a unique constraint which prevents duplicates, but this query is used to audit/verify.
SELECT user_id, course_id, COUNT(*) AS occurrences
FROM enrollments
GROUP BY user_id, course_id
HAVING occurrences > 1;

-- 8. Count enrollments per course (Shows all courses and their enrollment count, even if 0)
SELECT c.id AS course_id, c.title AS course_title, COUNT(e.id) AS student_count
FROM courses c
LEFT JOIN enrollments e ON c.id = e.course_id
GROUP BY c.id, c.title;
