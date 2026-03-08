package com.internhub.repository;

import com.internhub.domain.EvaluationEntity;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EvaluationRepository extends JpaRepository<EvaluationEntity, String> {
    List<EvaluationEntity> findByStudentId(String studentId);
    Optional<EvaluationEntity> findByStudentIdAndInternshipId(String studentId, String internshipId);
}
