# ADR-0002: Convención de idiomas

- **Estado:** Aceptada
- **Fecha:** 2026-11-28

## Contexto

El proyecto mezcla código, documentación e interfaz para usuarios
hispanohablantes. Sin una regla, el idioma se mezclaría dentro de una
misma capa.

## Decisión

- Código, commits, issues y PRs: inglés.
- Interfaz y contenido del menú: español (inglés en la v2).
- Documentación en `docs/`: español. README principal en inglés, con
  versión en español en `README.es.md`.

## Consecuencias

El código es consistente con las librerías y legible para cualquier
desarrollador. La documentación interna se mantiene accesible mientras
se aprende.
