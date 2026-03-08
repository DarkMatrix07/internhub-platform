package com.internhub.service;

import com.internhub.common.ApiException;
import com.internhub.common.IdUtil;
import com.internhub.controller.dto.ApplicationStatusRequest;
import com.internhub.controller.dto.EvaluationUpsertRequest;
import com.internhub.controller.dto.FeedbackUpsertRequest;
import com.internhub.controller.dto.InternshipCreateRequest;
import com.internhub.controller.dto.PublicUserDto;
import com.internhub.controller.dto.ReportCreateRequest;
import com.internhub.controller.dto.TaskAssignRequest;
import com.internhub.domain.ApplicationEntity;
import com.internhub.domain.EvaluationEntity;
import com.internhub.domain.FeedbackEntity;
import com.internhub.domain.InternshipEntity;
import com.internhub.domain.ReportEntity;
import com.internhub.domain.TaskEntity;
import com.internhub.domain.enums.ApplicationStatus;
import com.internhub.domain.enums.CompletionStatus;
import com.internhub.domain.enums.TaskStatus;
import com.internhub.repository.ApplicationRepository;
import com.internhub.repository.EvaluationRepository;
import com.internhub.repository.FeedbackRepository;
import com.internhub.repository.InternshipRepository;
import com.internhub.repository.ReportRepository;
import com.internhub.repository.TaskRepository;
import com.internhub.repository.UserRepository;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DomainService {

    private final UserRepository userRepository;
    private final InternshipRepository internshipRepository;
    private final ApplicationRepository applicationRepository;
    private final TaskRepository taskRepository;
    private final ReportRepository reportRepository;
    private final FeedbackRepository feedbackRepository;
    private final EvaluationRepository evaluationRepository;

    public DomainService(
        UserRepository userRepository,
        InternshipRepository internshipRepository,
        ApplicationRepository applicationRepository,
        TaskRepository taskRepository,
        ReportRepository reportRepository,
        FeedbackRepository feedbackRepository,
        EvaluationRepository evaluationRepository
    ) {
        this.userRepository = userRepository;
        this.internshipRepository = internshipRepository;
        this.applicationRepository = applicationRepository;
        this.taskRepository = taskRepository;
        this.reportRepository = reportRepository;
        this.feedbackRepository = feedbackRepository;
        this.evaluationRepository = evaluationRepository;
    }

    public List<PublicUserDto> listUsers() {
        return userRepository.findAll().stream()
            .map(u -> new PublicUserDto(u.getId(), u.getName(), u.getEmail(), u.getRole().name()))
            .toList();
    }

    public List<InternshipEntity> listInternships() {
        return internshipRepository.findAll();
    }

    public List<InternshipEntity> listInternshipsByAdmin(String adminId) {
        return internshipRepository.findByPostedByAdminId(adminId);
    }

    @Transactional
    public InternshipEntity createInternship(String adminId, InternshipCreateRequest req) {
        InternshipEntity internship = InternshipEntity.builder()
            .id(IdUtil.newId())
            .title(req.title())
            .description(req.description())
            .skills(req.skills())
            .duration(req.duration())
            .stipend(req.stipend())
            .deadline(LocalDate.parse(req.deadline()))
            .postedByAdminId(adminId)
            .build();
        return internshipRepository.save(internship);
    }

    @Transactional
    public void deleteInternship(String adminId, String internshipId) {
        InternshipEntity internship = internshipRepository.findById(internshipId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Internship not found."));
        if (!internship.getPostedByAdminId().equals(adminId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You cannot delete this internship.");
        }
        internshipRepository.delete(internship);
    }

    public List<ApplicationEntity> listApplicationsByStudent(String studentId) {
        return applicationRepository.findByStudentId(studentId);
    }

    public List<ApplicationEntity> listApplicationsByInternship(String adminId, String internshipId) {
        InternshipEntity internship = internshipRepository.findById(internshipId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Internship not found."));
        if (!internship.getPostedByAdminId().equals(adminId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Unauthorized internship access.");
        }
        return applicationRepository.findByInternshipId(internshipId);
    }

    @Transactional
    public ApplicationEntity apply(String internshipId, String studentId) {
        internshipRepository.findById(internshipId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Internship not found."));

        boolean exists = applicationRepository.findByInternshipIdAndStudentId(internshipId, studentId).isPresent();
        if (exists) {
            throw new ApiException(HttpStatus.CONFLICT, "You already applied for this internship.");
        }

        ApplicationEntity app = ApplicationEntity.builder()
            .id(IdUtil.newId())
            .internshipId(internshipId)
            .studentId(studentId)
            .status(ApplicationStatus.pending)
            .build();
        return applicationRepository.save(app);
    }

    @Transactional
    public ApplicationEntity updateApplicationStatus(String adminId, String applicationId, ApplicationStatusRequest req) {
        ApplicationEntity app = applicationRepository.findById(applicationId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Application not found."));

        InternshipEntity internship = internshipRepository.findById(app.getInternshipId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Internship not found."));

        if (!internship.getPostedByAdminId().equals(adminId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Unauthorized application update.");
        }

        app.setStatus(ApplicationStatus.valueOf(req.status()));
        return applicationRepository.save(app);
    }

    public List<TaskEntity> listTasksForStudent(String studentId) {
        return taskRepository.findByStudentId(studentId);
    }

    public List<TaskEntity> listTasksForAdmin(String adminId) {
        List<String> internIds = internshipRepository.findByPostedByAdminId(adminId).stream().map(InternshipEntity::getId).toList();
        if (internIds.isEmpty()) return List.of();
        return taskRepository.findByInternshipIdIn(internIds);
    }

    @Transactional
    public List<TaskEntity> assignTask(String adminId, TaskAssignRequest req) {
        InternshipEntity internship = internshipRepository.findById(req.internshipId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Internship not found."));

        if (!internship.getPostedByAdminId().equals(adminId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Unauthorized task assignment.");
        }

        List<ApplicationEntity> approved = applicationRepository.findByInternshipIdAndStatus(req.internshipId(), ApplicationStatus.approved);
        if (approved.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "No approved students for this internship.");
        }

        List<TaskEntity> tasks = new ArrayList<>();
        for (ApplicationEntity app : approved) {
            tasks.add(TaskEntity.builder()
                .id(IdUtil.newId())
                .internshipId(req.internshipId())
                .studentId(app.getStudentId())
                .title(req.title())
                .description(req.description())
                .dueDate(LocalDate.parse(req.dueDate()))
                .status(TaskStatus.pending)
                .build());
        }

        return taskRepository.saveAll(tasks);
    }

    @Transactional
    public void deleteTask(String adminId, String taskId) {
        TaskEntity task = taskRepository.findById(taskId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Task not found."));

        InternshipEntity internship = internshipRepository.findById(task.getInternshipId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Internship not found."));

        if (!internship.getPostedByAdminId().equals(adminId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Unauthorized task delete.");
        }

        taskRepository.delete(task);
    }

    @Transactional
    public TaskEntity markTaskCompleted(String studentId, String taskId) {
        TaskEntity task = taskRepository.findById(taskId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Task not found."));

        if (!task.getStudentId().equals(studentId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Unauthorized task update.");
        }

        task.setStatus(TaskStatus.completed);
        return taskRepository.save(task);
    }

    public List<ReportEntity> listReportsForStudent(String studentId) {
        return reportRepository.findByStudentId(studentId);
    }

    public List<ReportEntity> listReportsForAdmin(String adminId) {
        List<String> internIds = internshipRepository.findByPostedByAdminId(adminId).stream().map(InternshipEntity::getId).toList();
        if (internIds.isEmpty()) return List.of();
        return reportRepository.findByInternshipIdIn(internIds);
    }

    @Transactional
    public ReportEntity createReport(String studentId, ReportCreateRequest req) {
        boolean approved = applicationRepository.findByInternshipIdAndStudentId(req.internshipId(), studentId)
            .map(a -> a.getStatus() == ApplicationStatus.approved)
            .orElse(false);

        if (!approved) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Report allowed only for approved internships.");
        }

        ReportEntity report = ReportEntity.builder()
            .id(IdUtil.newId())
            .internshipId(req.internshipId())
            .studentId(studentId)
            .week(req.week())
            .summary(req.summary())
            .challenges(req.challenges())
            .learning(req.learning())
            .build();

        return reportRepository.save(report);
    }

    public List<FeedbackEntity> listFeedbackForStudent(String studentId) {
        return feedbackRepository.findByStudentId(studentId);
    }

    public List<FeedbackEntity> listFeedbackForAdmin(String adminId) {
        List<String> internIds = internshipRepository.findByPostedByAdminId(adminId).stream().map(InternshipEntity::getId).toList();
        if (internIds.isEmpty()) return List.of();
        return feedbackRepository.findAll().stream()
            .filter(feedback -> internIds.contains(feedback.getInternshipId()))
            .toList();
    }

    @Transactional
    public FeedbackEntity upsertFeedback(String adminId, FeedbackUpsertRequest req) {
        InternshipEntity internship = internshipRepository.findById(req.internshipId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Internship not found."));
        if (!internship.getPostedByAdminId().equals(adminId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Unauthorized feedback action.");
        }

        FeedbackEntity entity = feedbackRepository.findByStudentIdAndInternshipId(req.studentId(), req.internshipId())
            .orElse(FeedbackEntity.builder()
                .id(IdUtil.newId())
                .studentId(req.studentId())
                .internshipId(req.internshipId())
                .build());

        entity.setRating(req.rating());
        entity.setComment(req.comment());
        return feedbackRepository.save(entity);
    }

    public List<EvaluationEntity> listEvaluationsForStudent(String studentId) {
        return evaluationRepository.findByStudentId(studentId);
    }

    public List<EvaluationEntity> listEvaluationsForAdmin(String adminId) {
        List<String> internIds = internshipRepository.findByPostedByAdminId(adminId).stream().map(InternshipEntity::getId).toList();
        if (internIds.isEmpty()) return List.of();
        return evaluationRepository.findAll().stream()
            .filter(evaluation -> internIds.contains(evaluation.getInternshipId()))
            .toList();
    }

    @Transactional
    public EvaluationEntity upsertEvaluation(String adminId, EvaluationUpsertRequest req) {
        InternshipEntity internship = internshipRepository.findById(req.internshipId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Internship not found."));
        if (!internship.getPostedByAdminId().equals(adminId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Unauthorized evaluation action.");
        }

        int score = Integer.parseInt(req.score());
        if (score < 0 || score > 100) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Score must be between 0 and 100.");
        }

        EvaluationEntity entity = evaluationRepository.findByStudentIdAndInternshipId(req.studentId(), req.internshipId())
            .orElse(EvaluationEntity.builder()
                .id(IdUtil.newId())
                .studentId(req.studentId())
                .internshipId(req.internshipId())
                .build());

        entity.setScore(req.score());
        entity.setRemarks(req.remarks());
        entity.setCompletionStatus(CompletionStatus.valueOf(req.completionStatus()));

        return evaluationRepository.save(entity);
    }
}
