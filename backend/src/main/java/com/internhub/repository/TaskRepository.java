package com.internhub.repository;

import com.internhub.domain.TaskEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskRepository extends JpaRepository<TaskEntity, String> {
    List<TaskEntity> findByStudentId(String studentId);
    List<TaskEntity> findByInternshipIdIn(List<String> internshipIds);
}
