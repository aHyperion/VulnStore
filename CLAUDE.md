# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Purpose

VulnStore is a **deliberately vulnerable** e-commerce web application built for cybersecurity education (Master's thesis / TFM). It intentionally implements OWASP Top 10 vulnerabilities with toggleable modes so students can compare vulnerable vs. secure implementations side by side.

## CRITICAL: Never Fix Intentional Vulnerabilities

**Do not auto-fix security issues in this codebase unless explicitly asked.** Weak password hashing (MD5), SQL injection via string concatenation, exposed Actuator endpoints, wildcard CORS, and stack trace exposure are all intentional. Fixing them without instruction defeats the educational purpose.

## Stack

- **Backend**: Java 17, Spring Boot 3.2.5, Maven, JPA + JdbcTemplate, JWT (jjwt)
- **Frontend**: React 18, Vite 5, npm, Axios
- **Database**: PostgreSQL 15
- **Infrastructure**: Docker Compose (all services containerized)

## Running the App

```bash
docker-compose up          # Start everything (backend :8080, frontend :3000, db :5432)
docker-compose up --build  # Rebuild after code changes
docker-compose down -v     # Stop and remove volumes
```

Backend logs: `logs/vulnstore.log`

## Default Credentials

| User  | Password   | Role  |
|-------|------------|-------|
| admin | admin123   | ADMIN |
| alice | (see init.sql) | USER |
| bob   | 1          | USER  |

Passwords stored as MD5 hashes in the DB — intentional (A04 demo).

## Vulnerability Toggle Pattern

All demos follow this pattern:

1. **`VulnConfig.java`** — add a boolean toggle field with `@Value` binding and a getter
2. **`application.properties`** — add the default value: `vuln.<name>.enabled=true`
3. **Controller** — check `vulnConfig.is<Name>Enabled()` to branch between vulnerable and secure behavior
4. **Frontend `VulnToggle` component** — passes the config key to the toggle UI

See `backend/config/VulnConfig.java` and `backend/controller/DemoController.java` for existing examples.

## Mitigation Pattern

Mitigated versions of vulnerable code live in two places:
- `backend/src/main/java/com/vulnstore/mitigation/` — Java mitigations (not wired into the main app)
- `mitigation/` (root) — reference snippets and explanations

When writing a mitigation, match the file/class structure of the vulnerable version but use safe APIs (parameterized queries, bcrypt, input sanitization, etc.).

## Key Intentional Vulnerabilities

| OWASP | Location | Description |
|-------|----------|-------------|
| A01 (IDOR) | `DemoController.java:74-100` | Order access without ownership check |
| A02 (Misconfig) | `SecurityConfig.java:46-47`, `application.properties:18,26` | Open Actuator, wildcard CORS, stack traces |
| A03 (XSS) | `ProductService.java:61`, review rendering in frontend | Unsanitized HTML in reviews |
| A03 (SQLi) | `ProductService.java:42-46` | String-concatenated search query |
| A04 (Weak Crypto) | `docker/init.sql`, `User.java` | MD5 password hashing |
| A07 (Auth) | JWT config | Weak secret, long expiration |

## Build Commands (non-standard)

```bash
# Backend — skip tests in production builds
cd backend && mvn package -DskipTests

# Frontend
cd frontend && npm run dev    # dev server with HMR
cd frontend && npm run build  # production bundle
```

No test suite is currently configured. No linter or formatter is set up for backend Java code.
