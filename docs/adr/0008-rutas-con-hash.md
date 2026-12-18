# ADR-0008: Navegación con rutas de hash

- **Estado:** Aceptada
- **Fecha:** 2026-12-14

## Contexto

La app cambiaba de pantalla sin tocar el historial del navegador, por lo
que el botón Atrás del teléfono abandonaba la página. GitHub Pages solo
sirve archivos estáticos y no puede redirigir rutas como `/carrito` a la
aplicación, de modo que recargar en esa ruta daría un error 404.

## Decisión

- Cada pantalla tiene una ruta de hash (`#/carrito`, `#/plato/<id>`...).
- El parámetro `?mesa=` se mantiene en todas las navegaciones, porque el
  hash se añade después del query.
- Se usa la API de historial del navegador. Cada entrada guarda su
  profundidad y la de la última entrada del menú, para que "Volver al
  menú" retroceda el número exacto de pasos.
- Una ruta que apunta a un plato o pedido inexistente vuelve al menú y
  corrige la URL.
- Al enviar un pedido, la confirmación reemplaza al carrito en el
  historial.

## Alternativas consideradas

| Alternativa                 | Por qué se descartó                       |
| --------------------------- | ----------------------------------------- |
| Rutas sin hash (`/carrito`) | Dan 404 al recargar en GitHub Pages       |
| Una librería de rutas       | Añade una dependencia para seis pantallas |
| Dejar todo como estaba      | El botón Atrás saca al cliente de la app  |

## Consecuencias

**Positivas:** Atrás, Adelante y recargar funcionan, y cualquier pantalla
se puede abrir por su enlace.

**Negativas:** hay código de navegación propio que mantener. Si el
proyecto crece, conviene adoptar una librería de rutas.
