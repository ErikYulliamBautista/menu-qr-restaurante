# ADR-0001: Hosting estático y datos simulados en la v1

- **Estado:** Aceptada
- **Fecha:** 2026-11-28

## Contexto

El proyecto se publicará en GitHub Pages, que solo sirve archivos
estáticos y no permite ejecutar código de servidor ni bases de datos.
La aplicación necesita menú, pedidos y un chatbot.

## Decisión

Para la v1:

- El menú se leerá de un archivo estático `menu.json`.
- Los pedidos se simularán y guardarán en `localStorage` del navegador.
- El chatbot funcionará con reglas y coincidencia de palabras clave en
  el propio navegador.

Para la v2 se evaluará Supabase o Firebase para tener pedidos en tiempo
real entre cliente y cocina.

## Alternativas consideradas

| Alternativa                           | Por qué se descartó                                 |
| ------------------------------------- | --------------------------------------------------- |
| Backend propio (Node + base de datos) | Requiere hosting de pago y complica la demo pública |
| Supabase/Firebase desde la v1         | Añade complejidad antes de validar la interfaz      |

## Consecuencias

**Positivas:** despliegue gratuito, demo funcional sin infraestructura,
desarrollo más rápido.

**Negativas:** los pedidos no llegan realmente a una cocina; solo existen
en el navegador del cliente. Esto se resuelve en la v2.
