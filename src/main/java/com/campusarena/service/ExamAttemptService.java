package com.campusarena.service;

import com.campusarena.model.Challenge;
import com.campusarena.model.ChallengeOption;
import com.campusarena.model.Competition;
import com.campusarena.model.ExamAttempt;
import com.campusarena.model.Student;
import com.campusarena.model.Submission;
import com.campusarena.repository.ChallengeOptionRepository;
import com.campusarena.repository.ChallengeRepository;
import com.campusarena.repository.CompetitionRepository;
import com.campusarena.repository.ExamAttemptRepository;
import com.campusarena.repository.StudentRepository;
import com.campusarena.repository.SubmissionRepository;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class ExamAttemptService {

    private final ExamAttemptRepository repository;
    private final CompetitionRepository competitionRepository;
    private final StudentRepository studentRepository;
    private final ChallengeRepository challengeRepository;
    private final ChallengeOptionRepository challengeOptionRepository;
    private final SubmissionRepository submissionRepository;
    private final ObjectMapper objectMapper;

    public ExamAttemptService(ExamAttemptRepository repository,
                              CompetitionRepository competitionRepository,
                              StudentRepository studentRepository,
                              ChallengeRepository challengeRepository,
                              ChallengeOptionRepository challengeOptionRepository,
                              SubmissionRepository submissionRepository) {
        this.repository = repository;
        this.competitionRepository = competitionRepository;
        this.studentRepository = studentRepository;
        this.challengeRepository = challengeRepository;
        this.challengeOptionRepository = challengeOptionRepository;
        this.submissionRepository = submissionRepository;
        this.objectMapper = new ObjectMapper();
    }

    private void populateJoinedFields(ExamAttempt a) {
        if (a == null) return;
        if (a.getStudentId() != null) {
            studentRepository.findById(a.getStudentId()).ifPresent(st -> {
                a.setStudentName(st.getStudentName());
                a.setStudentEmail(st.getEmail());
            });
        }
        if (a.getCompetitionId() != null) {
            competitionRepository.findById(a.getCompetitionId()).ifPresent(comp -> {
                a.setCompetitionName(comp.getCompetitionName());
                a.setDurationMinutes(comp.getDurationMinutes());
            });
        }
    }

    public List<ExamAttempt> findAll() {
        List<ExamAttempt> list = repository.findAll();
        list.forEach(this::populateJoinedFields);
        return list;
    }

    public Optional<ExamAttempt> findById(Integer id) {
        Optional<ExamAttempt> opt = repository.findById(id);
        opt.ifPresent(this::populateJoinedFields);
        return opt;
    }

    public List<ExamAttempt> findByStudentId(Integer studentId) {
        List<ExamAttempt> list = repository.findByStudentId(studentId);
        list.forEach(this::populateJoinedFields);
        return list;
    }

    public List<ExamAttempt> findByCompetitionId(Integer competitionId) {
        List<ExamAttempt> list = repository.findByCompetitionId(competitionId);
        list.forEach(this::populateJoinedFields);
        return list;
    }

    public Optional<ExamAttempt> findActiveAttempt(Integer studentId, Integer competitionId) {
        Optional<ExamAttempt> opt = repository.findFirstByStudentIdAndCompetitionIdAndStatus(studentId, competitionId, "IN_PROGRESS");
        if (opt.isPresent()) {
            ExamAttempt attempt = opt.get();
            // Check if deadline passed
            if (LocalDateTime.now().isAfter(attempt.getDeadline())) {
                submitAttempt(attempt.getAttemptId(), null);
                return Optional.empty();
            }
            populateJoinedFields(attempt);
            return Optional.of(attempt);
        }
        return Optional.empty();
    }

    @Transactional
    public synchronized ExamAttempt startOrResumeAttempt(Integer studentId, Integer competitionId) {
        if (studentId == null || competitionId == null) {
            throw new IllegalArgumentException("Student ID and Competition ID are required");
        }

        Competition comp = competitionRepository.findById(competitionId)
                .orElseThrow(() -> new IllegalArgumentException("Competition not found with ID: " + competitionId));

        // 1. Check for existing active attempt
        Optional<ExamAttempt> activeOpt = repository.findFirstByStudentIdAndCompetitionIdAndStatus(studentId, competitionId, "IN_PROGRESS");
        if (activeOpt.isPresent()) {
            ExamAttempt attempt = activeOpt.get();
            // If already expired, finalize it
            if (LocalDateTime.now().isAfter(attempt.getDeadline())) {
                return submitAttempt(attempt.getAttemptId(), null);
            }
            populateJoinedFields(attempt);
            return attempt;
        }

        // 2. Check if student already has completed attempts and reached maxAttempts
        List<ExamAttempt> previousAttempts = repository.findByStudentIdAndCompetitionId(studentId, competitionId);
        int maxAttempts = comp.getMaxAttempts() != null && comp.getMaxAttempts() > 0 ? comp.getMaxAttempts() : 5;
        long completedCount = previousAttempts.stream().filter(a -> !"IN_PROGRESS".equals(a.getStatus())).count();
        if (completedCount >= maxAttempts && !previousAttempts.isEmpty()) {
            // Return latest completed attempt
            ExamAttempt latest = previousAttempts.get(previousAttempts.size() - 1);
            populateJoinedFields(latest);
            return latest;
        }

        // Fetch challenges for this competition
        List<Challenge> challenges = challengeRepository.findByCompetitionId(competitionId);
        if (challenges.isEmpty()) {
            throw new IllegalStateException("No questions configured for this test yet. Please wait for an administrator to add questions.");
        }

        // 3. Create new attempt with authoritative server-side start and deadline
        int durationMins = comp.getDurationMinutes() != null && comp.getDurationMinutes() > 0 ? comp.getDurationMinutes() : 60;
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime deadline = now.plusMinutes(durationMins);

        int totalMarks = challenges.stream().mapToInt(c -> c.getPoints() > 0 ? c.getPoints() : 20).sum();
        if (totalMarks <= 0) {
            totalMarks = comp.getTotalMarks() != null && comp.getTotalMarks() > 0 ? comp.getTotalMarks() : 100;
        }

        ExamAttempt attempt = new ExamAttempt(studentId, competitionId, now, deadline, "IN_PROGRESS");
        attempt.setMaxScore(totalMarks);
        attempt.setAnswersJson("{}");
        attempt.setViolationLogsJson("[]");

        ExamAttempt saved = repository.save(attempt);
        populateJoinedFields(saved);
        return saved;
    }

    @Transactional
    public ExamAttempt saveAnswer(Integer attemptId, Integer challengeId, String answer, Boolean markedForReview) {
        ExamAttempt attempt = repository.findById(attemptId)
                .orElseThrow(() -> new IllegalArgumentException("Attempt not found with ID: " + attemptId));

        if (!"IN_PROGRESS".equals(attempt.getStatus())) {
            throw new IllegalStateException("Cannot update answers for an attempt that is " + attempt.getStatus());
        }

        if (LocalDateTime.now().isAfter(attempt.getDeadline())) {
            return submitAttempt(attemptId, null);
        }

        try {
            Map<String, Map<String, Object>> answersMap;
            if (attempt.getAnswersJson() == null || attempt.getAnswersJson().isBlank() || attempt.getAnswersJson().equals("{}")) {
                answersMap = new HashMap<>();
            } else {
                answersMap = objectMapper.readValue(attempt.getAnswersJson(), new TypeReference<>() {});
            }

            Map<String, Object> ansData = new HashMap<>();
            ansData.put("answer", answer != null ? answer : "");
            ansData.put("markedForReview", Boolean.TRUE.equals(markedForReview));
            ansData.put("savedAt", LocalDateTime.now().toString());

            answersMap.put(String.valueOf(challengeId), ansData);
            attempt.setAnswersJson(objectMapper.writeValueAsString(answersMap));

            // Also keep legacy submission table in sync
            List<Submission> existingSubs = submissionRepository.findByChallengeId(challengeId);
            Optional<Submission> studentSub = existingSubs.stream()
                    .filter(s -> s.getStudentId() != null && s.getStudentId().equals(attempt.getStudentId()))
                    .findFirst();

            Submission sub = studentSub.orElseGet(Submission::new);
            sub.setChallengeId(challengeId);
            sub.setStudentId(attempt.getStudentId());
            sub.setSubmittedAnswer(answer != null ? answer : "");
            sub.setSubmissionTime(LocalDateTime.now());
            sub.setEvaluationStatus("PENDING");
            submissionRepository.save(sub);

            ExamAttempt saved = repository.save(attempt);
            populateJoinedFields(saved);
            return saved;
        } catch (Exception e) {
            throw new RuntimeException("Failed to save answer: " + e.getMessage(), e);
        }
    }

    @Transactional
    public ExamAttempt recordViolation(Integer attemptId, String violationType, String details) {
        ExamAttempt attempt = repository.findById(attemptId)
                .orElseThrow(() -> new IllegalArgumentException("Attempt not found with ID: " + attemptId));

        if (!"IN_PROGRESS".equals(attempt.getStatus())) {
            return attempt;
        }

        attempt.setViolationsCount(attempt.getViolationsCount() + 1);

        try {
            List<Map<String, Object>> logs;
            if (attempt.getViolationLogsJson() == null || attempt.getViolationLogsJson().isBlank() || attempt.getViolationLogsJson().equals("[]")) {
                logs = new ArrayList<>();
            } else {
                logs = objectMapper.readValue(attempt.getViolationLogsJson(), new TypeReference<>() {});
            }

            Map<String, Object> logEntry = new HashMap<>();
            logEntry.put("type", violationType != null ? violationType : "SUSPICIOUS_ACTIVITY");
            logEntry.put("details", details != null ? details : "Window lost focus or full-screen exited");
            logEntry.put("timestamp", LocalDateTime.now().toString());
            logEntry.put("violationNumber", attempt.getViolationsCount());

            logs.add(logEntry);
            attempt.setViolationLogsJson(objectMapper.writeValueAsString(logs));
        } catch (Exception ignored) {
        }

        ExamAttempt saved = repository.save(attempt);
        populateJoinedFields(saved);
        return saved;
    }

    @Transactional
    public synchronized ExamAttempt submitAttempt(Integer attemptId, Map<String, Object> finalAnswers) {
        ExamAttempt attempt = repository.findById(attemptId)
                .orElseThrow(() -> new IllegalArgumentException("Attempt not found with ID: " + attemptId));

        // If already submitted or expired, return it idempotently (avoids race condition & double submit)
        if ("SUBMITTED".equals(attempt.getStatus()) || "EXPIRED".equals(attempt.getStatus())) {
            populateJoinedFields(attempt);
            return attempt;
        }

        LocalDateTime now = LocalDateTime.now();
        boolean isExpired = now.isAfter(attempt.getDeadline());

        try {
            Map<String, Map<String, Object>> answersMap;
            if (attempt.getAnswersJson() == null || attempt.getAnswersJson().isBlank() || attempt.getAnswersJson().equals("{}")) {
                answersMap = new HashMap<>();
            } else {
                answersMap = objectMapper.readValue(attempt.getAnswersJson(), new TypeReference<>() {});
            }

            // Merge final answers if provided
            if (finalAnswers != null) {
                for (Map.Entry<String, Object> entry : finalAnswers.entrySet()) {
                    String qId = entry.getKey();
                    Object val = entry.getValue();
                    Map<String, Object> qMap = answersMap.getOrDefault(qId, new HashMap<>());
                    if (val instanceof Map) {
                        @SuppressWarnings("unchecked")
                        Map<String, Object> m = (Map<String, Object>) val;
                        qMap.putAll(m);
                    } else if (val instanceof String) {
                        qMap.put("answer", val);
                    }
                    answersMap.put(qId, qMap);
                }
                attempt.setAnswersJson(objectMapper.writeValueAsString(answersMap));
            }

            // Fetch competition configuration for scoring and negative marking
            Competition comp = competitionRepository.findById(attempt.getCompetitionId()).orElse(null);
            double defaultNeg = (comp != null && comp.getNegativeMarking() != null) ? comp.getNegativeMarking() : 0.0;

            // Fetch all challenges for this competition
            List<Challenge> challenges = challengeRepository.findByCompetitionId(attempt.getCompetitionId());

            double totalScore = 0.0;
            int correctCount = 0;
            int incorrectCount = 0;
            int unansweredCount = 0;
            int maxScore = 0;

            for (Challenge ch : challenges) {
                int qPoints = ch.getPoints() > 0 ? ch.getPoints() : 20;
                maxScore += qPoints;

                Map<String, Object> studentAnsData = answersMap.get(String.valueOf(ch.getChallengeId()));
                String ans = studentAnsData != null && studentAnsData.get("answer") != null
                        ? String.valueOf(studentAnsData.get("answer")).trim() : "";

                if (ans.isEmpty()) {
                    unansweredCount++;
                } else {
                    List<ChallengeOption> options = ch.getChallengeId() != null
                            ? challengeOptionRepository.findByChallengeId(ch.getChallengeId())
                            : Collections.emptyList();
                    boolean isCorrect = isAnswerCorrect(ch, ans, options);

                    if (isCorrect) {
                        correctCount++;
                        totalScore += qPoints;
                    } else {
                        incorrectCount++;
                        double penalty = 0.0;
                        if (ch.getNegativeMarking() != null && ch.getNegativeMarking() > 0) {
                            penalty = ch.getNegativeMarking();
                        } else if (defaultNeg > 0) {
                            penalty = defaultNeg;
                        }
                        totalScore -= penalty;
                    }
                }
            }

            if (maxScore <= 0 && comp != null && comp.getTotalMarks() != null) {
                maxScore = comp.getTotalMarks();
            }

            long timeTaken = Duration.between(attempt.getStartTime(), now).getSeconds();
            if (comp != null && comp.getDurationMinutes() != null) {
                long maxSeconds = comp.getDurationMinutes() * 60L;
                if (timeTaken > maxSeconds) timeTaken = maxSeconds;
            }

            attempt.setStatus(isExpired && unansweredCount == challenges.size() ? "EXPIRED" : "SUBMITTED");
            attempt.setSubmittedTime(now);
            attempt.setScore(Math.max(0.0, Math.round(totalScore * 100.0) / 100.0));
            attempt.setMaxScore(maxScore);
            attempt.setCorrectCount(correctCount);
            attempt.setIncorrectCount(incorrectCount);
            attempt.setUnansweredCount(unansweredCount);
            attempt.setTimeTakenSeconds((int) Math.max(0, timeTaken));

            ExamAttempt saved = repository.save(attempt);
            populateJoinedFields(saved);
            return saved;
        } catch (Exception e) {
            throw new RuntimeException("Error calculating score for attempt: " + e.getMessage(), e);
        }
    }

    public Map<String, Object> getAttemptResultDetails(Integer attemptId) {
        ExamAttempt attempt = findById(attemptId)
                .orElseThrow(() -> new IllegalArgumentException("Attempt not found with ID: " + attemptId));

        Map<String, Object> result = new HashMap<>();
        result.put("attemptId", attempt.getAttemptId());
        result.put("studentId", attempt.getStudentId());
        result.put("studentName", attempt.getStudentName());
        result.put("studentEmail", attempt.getStudentEmail());
        result.put("competitionId", attempt.getCompetitionId());
        result.put("competitionName", attempt.getCompetitionName());
        result.put("status", attempt.getStatus());
        result.put("startTime", attempt.getStartTime());
        result.put("deadline", attempt.getDeadline());
        result.put("submittedTime", attempt.getSubmittedTime());
        result.put("score", attempt.getScore());
        result.put("maxScore", attempt.getMaxScore());
        result.put("correctCount", attempt.getCorrectCount());
        result.put("incorrectCount", attempt.getIncorrectCount());
        result.put("unansweredCount", attempt.getUnansweredCount());
        result.put("timeTakenSeconds", attempt.getTimeTakenSeconds());
        result.put("violationsCount", attempt.getViolationsCount());

        double percentage = attempt.getMaxScore() > 0 ? (attempt.getScore() / attempt.getMaxScore()) * 100.0 : 0.0;
        result.put("percentage", Math.round(percentage * 10.0) / 10.0);

        // Calculate student rank among completed attempts for this competition
        List<ExamAttempt> allInComp = repository.findByCompetitionId(attempt.getCompetitionId());
        List<ExamAttempt> completed = allInComp.stream()
                .filter(a -> "SUBMITTED".equals(a.getStatus()))
                .sorted((a, b) -> Double.compare(b.getScore(), a.getScore()))
                .toList();

        int rank = 1;
        for (int i = 0; i < completed.size(); i++) {
            if (completed.get(i).getAttemptId().equals(attempt.getAttemptId())) {
                rank = i + 1;
                break;
            }
        }
        result.put("rank", rank);
        result.put("totalCandidates", completed.size());

        // Parse student answers
        Map<String, Map<String, Object>> answersMap = new HashMap<>();
        try {
            if (attempt.getAnswersJson() != null && !attempt.getAnswersJson().isBlank()) {
                answersMap = objectMapper.readValue(attempt.getAnswersJson(), new TypeReference<>() {});
            }
        } catch (Exception ignored) {
        }

        // Questions breakdown
        List<Challenge> challenges = challengeRepository.findByCompetitionId(attempt.getCompetitionId());
        List<Map<String, Object>> reviewQuestions = new ArrayList<>();

        for (Challenge ch : challenges) {
            Map<String, Object> qRev = new HashMap<>();
            qRev.put("challengeId", ch.getChallengeId());
            qRev.put("title", ch.getChallengeTitle());
            qRev.put("description", ch.getQuestionDescription());
            qRev.put("questionType", ch.getQuestionType());
            qRev.put("points", ch.getPoints() > 0 ? ch.getPoints() : 20);
            qRev.put("correctAnswer", ch.getCorrectAnswer());
            List<ChallengeOption> options = ch.getChallengeId() != null
                    ? challengeOptionRepository.findByChallengeId(ch.getChallengeId())
                    : Collections.emptyList();
            ch.setOptions(options);
            qRev.put("options", options);

            Map<String, Object> ansData = answersMap.get(String.valueOf(ch.getChallengeId()));
            String submittedAns = ansData != null && ansData.get("answer") != null ? String.valueOf(ansData.get("answer")).trim() : "";
            qRev.put("submittedAnswer", submittedAns);

            boolean isUnanswered = submittedAns.isEmpty();
            boolean isCorrect = !isUnanswered && isAnswerCorrect(ch, submittedAns, options);

            qRev.put("isCorrect", isCorrect);
            qRev.put("isUnanswered", isUnanswered);
            qRev.put("status", isUnanswered ? "UNANSWERED" : (isCorrect ? "CORRECT" : "INCORRECT"));
            qRev.put("pointsAwarded", isCorrect ? (ch.getPoints() > 0 ? ch.getPoints() : 20) : 0);

            reviewQuestions.add(qRev);
        }

        result.put("questionsReview", reviewQuestions);
        return result;
    }

    private boolean isAnswerCorrect(Challenge ch, String ans, List<ChallengeOption> options) {
        if (ans == null || ans.trim().isEmpty()) {
            return false;
        }
        ans = ans.trim();
        String qType = ch.getQuestionType() != null ? ch.getQuestionType().toUpperCase() : "MCQ";

        if (qType.contains("MCQ") || qType.contains("MULTIPLE_CHOICE") || qType.contains("TRUE_FALSE")) {
            String correct = ch.getCorrectAnswer() != null ? ch.getCorrectAnswer().trim() : "";
            if (correct.isEmpty()) return false;

            // Direct comparison
            if (ans.equalsIgnoreCase(correct) ||
                ans.startsWith(correct + " ") ||
                ans.startsWith(correct + ":") ||
                ans.startsWith(correct + ".") ||
                ans.equalsIgnoreCase("Option " + correct)) {
                return true;
            }

            // Check against options
            if (options != null) {
                for (ChallengeOption opt : options) {
                    boolean ansMatchesOpt = ans.equalsIgnoreCase(opt.getOptionLabel()) ||
                                           ans.equalsIgnoreCase(opt.getOptionText()) ||
                                           ans.equalsIgnoreCase(opt.getOptionLabel() + ": " + opt.getOptionText());
                    boolean correctMatchesOpt = correct.equalsIgnoreCase(opt.getOptionLabel()) ||
                                               correct.equalsIgnoreCase(opt.getOptionText()) ||
                                               correct.equalsIgnoreCase(opt.getOptionLabel() + ": " + opt.getOptionText());
                    if (ansMatchesOpt && correctMatchesOpt) {
                        return true;
                    }
                }
            }
            return false;
        } else {
            // For coding or subjective: check if exact match or answer provided
            String correct = ch.getCorrectAnswer() != null ? ch.getCorrectAnswer().trim() : "";
            if (!correct.isEmpty() && ans.equalsIgnoreCase(correct)) {
                return true;
            }
            return ans.length() > 5;
        }
    }
}
