package com.vulnstore.config;

import org.springframework.stereotype.Component;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Componente que gestiona el estado seguro/vulnerable de cada fallo implementado.
 * Se usa en los endpoints de demo para decidir qué versión del código ejecutar.
 *
 * Por defecto todas las vulnerabilidades están ACTIVAS (secure = false).
 * El toggle se realiza en caliente sin reiniciar la aplicación.
 */
@Component
public class VulnConfig {

    public enum Vuln {
        SQLI("Inyección SQL", "A05"),
        XSS("XSS Almacenado", "A05"),
        IDOR("Control de Acceso (IDOR)", "A01"),
        CRYPTO("Fallos Criptográficos (MD5)", "A04"),
        CMDI("Inyección de Comandos", "A05"),
        MISCONFIG("Configuración Incorrecta", "A02");

        public final String label;
        public final String owasp;

        Vuln(String label, String owasp) {
            this.label = label;
            this.owasp = owasp;
        }
    }

    private final Map<Vuln, Boolean> secureMode = new ConcurrentHashMap<>();

    public boolean isSecure(Vuln vuln) {
        return secureMode.getOrDefault(vuln, false);
    }

    public boolean toggle(Vuln vuln) {
        boolean newState = !isSecure(vuln);
        secureMode.put(vuln, newState);
        return newState;
    }

    public Map<String, Object> getAll() {
        Map<String, Object> result = new LinkedHashMap<>();
        for (Vuln v : Vuln.values()) {
            result.put(v.name(), Map.of(
                    "label", v.label,
                    "owasp", v.owasp,
                    "secure", isSecure(v)
            ));
        }
        return result;
    }
}
