package com.campusarena.service;

import com.campusarena.model.Student;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

class StudentServiceTest {

    private StudentService studentService;

    @BeforeEach
    void setUp() {
        studentService = new StudentService();
    }

    @Test
    @DisplayName("Should save and retrieve student")
    void testSaveAndFind() {
        Student student = new Student(null, "Arul Raj", "arul@test.com", "CSE", 3, LocalDateTime.now());
        Student saved = studentService.save(student);

        assertNotNull(saved.getStudentId());
        Optional<Student> found = studentService.findById(saved.getStudentId());
        assertTrue(found.isPresent());
        assertEquals("Arul Raj", found.get().getStudentName());
    }

    @Test
    @DisplayName("Should find all students")
    void testFindAll() {
        studentService.save(new Student(null, "Aarav", "aarav@test.com", "IT", 2, LocalDateTime.now()));
        studentService.save(new Student(null, "Priya", "priya@test.com", "AI", 4, LocalDateTime.now()));

        List<Student> all = studentService.findAll();
        assertEquals(2, all.size());
    }

    @Test
    @DisplayName("Should delete student by ID")
    void testDeleteById() {
        Student saved = studentService.save(new Student(null, "Karthik", "karthik@test.com", "ECE", 1, LocalDateTime.now()));
        boolean deleted = studentService.deleteById(saved.getStudentId());

        assertTrue(deleted);
        assertTrue(studentService.findById(saved.getStudentId()).isEmpty());
    }
}
