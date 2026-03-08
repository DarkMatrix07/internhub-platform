package com.internhub.repository;

import com.internhub.domain.InternshipEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InternshipRepository extends JpaRepository<InternshipEntity, String> {
    List<InternshipEntity> findByPostedByAdminId(String postedByAdminId);
}
