package com.studyplanner.repository;

import com.studyplanner.model.StudySession;
import com.studyplanner.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

public interface StudySessionRepository extends JpaRepository<StudySession, Long> {

    List<StudySession> findByUser(User user);
    List<StudySession> findByUserAndDate(User user, LocalDate date);
    List<StudySession> findByUserId(Long userId);

    @Transactional
    @Modifying
    void deleteByUserId(Long userId);

    // ⭐ Daily count for dashboard card
    @Query("SELECT COUNT(s) FROM StudySession s WHERE s.date = :date")
    Long countByDate(LocalDate date);

    // ⭐ Total minutes studied by user
    @Query("SELECT SUM(s.duration) FROM StudySession s WHERE s.user.id = :userId")
    Integer getTotalMinutesByUserId(Long userId);

    // ⭐ Total minutes for subject (for reports)
    @Query("SELECT SUM(s.duration) FROM StudySession s WHERE s.subject.name = :subjectName")
    Integer getMinutesBySubjectName(String subjectName);

    // ⭐ Get sessions of last 7 days (for weekly report)
    @Query("SELECT s FROM StudySession s WHERE s.date >= :startDate")
    List<StudySession> getLast7Days(LocalDate startDate);

    // ⭐ Count sessions per day
    @Query("SELECT s.date, COUNT(s) FROM StudySession s GROUP BY s.date ORDER BY s.date ASC")
    List<Object[]> getDailyCounts();
}
