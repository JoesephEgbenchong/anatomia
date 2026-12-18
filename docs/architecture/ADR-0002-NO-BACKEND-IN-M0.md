# ADR-0002: No backend in M0

- Status: accepted
- Date: 2026-11-21

The demonstrator has no persistence, collaboration or protected review workflow. Adding FastAPI and
PostgreSQL now would introduce deployment and schema cost without serving a concrete M0 use case.
Static manifests define the boundary so a service can replace them later without coupling Three.js to
the backend.

