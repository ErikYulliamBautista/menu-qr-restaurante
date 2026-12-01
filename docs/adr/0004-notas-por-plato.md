# ADR-0004: Notas por plato en lugar de una nota general

- **Estado:** Aceptada
- **Fecha:** 2026-12-01

## Contexto

El diseño original tenía un solo campo de notas para todo el pedido. Una
nota como "sin cebolla" no indica a qué plato se refiere, y cocina
necesita instrucciones claras por preparación.

## Decisión

Cada línea del carrito tiene su **propia nota opcional**. Se elimina el
campo de notas general del pedido.

## Alternativas consideradas

| Alternativa                          | Por qué se descartó                                                          |
| ------------------------------------ | ---------------------------------------------------------------------------- |
| Una nota general para todo el pedido | Ambigua cuando hay varios platos                                             |
| Nota general y notas por plato       | Duplica lugares donde escribir y puede generar instrucciones contradictorias |

## Consecuencias

**Positivas:** cocina recibe instrucciones precisas y asociadas a cada
plato.

**Negativas:** el modelo de datos del carrito debe guardar la nota dentro
de cada línea (`{ itemId, quantity, note }`). Si dos líneas son del mismo
plato con notas distintas, deben tratarse como líneas separadas.
