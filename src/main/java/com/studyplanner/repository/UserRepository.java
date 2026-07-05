package com.studyplanner.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import com.studyplanner.model.User;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsername(String username);
    Optional<User> findByEmail(String email);
    
    Boolean existsByUsername(String username);
    Boolean existsByEmail(String email);
    
    void deleteByEmail(String email);

    // 🔍 Search users by username or full name
    @Query("SELECT u FROM User u WHERE LOWER(u.username) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :q, '%'))")
    List<User> search(String q);

    
}
