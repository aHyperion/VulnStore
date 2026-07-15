package com.vulnstore.controller;

import com.vulnstore.dto.AuthResponse;
import com.vulnstore.dto.LoginRequest;
import com.vulnstore.dto.RegisterRequest;
import com.vulnstore.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        // VULN A07: sin límite de intentos, sin captcha, sin bloqueo de cuenta
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }
}
