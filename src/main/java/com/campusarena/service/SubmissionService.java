package com.campusarena.service;

import com.campusarena.model.Challenge;
import com.campusarena.model.Student;
import com.campusarena.model.Submission;
import com.campusarena.repository.ChallengeRepository;
import com.campusarena.repository.StudentRepository;
import com.campusarena.repository.SubmissionRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class SubmissionService {
    private final SubmissionRepository repository;
    private final StudentRepository studentRepository;
    private final ChallengeRepository challengeRepository;

    public SubmissionService(SubmissionRepository repository,
                             StudentRepository studentRepository,
                             ChallengeRepository challengeRepository) {
        this.repository = repository;
        this.studentRepository = studentRepository;
        this.challengeRepository = challengeRepository;
    }

    private void populateJoinedFields(Submission s) {
        if (s == null) return;
        if (s.getStudentId() != null) {
            studentRepository.findById(s.getStudentId()).ifPresent(st -> {
                s.setStudentName(st.getStudentName());
                s.setStudentEmail(st.getEmail());
            });
        }
        if (s.getChallengeId() != null) {
            challengeRepository.findById(s.getChallengeId()).ifPresent(ch -> {
                s.setChallengeTitle(ch.getChallengeTitle());
                s.setQuestionType(ch.getQuestionType());
                s.setMaxPoints(ch.getPoints());
                s.setCompetitionId(ch.getCompetitionId());
            });
        }
    }

    public List<Submission> findAll() {
        List<Submission> list = repository.findAll();
        list.forEach(this::populateJoinedFields);
        return list;
    }

    public Optional<Submission> findById(Integer id) {
        Optional<Submission> opt = repository.findById(id);
        opt.ifPresent(this::populateJoinedFields);
        return opt;
    }

    public List<Submission> findByStudentId(Integer studentId) {
        List<Submission> list = repository.findByStudentId(studentId);
        list.forEach(this::populateJoinedFields);
        return list;
    }

    public List<Submission> findByChallengeId(Integer challengeId) {
        List<Submission> list = repository.findByChallengeId(challengeId);
        list.forEach(this::populateJoinedFields);
        return list;
    }

    public Submission save(Submission item) {
        if (item == null) throw new IllegalArgumentException("Submission must not be null");
        if (item.getSubmissionTime() == null) {
            item.setSubmissionTime(LocalDateTime.now());
        }
        if (item.getEvaluationStatus() == null) {
            item.setEvaluationStatus("PENDING");
        }
        if (item.getStudentId() == null) {
            List<Student> students = studentRepository.findAll();
            if (!students.isEmpty()) {
                item.setStudentId(students.get(0).getStudentId());
            } else {
                Student defaultStudent = new Student();
                defaultStudent.setStudentName("Student Participant");
                defaultStudent.setEmail("student@campus.edu");
                defaultStudent.setDepartment("Computer Science");
                defaultStudent.setYearOfStudy(2);
                defaultStudent.setCreatedAt(LocalDateTime.now());
                item.setStudentId(studentRepository.save(defaultStudent).getStudentId());
            }
        }
        if (item.getChallengeId() == null) {
            List<Challenge> challenges = challengeRepository.findAll();
            if (!challenges.isEmpty()) {
                item.setChallengeId(challenges.get(0).getChallengeId());
            } else {
                item.setChallengeId(1);
            }
        }

        // Auto-grade MCQ questions
        if (item.getChallengeId() != null) {
            challengeRepository.findById(item.getChallengeId()).ifPresent(ch -> {
                String type = ch.getQuestionType();
                if (type != null && (type.equalsIgnoreCase("MCQ") || type.equalsIgnoreCase("MULTIPLE_CHOICE"))) {
                    String correct = ch.getCorrectAnswer() != null ? ch.getCorrectAnswer().trim() : "";
                    String submitted = item.getSubmittedAnswer() != null ? item.getSubmittedAnswer().trim() : "";
                    boolean isCorrect = !correct.isEmpty() && (
                        submitted.equalsIgnoreCase(correct) ||
                        submitted.startsWith(correct + " ") ||
                        submitted.startsWith(correct + ":") ||
                        submitted.startsWith(correct + ".") ||
                        submitted.equalsIgnoreCase("Option " + correct)
                    );
                    if (isCorrect) {
                        item.setScore(ch.getPoints() > 0 ? ch.getPoints() : 20);
                        item.setEvaluationStatus("EVALUATED");
                        item.setEvaluatorNotes("Auto-graded: Correct answer (+" + item.getScore() + " pts)");
                    } else {
                        item.setScore(0);
                        item.setEvaluationStatus("EVALUATED");
                        item.setEvaluatorNotes("Auto-graded: Incorrect answer. Correct option was " + correct);
                    }
                } else if (item.getEvaluationStatus() == null || item.getEvaluationStatus().equals("PENDING")) {
                    item.setEvaluationStatus("UNDER_REVIEW");
                }
            });
        }

        Submission saved = repository.save(item);
        populateJoinedFields(saved);
        return saved;
    }

    public boolean deleteById(Integer id) {
        if (!repository.existsById(id)) return false;
        repository.deleteById(id);
        return true;
    }
}
