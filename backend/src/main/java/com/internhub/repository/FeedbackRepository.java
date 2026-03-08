package com.internhub.repository;

import com.internhub.domain.FeedbackEntity;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FeedbackRepository extends JpaRepository<FeedbackEntity, String> {
    List<FeedbackEntity> findByStudentId(String studentId);
    Optional<FeedbackEntity> findByStudentIdAndInternshipId(String studentId, String internshipId);
}
