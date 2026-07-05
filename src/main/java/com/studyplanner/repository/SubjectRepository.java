package com.studyplanner.repository;

import com.studyplanner.model.Subject;
import com.studyplanner.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface SubjectRepository extends JpaRepository<Subject, Long> {

    List<Subject> findByUser(User user);
    List<Subject> findByUserId(Long userId);

    @Transactional
    @Modifying
    void deleteByUserId(Long userId);

    // 📊 Count subjects created by certain user
    @Query("SELECT COUNT(s) FROM Subject s WHERE s.user.id = :userId")
    Long countByUserId(Long userId);

    // 📌 Get list of all subject names for reports
    @Query("SELECT DISTINCT s.name FROM Subject s")
    List<String> getAllSubjectNames();
}
