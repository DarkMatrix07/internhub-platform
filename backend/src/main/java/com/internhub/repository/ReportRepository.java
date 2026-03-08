package com.internhub.repository;

import com.internhub.domain.ReportEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReportRepository extends JpaRepository<ReportEntity, String> {
    List<ReportEntity> findByStudentId(String studentId);
    List<ReportEntity> findByInternshipIdIn(List<String> internshipIds);
}
