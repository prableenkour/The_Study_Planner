package com.studyplanner.controller;

import com.studyplanner.model.Role;
import com.studyplanner.model.User;
import com.studyplanner.payload.request.LoginRequest;
import com.studyplanner.payload.request.SignupRequest;
import com.studyplanner.payload.response.JwtResponse;
import com.studyplanner.repository.UserRepository;
import com.studyplanner.security.UserDetailsImpl;
import com.studyplanner.security.jwt.JwtUtils;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Set;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin("*")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder encoder;

    // ⭐ SIGNUP
    @PostMapping("/signup")
    public String registerUser(@RequestBody SignupRequest request) {

        if (userRepository.existsByUsername(request.getUsername())) {
            return "Error: Username already exists!";
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            return "Error: Email already exists!";
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());   // ⭐ ADD THIS
        user.setPassword(encoder.encode(request.getPassword()));
        user.setFullName(request.getFullName());

        if (request.getRole().equalsIgnoreCase("admin")) {
            user.setRoles(Set.of(Role.ROLE_ADMIN));
        } else {
            user.setRoles(Set.of(Role.ROLE_USER));
        }

        userRepository.save(user);
        return "User registered successfully!";
    }


    // ⭐ UPDATED LOGIN — blocks deleted users
    @PostMapping("/login")
    public JwtResponse authenticateUser(@RequestBody LoginRequest request) {

        // Check if user exists
        User userEntity = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("Invalid username or password"));

        // Block disabled/deleted users
        if (!userEntity.isEnabled()) {
            throw new RuntimeException("User is disabled");
        }

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getUsername(),
                        request.getPassword()
                )
        );

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        String token = jwtUtils.generateJwtToken(userDetails.getUsername());
        String role = userDetails.getAuthorities().iterator().next().getAuthority();

        return new JwtResponse(
                token,
                userEntity.getUsername(),   // username
                role,                       // role
                userEntity.getEmail(),      // email
                userEntity.getFullName(),   // fullName
                userEntity.getProfilePic()  // profilePic
        );

    }
}
