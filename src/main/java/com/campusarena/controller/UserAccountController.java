package com.campusarena.controller;

import com.campusarena.model.Student;
import com.campusarena.model.UserAccount;
import com.campusarena.service.StudentService;
import com.campusarena.service.UserAccountService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/user-accounts")
@CrossOrigin(origins = "*")
public class UserAccountController {
    private final UserAccountService service;
    private final StudentService studentService;

    public UserAccountController(UserAccountService service, StudentService studentService) {
        this.service = service;
        this.studentService = studentService;
    }

    @GetMapping
    public List<UserAccount> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserAccount> getById(@PathVariable Integer id) {
        return service.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<UserAccount> create(@RequestBody UserAccount item) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.save(item));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> creds) {
        String email = creds.get("email");
        String password = creds.get("password");
        String requestedRole = creds.get("role");

        if (email == null || password == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email and password are required"));
        }

        Optional<UserAccount> userOpt = service.findByEmail(email.trim());
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "User not found with this email"));
        }

        UserAccount user = userOpt.get();
        if (!password.equals(user.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Invalid credentials"));
        }

        if (requestedRole != null && !requestedRole.equalsIgnoreCase(user.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Account role does not match requested role"));
        }

        Map<String, Object> resp = new HashMap<>();
        resp.put("userId", user.getUserId());
        resp.put("username", user.getUsername());
        resp.put("email", user.getEmail());
        resp.put("role", user.getRole());
        resp.put("accountStatus", user.getAccountStatus());

        if (user.getStudentId() != null) {
            Optional<Student> studentOpt = studentService.findById(user.getStudentId());
            studentOpt.ifPresent(s -> {
                resp.put("studentId", s.getStudentId());
                resp.put("studentName", s.getStudentName());
                resp.put("department", s.getDepartment());
                resp.put("yearOfStudy", s.getYearOfStudy());
            });
        }

        return ResponseEntity.ok(resp);
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, Object> req) {
        String name = (String) req.get("name");
        String email = (String) req.get("email");
        String password = (String) req.get("password");
        String role = (String) req.getOrDefault("role", "STUDENT");
        String department = (String) req.getOrDefault("department", "Computer Science");
        Object yearObj = req.getOrDefault("yearOfStudy", 1);
        int yearOfStudy = 1;
        if (yearObj instanceof Number) {
            yearOfStudy = ((Number) yearObj).intValue();
        } else if (yearObj instanceof String) {
            try {
                yearOfStudy = Integer.parseInt(((String) yearObj).replaceAll("[^0-9]", ""));
            } catch (Exception ignored) {
                yearOfStudy = 1;
            }
        }

        if (name == null || email == null || password == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Name, email, and password are required"));
        }

        if (service.findByEmail(email.trim()).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", "Account with this email already exists"));
        }

        Integer studentId = null;
        if ("STUDENT".equalsIgnoreCase(role)) {
            Student student = new Student();
            student.setStudentName(name.trim());
            student.setEmail(email.trim());
            student.setDepartment(department);
            student.setYearOfStudy(yearOfStudy);
            student.setCreatedAt(LocalDateTime.now());
            Student savedStudent = studentService.save(student);
            studentId = savedStudent.getStudentId();
        }

        UserAccount user = new UserAccount();
        user.setStudentId(studentId);
        String baseUsername = name.trim();
        String candidateUsername = baseUsername;
        int count = 1;
        while (service.findByUsername(candidateUsername).isPresent()) {
            candidateUsername = baseUsername + "_" + count++;
        }
        user.setUsername(candidateUsername);
        user.setEmail(email.trim());
        user.setPasswordHash(password);
        user.setRole(role.toUpperCase());
        user.setAccountStatus("ACTIVE");
        user.setCreatedAt(LocalDateTime.now());
        UserAccount savedUser = service.save(user);

        Map<String, Object> resp = new HashMap<>();
        resp.put("userId", savedUser.getUserId());
        resp.put("username", savedUser.getUsername());
        resp.put("email", savedUser.getEmail());
        resp.put("role", savedUser.getRole());
        resp.put("studentId", studentId);
        resp.put("department", department);
        resp.put("yearOfStudy", yearOfStudy);

        return ResponseEntity.status(HttpStatus.CREATED).body(resp);
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserAccount> update(@PathVariable Integer id, @RequestBody UserAccount item) {
        if (service.findById(id).isEmpty()) return ResponseEntity.notFound().build();
        item.setUserId(id);
        return ResponseEntity.ok(service.save(item));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        return service.deleteById(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
