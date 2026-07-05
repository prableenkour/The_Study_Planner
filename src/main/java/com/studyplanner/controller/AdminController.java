package com.studyplanner.controller;

import com.studyplanner.model.Role;
import com.studyplanner.model.Subject;
import com.studyplanner.model.StudySession;
import com.studyplanner.model.User;
import com.studyplanner.repository.SubjectRepository;
import com.studyplanner.repository.StudySessionRepository;
import com.studyplanner.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin("*")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @Autowired
    private StudySessionRepository sessionRepository;

    /* ---------------------------------------------------------
       USERS (ONLY NORMAL USERS SHOWN)
    --------------------------------------------------------- */

    @GetMapping("/users")
    public List<User> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .filter(u -> u.getRoles().contains(Role.ROLE_USER))
                .collect(Collectors.toList());
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<?> getUserDetails(@PathVariable Long id) {
        Optional<User> user = userRepository.findById(id);
        if (user.isEmpty()) return ResponseEntity.badRequest().body("User not found");

        Map<String, Object> details = new HashMap<>();
        details.put("user", user.get());
        details.put("subjects", subjectRepository.findByUserId(id));
        details.put("sessions", sessionRepository.findByUserId(id));

        return ResponseEntity.ok(details);
    }

    @GetMapping("/users/search")
    public List<User> searchUsers(@RequestParam String q) {
        String query = q.toLowerCase();
        return userRepository.findAll().stream()
                .filter(u -> u.getRoles().contains(Role.ROLE_USER))
                .filter(u ->
                        (u.getFullName() != null && u.getFullName().toLowerCase().contains(query)) ||
                                u.getUsername().toLowerCase().contains(query)
                )
                .collect(Collectors.toList());
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {

        if (!userRepository.existsById(id)) {
            return ResponseEntity.badRequest().body("User not found");
        }

        sessionRepository.deleteByUserId(id);
        subjectRepository.deleteByUserId(id);
        userRepository.deleteById(id);

        return ResponseEntity.ok("User deleted successfully");
    }

    @PutMapping("/users/toggle/{id}")
    public ResponseEntity<?> toggleUser(@PathVariable Long id) {

        User user = userRepository.findById(id).orElse(null);
        if (user == null) return ResponseEntity.badRequest().body("User not found");

        user.setEnabled(!user.isEnabled());
        userRepository.save(user);

        return ResponseEntity.ok("User status updated");
    }

    /* ---------------------------------------------------------
       SUBJECTS & SESSIONS (USER-SPECIFIC)
    --------------------------------------------------------- */

    @GetMapping("/subjects/{userId}")
    public List<Subject> getUserSubjects(@PathVariable Long userId) {
        return subjectRepository.findByUserId(userId);
    }

    @GetMapping("/sessions/{userId}")
    public List<StudySession> getUserSessions(@PathVariable Long userId) {
        return sessionRepository.findByUserId(userId);
    }

    /* ---------------------------------------------------------
       DASHBOARD STATS — ONLY USER DATA
    --------------------------------------------------------- */
    @GetMapping("/stats")
    public Map<String,Object> getStats() {

        List<User> users = userRepository.findAll().stream()
                .filter(u -> u.getRoles().contains(Role.ROLE_USER))
                .toList();

        long subjects = 0;
        long sessions = 0;
        long todaySessions = 0;

        for (User u : users) {
            subjects += subjectRepository.findByUserId(u.getId()).size();

            List<StudySession> s = sessionRepository.findByUserId(u.getId());
            sessions += s.size();
            todaySessions += s.stream()
                    .filter(ss -> LocalDate.now().equals(ss.getDate()))
                    .count();
        }

        Map<String,Object> m = new HashMap<>();
        m.put("totalUsers", users.size());
        m.put("totalSubjects", subjects);
        m.put("totalSessions", sessions);
        m.put("todaySessions", todaySessions);

        return m;
    }

    /* ---------------------------------------------------------
       REPORT #1 — MOST ACTIVE USERS (ONLY NORMAL USERS)
    --------------------------------------------------------- */
    @GetMapping("/reports/active-users")
    public List<Map<String,Object>> getMostActiveUsers() {

        List<User> users = userRepository.findAll().stream()
                .filter(u -> u.getRoles().contains(Role.ROLE_USER))
                .toList();

        List<Map<String,Object>> report = new ArrayList<>();

        for (User u : users) {
            int totalMinutes = sessionRepository.findByUserId(u.getId())
                    .stream()
                    .mapToInt(s -> s.getDuration() == null ? 0 : s.getDuration())
                    .sum();

            Map<String,Object> row = new HashMap<>();
            row.put("user", u.getFullName());
            row.put("username", u.getUsername());
            row.put("totalMinutes", totalMinutes);

            report.add(row);
        }

        report.sort((a,b) -> ((Integer)b.get("totalMinutes")) - ((Integer)a.get("totalMinutes")));

        return report;
    }

    /* ---------------------------------------------------------
       REPORT #2 — MOST STUDIED SUBJECTS
    --------------------------------------------------------- */
    @GetMapping("/reports/subjects")
    public List<Map<String,Object>> mostStudiedSubjects() {

        List<User> users = userRepository.findAll().stream()
                .filter(u -> u.getRoles().contains(Role.ROLE_USER))
                .toList();

        Map<String,Integer> agg = new HashMap<>();

        for (User u : users) {
            for (StudySession s : sessionRepository.findByUserId(u.getId())) {
                if (s.getSubject() == null) continue;

                agg.put(
                        s.getSubject().getName(),
                        agg.getOrDefault(s.getSubject().getName(), 0) +
                                (s.getDuration() == null ? 0 : s.getDuration())
                );
            }
        }

        List<Map<String,Object>> result = new ArrayList<>();
        for (Map.Entry<String,Integer> e : agg.entrySet()) {
            Map<String, Object> map = new HashMap<>();
            map.put("subject", e.getKey());
            map.put("totalMinutes", e.getValue());
            result.add(map);
        }

        result.sort((a,b) -> ((Integer)b.get("totalMinutes")) - ((Integer)a.get("totalMinutes")));

        return result;
    }

    /* ---------------------------------------------------------
       REPORT #3 — DAILY ACTIVITY
    --------------------------------------------------------- */
    @GetMapping("/reports/daily")
    public List<Map<String,Object>> getDailyActivity() {

        List<User> users = userRepository.findAll().stream()
                .filter(u -> u.getRoles().contains(Role.ROLE_USER))
                .toList();

        Map<LocalDate,Integer> agg = new HashMap<>();

        for (User u : users) {
            for (StudySession s : sessionRepository.findByUserId(u.getId())) {
                agg.put(s.getDate(), agg.getOrDefault(s.getDate(), 0) + 1);
            }
        }

        return agg.entrySet().stream()
                .map(e -> {
                    Map<String,Object> map = new HashMap<>();
                    map.put("date", e.getKey());
                    map.put("count", e.getValue());
                    return map;
                })
                .sorted(Comparator.comparing(e -> (LocalDate)e.get("date")))
                .collect(Collectors.toList());
    }

    /* ---------------------------------------------------------
       REPORT #4 — DISABLED USERS
    --------------------------------------------------------- */
    @GetMapping("/reports/disabled-users")
    public List<User> getDisabledUsers() {
        return userRepository.findAll().stream()
                .filter(u -> u.getRoles().contains(Role.ROLE_USER))
                .filter(u -> !u.isEnabled())
                .collect(Collectors.toList());
    }

    /* ---------------------------------------------------------
       EXPORT DATA
    --------------------------------------------------------- */
    @GetMapping("/export/all")
    public Map<String,Object> exportAll() {

        List<User> users = userRepository.findAll().stream()
                .filter(u -> u.getRoles().contains(Role.ROLE_USER))
                .toList();

        List<Subject> subjects = new ArrayList<>();
        List<StudySession> sessions = new ArrayList<>();

        for (User u : users) {
            subjects.addAll(subjectRepository.findByUserId(u.getId()));
            sessions.addAll(sessionRepository.findByUserId(u.getId()));
        }

        Map<String,Object> m = new HashMap<>();
        m.put("users", users);
        m.put("subjects", subjects);
        m.put("sessions", sessions);

        return m;
    }
}
