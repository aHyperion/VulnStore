package com.vulnstore.controller;

import com.vulnstore.config.VulnConfig;
import com.vulnstore.config.VulnConfig.Vuln;
import com.vulnstore.model.User;
import com.vulnstore.repository.OrderRepository;
import com.vulnstore.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.math.BigInteger;
import java.security.MessageDigest;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Endpoints dedicados exclusivamente a las demostraciones de vulnerabilidad.
 * Cada endpoint comprueba el estado del VulnConfig para ejecutar la versión
 * vulnerable o la mitigada según el toggle activo.
 */
@RestController
@RequestMapping("/api/demo")
@RequiredArgsConstructor
public class DemoController {

    private final VulnConfig vulnConfig;
    private final JdbcTemplate jdbcTemplate;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    // ─────────────────────────────────────────────────────────────
    // A05 — SQL Injection
    // ─────────────────────────────────────────────────────────────

    @GetMapping("/sqli/search")
    public ResponseEntity<Map<String, Object>> sqliSearch(@RequestParam String q) {
        Map<String, Object> response = new LinkedHashMap<>();
        boolean secure = vulnConfig.isSecure(Vuln.SQLI);
        response.put("secure", secure);

        if (secure) {
            // MITIGADO: parámetros posicionales — el input nunca forma parte del SQL
            String sql = "SELECT * FROM products WHERE name ILIKE ? OR description ILIKE ?";
            String param = "%" + q + "%";
            response.put("sql", "SELECT * FROM products WHERE name ILIKE ? OR description ILIKE ?  -- (parámetros vinculados)");
            response.put("results", jdbcTemplate.queryForList(sql, param, param));
        } else {
            // VULNERABLE: concatenación directa del input
            String sql = "SELECT * FROM products WHERE name ILIKE '%" + q + "%' OR description ILIKE '%" + q + "%'";
            response.put("sql", sql);
            try {
                response.put("results", jdbcTemplate.queryForList(sql));
                response.put("error", null);
            } catch (Exception e) {
                response.put("results", List.of());
                response.put("error", e.getMessage()); // expone el error de BD (A10)
            }
        }
        return ResponseEntity.ok(response);
    }

    // ─────────────────────────────────────────────────────────────
    // A01 — IDOR (Insecure Direct Object Reference)
    // ─────────────────────────────────────────────────────────────

    @GetMapping("/idor/orders/{orderId}")
    public ResponseEntity<Map<String, Object>> idorOrder(
            @PathVariable Long orderId,
            Authentication auth) {

        Map<String, Object> response = new LinkedHashMap<>();
        boolean secure = vulnConfig.isSecure(Vuln.IDOR);
        response.put("secure", secure);
        response.put("requestedOrderId", orderId);
        response.put("authenticatedUser", auth != null ? auth.getName() : "anónimo");

        var order = orderRepository.findById(orderId);
        if (order.isEmpty()) {
            response.put("error", "Pedido no encontrado");
            return ResponseEntity.ok(response);
        }

        if (secure) {
            // MITIGADO: comprobamos que el pedido pertenece al usuario autenticado
            String orderOwner = order.get().getUser().getUsername();
            if (auth == null || !auth.getName().equals(orderOwner)) {
                response.put("error", "Acceso denegado: este pedido no te pertenece");
                response.put("accessGranted", false);
                return ResponseEntity.ok(response);
            }
        }
        // VULNERABLE: devuelve el pedido sin comprobar propiedad
        response.put("accessGranted", true);
        response.put("order", Map.of(
                "id", order.get().getId(),
                "owner", order.get().getUser().getUsername(),
                "total", order.get().getTotal(),
                "status", order.get().getStatus()
        ));
        return ResponseEntity.ok(response);
    }

    // ─────────────────────────────────────────────────────────────
    // A04 — Fallos criptográficos (MD5 vs bcrypt)
    // ─────────────────────────────────────────────────────────────

