package com.studyplanner.controller;

import com.studyplanner.model.StudySession;
import com.studyplanner.model.Subject;
import com.studyplanner.model.User;
import com.studyplanner.payload.request.StudySessionRequest;
import com.studyplanner.repository.StudySessionRepository;
import com.studyplanner.repository.SubjectRepository;
import com.studyplanner.repository.UserRepository;
import com.studyplanner.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/user")
@CrossOrigin("*")
public class StudySessionController {

    @Autowired
    private StudySessionRepository sessionRepo;

    @Autowired
    private SubjectRepository subjectRepo;

    @Autowired
    private UserRepository userRepo;

    // POST /api/user/session/add  AND /api/user/sessions/add
    @PostMapping({"/session/add","/sessions/add"})
    public ResponseEntity<?> addSession(@RequestBody StudySessionRequest req,
                                        @AuthenticationPrincipal UserDetailsImpl userDetails) {

        User user = userRepo.findByUsername(userDetails.getUsername()).orElse(null);
        if (user == null) return ResponseEntity.badRequest().body("User not found");

        Long subjectId = req.getSubjectId();
        if (subjectId == null && req.getSubject() != null) subjectId = req.getSubject().getId();
        if (subjectId == null) return ResponseEntity.badRequest().body("subjectId required");

        Subject subject = subjectRepo.findById(subjectId).orElse(null);
        if (subject == null) return ResponseEntity.badRequest().body("Subject not found");

        // confirm ownership
        if (!subject.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).body("Cannot add session for this subject");
        }

        StudySession s = new StudySession();
        try {
            // 🔥 FIX: parse dd-MM-yyyy (your frontend format)
            DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd-MM-yyyy");
            s.setDate(LocalDate.parse(req.getDate(), fmt));
        } catch (Exception ex) {
            s.setDate(LocalDate.now());
        }

        s.setDuration(req.getDuration());
        s.setNotes(req.getNotes());
        s.setSubject(subject);
        s.setUser(user);

        sessionRepo.save(s);

        return ResponseEntity.ok(s);
    }

    // GET /api/user/session/today  AND /api/user/sessions/today
    @GetMapping({"/session/today","/sessions/today"})
    public List<Map<String,Object>> getToday(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        User user = userRepo.findByUsername(userDetails.getUsername()).orElse(null);
        if (user == null) return List.of();

        List<StudySession> sessions = sessionRepo.findByUserAndDate(user, LocalDate.now());
        return sessions.stream().map(this::toDto).collect(Collectors.toList());
    }

    // GET /api/user/session/all  AND /api/user/sessions/all
    @GetMapping({"/session/all","/sessions/all"})
    public List<Map<String,Object>> getAll(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        User user = userRepo.findByUsername(userDetails.getUsername()).orElse(null);
        if (user == null) return List.of();

        List<StudySession> sessions = sessionRepo.findByUser(user);
        return sessions.stream().map(this::toDto).collect(Collectors.toList());
    }

    // GET /api/user/progress
    @GetMapping("/progress")
    public List<Map<String,Object>> getProgress(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        User user = userRepo.findByUsername(userDetails.getUsername()).orElse(null);
        if (user == null) return List.of();

        List<StudySession> sessions = sessionRepo.findByUser(user);
        Map<String,Integer> agg = new HashMap<>();
        for (StudySession s : sessions) {
            String subj = s.getSubject() != null ? s.getSubject().getName() : "Unspecified";
            agg.put(subj, agg.getOrDefault(subj, 0) + (s.getDuration() == null ? 0 : s.getDuration()));
        }

        List<Map<String,Object>> result = new ArrayList<>();
        for (Map.Entry<String,Integer> e : agg.entrySet()) {
            Map<String,Object> m = new HashMap<>();
            m.put("subjectName", e.getKey());
            m.put("totalMinutes", e.getValue());
            result.add(m);
        }

        result.sort((a,b) -> ((Integer)b.get("totalMinutes")).compareTo((Integer)a.get("totalMinutes")));
        return result;
    }


    // =====================================================
    // 🔥 NEW: DELETE SESSION
    // =====================================================
    @DeleteMapping({"/session/delete/{id}", "/sessions/delete/{id}"})
    public ResponseEntity<?> deleteSession(@PathVariable Long id,
                                           @AuthenticationPrincipal UserDetailsImpl userDetails) {

        User user = userRepo.findByUsername(userDetails.getUsername()).orElse(null);
        if (user == null) return ResponseEntity.badRequest().body("User not found");

        Optional<StudySession> opt = sessionRepo.findById(id);
        if (opt.isEmpty()) return ResponseEntity.badRequest().body("Session not found");

        StudySession session = opt.get();

        if (!session.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).body("Unauthorized");
        }

        sessionRepo.delete(session);
        return ResponseEntity.ok("Deleted");
    }


    // =====================================================
    // 🔥 NEW: UPDATE (EDIT) SESSION
    // =====================================================
    @PutMapping({"/session/update/{id}", "/sessions/update/{id}"})
    public ResponseEntity<?> updateSession(@PathVariable Long id,
                                           @RequestBody StudySessionRequest req,
                                           @AuthenticationPrincipal UserDetailsImpl userDetails) {

        User user = userRepo.findByUsername(userDetails.getUsername()).orElse(null);
        if (user == null) return ResponseEntity.badRequest().body("User not found");

        StudySession session = sessionRepo.findById(id).orElse(null);
        if (session == null) return ResponseEntity.badRequest().body("Session not found");

        if (!session.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).body("Unauthorized");
        }

        // ===== SUBJECT =====
        Long subjectId = req.getSubjectId();
        if (subjectId == null && req.getSubject() != null)
            subjectId = req.getSubject().getId();

        if (subjectId != null) {
            Subject subject = subjectRepo.findById(subjectId).orElse(null);
            if (subject == null) return ResponseEntity.badRequest().body("Subject not found");
            if (!subject.getUser().getId().equals(user.getId()))
                return ResponseEntity.status(403).body("Cannot assign subject");

            session.setSubject(subject);
        }

        // ===== DATE =====
        if (req.getDate() != null) {
            try { session.setDate(LocalDate.parse(req.getDate())); }
            catch (Exception ignored) {}
        }

        // ===== DURATION =====
        if (req.getDuration() != null)
            session.setDuration(req.getDuration());

        // ===== NOTES =====
        if (req.getNotes() != null)
            session.setNotes(req.getNotes());

        sessionRepo.save(session);
        return ResponseEntity.ok(toDto(session));
    }


    // helper → convert StudySession to map for frontend
    private Map<String,Object> toDto(StudySession s) {
        Map<String,Object> m = new HashMap<>();
        m.put("id", s.getId());
        m.put("date", s.getDate() != null ? s.getDate().toString() : null);
        m.put("duration", s.getDuration());
        m.put("notes", s.getNotes());
        if (s.getSubject() != null) {
            m.put("subjectId", s.getSubject().getId());
            m.put("subjectName", s.getSubject().getName());
        }
        return m;
    }
}
