package com.internhub.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.internhub.common.IdUtil;
import com.internhub.common.ApiException;
import com.internhub.controller.dto.DatasetDto;
import com.internhub.domain.ApplicationEntity;
import com.internhub.domain.EvaluationEntity;
import com.internhub.domain.FeedbackEntity;
import com.internhub.domain.InternshipEntity;
import com.internhub.domain.ReportEntity;
import com.internhub.domain.TaskEntity;
import com.internhub.domain.UserEntity;
import com.internhub.domain.enums.ApplicationStatus;
import com.internhub.domain.enums.CompletionStatus;
import com.internhub.domain.enums.Role;
import com.internhub.domain.enums.TaskStatus;
import com.internhub.repository.ApplicationRepository;
import com.internhub.repository.EvaluationRepository;
import com.internhub.repository.FeedbackRepository;
import com.internhub.repository.InternshipRepository;
import com.internhub.repository.ReportRepository;
import com.internhub.repository.TaskRepository;
import com.internhub.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DataToolsService {

    private final UserRepository userRepository;
    private final InternshipRepository internshipRepository;
    private final ApplicationRepository applicationRepository;
    private final TaskRepository taskRepository;
    private final ReportRepository reportRepository;
    private final FeedbackRepository feedbackRepository;
    private final EvaluationRepository evaluationRepository;
    private final PasswordEncoder passwordEncoder;
    private final ObjectMapper objectMapper;

    public DataToolsService(
        UserRepository userRepository,
        InternshipRepository internshipRepository,
        ApplicationRepository applicationRepository,
        TaskRepository taskRepository,
        ReportRepository reportRepository,
        FeedbackRepository feedbackRepository,
        EvaluationRepository evaluationRepository,
        PasswordEncoder passwordEncoder,
        ObjectMapper objectMapper
    ) {
        this.userRepository = userRepository;
        this.internshipRepository = internshipRepository;
        this.applicationRepository = applicationRepository;
        this.taskRepository = taskRepository;
        this.reportRepository = reportRepository;
        this.feedbackRepository = feedbackRepository;
        this.evaluationRepository = evaluationRepository;
        this.passwordEncoder = passwordEncoder;
        this.objectMapper = objectMapper;
    }

    @PostConstruct
    @Transactional
    public void seedIfEmpty() {
        if (userRepository.count() > 0) return;

        UserEntity admin = UserEntity.builder()
            .id("demo-admin")
            .name("Demo Admin")
            .email("demo.admin@internhub.com")
            .passwordHash(passwordEncoder.encode("demo123"))
            .role(Role.admin)
            .isVerified(true)
            .build();

        UserEntity student = UserEntity.builder()
            .id("demo-student")
            .name("Demo Student")
            .email("demo.student@internhub.com")
            .passwordHash(passwordEncoder.encode("demo123"))
            .role(Role.student)
            .isVerified(true)
            .build();

        userRepository.saveAll(List.of(admin, student));

        InternshipEntity internship = InternshipEntity.builder()
            .id("internship-1")
            .title("Frontend Intern")
            .description("Build responsive React UI components and screens.")
            .skills("React, TypeScript, Tailwind")
            .duration("3 months")
            .stipend("$500/month")
            .deadline(LocalDate.now().plusDays(14))
            .postedByAdminId(admin.getId())
            .build();
        internshipRepository.save(internship);

        ApplicationEntity application = ApplicationEntity.builder()
            .id("application-1")
            .internshipId(internship.getId())
            .studentId(student.getId())
            .status(ApplicationStatus.approved)
            .build();
        applicationRepository.save(application);

        TaskEntity task = TaskEntity.builder()
            .id("task-1")
            .internshipId(internship.getId())
            .studentId(student.getId())
            .title("Set up project structure")
            .description("Initialize feature folders and shared components.")
            .dueDate(LocalDate.now().plusDays(5))
            .status(TaskStatus.pending)
            .build();
        taskRepository.save(task);
    }

    public DatasetDto exportAll() {
        List<Map<String, Object>> users = userRepository.findAll().stream().map(u -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", u.getId());
            m.put("name", u.getName());
            m.put("email", u.getEmail());
            m.put("password", "***");
            m.put("role", u.getRole().name());
            return m;
        }).toList();

        List<Map<String, Object>> internships = internshipRepository.findAll().stream().map(i -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", i.getId());
            m.put("title", i.getTitle());
            m.put("description", i.getDescription());
            m.put("skills", i.getSkills());
            m.put("duration", i.getDuration());
            m.put("stipend", i.getStipend());
            m.put("deadline", i.getDeadline().toString());
            m.put("postedByAdminId", i.getPostedByAdminId());
            m.put("applicants", applicationRepository.findByInternshipId(i.getId()).stream().map(ApplicationEntity::getStudentId).toList());
            return m;
        }).toList();

        List<Map<String, Object>> applications = applicationRepository.findAll().stream().map(a -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", a.getId());
            m.put("internshipId", a.getInternshipId());
            m.put("studentId", a.getStudentId());
            m.put("status", a.getStatus().name());
            return m;
        }).toList();

        List<Map<String, Object>> tasks = taskRepository.findAll().stream().map(t -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", t.getId());
            m.put("internshipId", t.getInternshipId());
            m.put("studentId", t.getStudentId());
            m.put("title", t.getTitle());
            m.put("description", t.getDescription());
            m.put("dueDate", t.getDueDate().toString());
            m.put("status", t.getStatus().name());
            return m;
        }).toList();

        List<Map<String, Object>> reports = reportRepository.findAll().stream().map(r -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", r.getId());
            m.put("internshipId", r.getInternshipId());
            m.put("studentId", r.getStudentId());
            m.put("week", r.getWeek());
            m.put("summary", r.getSummary());
            m.put("challenges", r.getChallenges());
            m.put("learning", r.getLearning());
            return m;
        }).toList();

        List<Map<String, Object>> feedbacks = feedbackRepository.findAll().stream().map(f -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", f.getId());
            m.put("internshipId", f.getInternshipId());
            m.put("studentId", f.getStudentId());
            m.put("rating", f.getRating());
            m.put("comment", f.getComment());
            return m;
        }).toList();

        List<Map<String, Object>> evaluations = evaluationRepository.findAll().stream().map(e -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", e.getId());
            m.put("internshipId", e.getInternshipId());
            m.put("studentId", e.getStudentId());
            m.put("score", e.getScore());
            m.put("remarks", e.getRemarks());
            m.put("completionStatus", e.getCompletionStatus().name());
            return m;
        }).toList();

        return new DatasetDto(users, internships, applications, tasks, reports, feedbacks, evaluations);
    }

    @Transactional
    public void importAll(Map<String, Object> payload) {
        requireArray(payload, "users");
        requireArray(payload, "internships");
        requireArray(payload, "applications");
        requireArray(payload, "tasks");
        requireArray(payload, "reports");
        requireArray(payload, "feedbacks");
        requireArray(payload, "evaluations");

        List<Map<String, Object>> users = objectMapper.convertValue(payload.get("users"), new TypeReference<>() {});
        List<Map<String, Object>> internships = objectMapper.convertValue(payload.get("internships"), new TypeReference<>() {});
        List<Map<String, Object>> applications = objectMapper.convertValue(payload.get("applications"), new TypeReference<>() {});
        List<Map<String, Object>> tasks = objectMapper.convertValue(payload.get("tasks"), new TypeReference<>() {});
        List<Map<String, Object>> reports = objectMapper.convertValue(payload.get("reports"), new TypeReference<>() {});
        List<Map<String, Object>> feedbacks = objectMapper.convertValue(payload.get("feedbacks"), new TypeReference<>() {});
        List<Map<String, Object>> evaluations = objectMapper.convertValue(payload.get("evaluations"), new TypeReference<>() {});

        evaluationRepository.deleteAll();
        feedbackRepository.deleteAll();
        reportRepository.deleteAll();
        taskRepository.deleteAll();
        applicationRepository.deleteAll();
        internshipRepository.deleteAll();
        userRepository.deleteAll();

        List<UserEntity> userEntities = new ArrayList<>();
        for (Map<String, Object> row : users) {
            String password = String.valueOf(row.getOrDefault("password", "demo123"));
            if ("***".equals(password)) {
                password = "demo123";
            }

            userEntities.add(UserEntity.builder()
                .id(String.valueOf(row.get("id")))
                .name(String.valueOf(row.get("name")))
                .email(String.valueOf(row.get("email")))
                .passwordHash(passwordEncoder.encode(password))
                .role(Role.valueOf(String.valueOf(row.get("role"))))
                .isVerified(true)
                .build());
        }
        userRepository.saveAll(userEntities);

        List<InternshipEntity> internshipEntities = new ArrayList<>();
        for (Map<String, Object> row : internships) {
            internshipEntities.add(InternshipEntity.builder()
                .id(String.valueOf(row.get("id")))
                .title(String.valueOf(row.get("title")))
                .description(String.valueOf(row.get("description")))
                .skills(String.valueOf(row.get("skills")))
                .duration(String.valueOf(row.get("duration")))
                .stipend(String.valueOf(row.get("stipend")))
                .deadline(LocalDate.parse(String.valueOf(row.get("deadline"))))
                .postedByAdminId(String.valueOf(row.get("postedByAdminId")))
                .build());
        }
        internshipRepository.saveAll(internshipEntities);

        List<ApplicationEntity> appEntities = new ArrayList<>();
        for (Map<String, Object> row : applications) {
            appEntities.add(ApplicationEntity.builder()
                .id(String.valueOf(row.get("id")))
                .internshipId(String.valueOf(row.get("internshipId")))
                .studentId(String.valueOf(row.get("studentId")))
                .status(ApplicationStatus.valueOf(String.valueOf(row.get("status"))))
                .build());
        }
        applicationRepository.saveAll(appEntities);

        List<TaskEntity> taskEntities = new ArrayList<>();
        for (Map<String, Object> row : tasks) {
            taskEntities.add(TaskEntity.builder()
                .id(String.valueOf(row.get("id")))
                .internshipId(String.valueOf(row.get("internshipId")))
                .studentId(String.valueOf(row.get("studentId")))
                .title(String.valueOf(row.get("title")))
                .description(String.valueOf(row.get("description")))
                .dueDate(LocalDate.parse(String.valueOf(row.get("dueDate"))))
                .status(TaskStatus.valueOf(String.valueOf(row.get("status"))))
                .build());
        }
        taskRepository.saveAll(taskEntities);

        List<ReportEntity> reportEntities = new ArrayList<>();
        for (Map<String, Object> row : reports) {
            reportEntities.add(ReportEntity.builder()
                .id(String.valueOf(row.get("id")))
                .internshipId(String.valueOf(row.get("internshipId")))
                .studentId(String.valueOf(row.get("studentId")))
                .week(String.valueOf(row.get("week")))
                .summary(String.valueOf(row.get("summary")))
                .challenges(String.valueOf(row.get("challenges")))
                .learning(String.valueOf(row.get("learning")))
                .build());
        }
        reportRepository.saveAll(reportEntities);

        List<FeedbackEntity> feedbackEntities = new ArrayList<>();
        for (Map<String, Object> row : feedbacks) {
            feedbackEntities.add(FeedbackEntity.builder()
                .id(String.valueOf(row.get("id")))
                .internshipId(String.valueOf(row.get("internshipId")))
                .studentId(String.valueOf(row.get("studentId")))
                .rating(String.valueOf(row.get("rating")))
                .comment(String.valueOf(row.get("comment")))
                .build());
        }
        feedbackRepository.saveAll(feedbackEntities);

        List<EvaluationEntity> evaluationEntities = new ArrayList<>();
        for (Map<String, Object> row : evaluations) {
            evaluationEntities.add(EvaluationEntity.builder()
                .id(String.valueOf(row.get("id")))
                .internshipId(String.valueOf(row.get("internshipId")))
                .studentId(String.valueOf(row.get("studentId")))
                .score(String.valueOf(row.get("score")))
                .remarks(String.valueOf(row.get("remarks")))
                .completionStatus(CompletionStatus.valueOf(String.valueOf(row.get("completionStatus"))))
                .build());
        }
        evaluationRepository.saveAll(evaluationEntities);
    }

    @Transactional
    public void resetAndSeed() {
        evaluationRepository.deleteAll();
        feedbackRepository.deleteAll();
        reportRepository.deleteAll();
        taskRepository.deleteAll();
        applicationRepository.deleteAll();
        internshipRepository.deleteAll();
        userRepository.deleteAll();
        seedIfEmpty();
    }

    private void requireArray(Map<String, Object> payload, String key) {
        Object value = payload.get(key);
        if (!(value instanceof List<?>)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Import failed: " + key + " must be an array.");
        }
    }
}
