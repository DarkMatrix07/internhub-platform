# InternHub Backend

This directory contains the Spring Boot + MySQL backend for InternHub.

For full project setup, frontend instructions, demo accounts, and route details, see the root [README](../README.md).

## Backend Only Quick Start

```bash
cp .env.example .env
docker compose up -d
mvn spring-boot:run
```

## Local Services

- API: `http://localhost:8080/api/v1`
- Health: `http://localhost:8080/api/v1/health`
- Mailpit UI: `http://localhost:8025`

## Build Check

```bash
mvn -DskipTests compile
```
