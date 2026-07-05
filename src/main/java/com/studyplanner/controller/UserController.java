package com.studyplanner.controller;

import com.studyplanner.model.User;
import com.studyplanner.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/user")
@CrossOrigin("*")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/dashboard")
    public String userDashboard(Principal principal) {

        String email = principal.getName();  // logged-in user's email

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return "Welcome " + user.getUsername() + "! This is your dashboard.";
    }

    // ⭐ UPDATE PROFILE PICTURE
    @PutMapping("/updateProfilePic")
    public String updateProfilePic(@RequestBody Map<String, String> request, Principal principal) {

        String email = principal.getName();   // Extract logged-in user's email
        Optional<User> userOpt = userRepository.findByEmail(email);

        if (userOpt.isEmpty()) {
            return "User not found!";
        }

        User user = userOpt.get();
        user.setProfilePic(request.get("profilePic"));
        userRepository.save(user);

        return "Profile picture updated successfully!";
    }

    // ⭐ DELETE ACCOUNT
    @DeleteMapping("/delete")
    public String deleteUser(Principal principal) {

        String email = principal.getName();

        userRepository.deleteByEmail(email);

        return "Account deleted successfully!";
    }
}
