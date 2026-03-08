package com.internhub.repository;

import com.internhub.domain.ApplicationEntity;
import com.internhub.domain.enums.ApplicationStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApplicationRepository extends JpaRepository<ApplicationEntity, String> {
    List<ApplicationEntity> findByStudentId(String studentId);
    List<ApplicationEntity> findByInternshipId(String internshipId);
    List<ApplicationEntity> findByInternshipIdAndStatus(String internshipId, ApplicationStatus status);
    Optional<ApplicationEntity> findByInternshipIdAndStudentId(String internshipId, String studentId);
}
