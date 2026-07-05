package com.studyplanner.controller;

import com.studyplanner.model.Subject;
import com.studyplanner.model.User;
import com.studyplanner.repository.SubjectRepository;
import com.studyplanner.repository.UserRepository;
import com.studyplanner.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/user/subjects")
@CrossOrigin("*")
public class SubjectController {

    @Autowired
    private SubjectRepository subjectRepo;

    @Autowired
    private UserRepository userRepo;

    // POST /api/user/subjects/add
    @PostMapping({"/add","/"})
    public ResponseEntity<?> addSubject(
            @RequestBody Subject subject,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {

        User user = userRepo.findByUsername(userDetails.getUsername()).orElse(null);
        if (user == null) return ResponseEntity.badRequest().body("User not found");

        subject.setUser(user);
        subjectRepo.save(subject);
        return ResponseEntity.ok(subject);
    }

    // GET /api/user/subjects or /api/user/subjects/all
    @GetMapping({"/all",""})
    public List<Subject> getSubjects(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        User user = userRepo.findByUsername(userDetails.getUsername()).orElse(null);
        if (user == null) return List.of();
        return subjectRepo.findByUser(user);
    }

    // DELETE /api/user/subjects/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteSubject(@PathVariable Long id,
                                           @AuthenticationPrincipal UserDetailsImpl userDetails) {
        // optional: confirm ownership
        Subject s = subjectRepo.findById(id).orElse(null);
        if (s == null) return ResponseEntity.badRequest().body("Subject not found");
        // only owner can delete
        if (!s.getUser().getUsername().equals(userDetails.getUsername())) {
            return ResponseEntity.status(403).body("Not allowed");
        }
        subjectRepo.deleteById(id);
        return ResponseEntity.ok("Deleted");
    }
}