    @PostMapping("/crypto/hash")
    public ResponseEntity<Map<String, Object>> cryptoHash(@RequestBody Map<String, String> body) {
        String password = body.getOrDefault("password", "");
        boolean secure = vulnConfig.isSecure(Vuln.CRYPTO);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("secure", secure);
        response.put("password", password);

        if (secure) {
            BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);
            String hash = encoder.encode(password);
            response.put("algorithm", "bcrypt (cost=12)");
            response.put("hash", hash);
            response.put("crackable", false);
            response.put("note", "Cada llamada genera un hash diferente (salt aleatorio incluido)");
        } else {
            String hash = md5(password);
            response.put("algorithm", "MD5");
            response.put("hash", hash);
            response.put("crackable", true);
            response.put("note", "Sin salt. Crackeable con hashcat -m 0 en segundos con diccionario común.");
        }
        return ResponseEntity.ok(response);
    }

    // ─────────────────────────────────────────────────────────────
    // A05 — Command Injection
    // ─────────────────────────────────────────────────────────────

    @GetMapping("/cmdi/logs")
    public ResponseEntity<Map<String, Object>> cmdiLogs(
            @RequestParam(required = false, defaultValue = "") String filter) throws Exception {

        boolean secure = vulnConfig.isSecure(Vuln.CMDI);
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("secure", secure);
        response.put("filter", filter);

        String command;
        if (secure) {
            // MITIGADO: sólo se permiten caracteres alfanuméricos en el filtro
            if (!filter.matches("[a-zA-Z0-9 _.-]*")) {
                response.put("error", "Filtro inválido: sólo se permiten caracteres alfanuméricos");
                response.put("command", "(bloqueado)");
                return ResponseEntity.ok(response);
            }
            command = filter.isEmpty() ? "echo '[log simulado] INFO app started'" :
                                         "echo '[log simulado] filtro: " + filter + "'";
        } else {
            // VULNERABLE: el filtro se concatena directamente en el comando shell
            command = filter.isEmpty()
                ? "echo '[log simulado] INFO VulnStore started' && echo 'DEBUG: app ready'"
                : "grep " + filter + " /dev/null 2>&1 || echo '[no matches for: " + filter + "]'";
        }

        response.put("command", command);
        try {
            Process proc = Runtime.getRuntime().exec(new String[]{"sh", "-c", command});
            String out = new BufferedReader(new InputStreamReader(proc.getInputStream()))
                    .lines().collect(Collectors.joining("\n"));
            String err = new BufferedReader(new InputStreamReader(proc.getErrorStream()))
                    .lines().collect(Collectors.joining("\n"));
            response.put("stdout", out);
            response.put("stderr", err);
        } catch (Exception e) {
            response.put("error", e.getMessage());
        }
        return ResponseEntity.ok(response);
    }

    // ─────────────────────────────────────────────────────────────
    // A02 — Misconfig: endpoints actuator expuestos
    // ─────────────────────────────────────────────────────────────

    @GetMapping("/misconfig/actuator-status")
    public ResponseEntity<Map<String, Object>> misconfigActuator() {
        boolean secure = vulnConfig.isSecure(Vuln.MISCONFIG);
        List<String> endpoints;
        if (secure) {
            endpoints = List.of("/actuator/health");
        } else {
            endpoints = List.of(
                "/actuator/health", "/actuator/env", "/actuator/beans",
                "/actuator/mappings", "/actuator/metrics", "/actuator/loggers",
                "/actuator/heapdump", "/actuator/threaddump", "/actuator/info"
            );
        }
        return ResponseEntity.ok(Map.of(
                "secure", secure,
                "exposedEndpoints", endpoints,
                "note", secure
                    ? "Solo /health expuesto. Variables de entorno y configuración interna protegidas."
                    : "Todos los endpoints expuestos sin autenticación. /env revela secrets y credenciales."
        ));
    }

    // ─────────────────────────────────────────────────────────────
    // Utilidades
    // ─────────────────────────────────────────────────────────────

    private String md5(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("MD5");
            byte[] hash = md.digest(input.getBytes());
            BigInteger number = new BigInteger(1, hash);
            StringBuilder hex = new StringBuilder(number.toString(16));
            while (hex.length() < 32) hex.insert(0, '0');
            return hex.toString();
        } catch (Exception e) {
            return "error";
        }
    }
}
