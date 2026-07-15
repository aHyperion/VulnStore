package com.vulnstore.controller;

import com.vulnstore.config.VulnConfig;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/vuln-config")
@RequiredArgsConstructor
public class VulnConfigController {

    private final VulnConfig vulnConfig;

    /** Devuelve el estado actual de todas las vulnerabilidades */
    @GetMapping
    public ResponseEntity<Map<String, Object>> getConfig() {
        return ResponseEntity.ok(vulnConfig.getAll());
    }

    /** Alterna el modo seguro/vulnerable de una vulnerabilidad concreta */
    @PostMapping("/{vuln}/toggle")
    public ResponseEntity<Map<String, Object>> toggle(@PathVariable String vuln) {
        VulnConfig.Vuln v = VulnConfig.Vuln.valueOf(vuln.toUpperCase());
        boolean nowSecure = vulnConfig.toggle(v);
        return ResponseEntity.ok(Map.of(
                "vuln", vuln,
                "secure", nowSecure,
                "message", nowSecure ? "Modo seguro activado" : "Modo vulnerable activado"
        ));
    }
}
