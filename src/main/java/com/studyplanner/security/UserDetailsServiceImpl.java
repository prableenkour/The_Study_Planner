package com.studyplanner.security;

import com.studyplanner.repository.UserRepository;
import com.studyplanner.model.User;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;

@Service
public class UserDetailsServiceImpl implements UserDetailsService {

    @Autowired
    UserRepository repo;

    @Override
    public UserDetails loadUserByUsername(String username)
            throws UsernameNotFoundException {

        User user = repo.findByUsername(username)
                .orElseThrow(() ->
                        new UsernameNotFoundException("User not found: " + username));

        return new UserDetailsImpl(user);
    }

    // ⭐ Used by AuthTokenFilter to block deleted users
    public boolean userExists(String username) {
        return repo.existsByUsername(username);
    }
}
