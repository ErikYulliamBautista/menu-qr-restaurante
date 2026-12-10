# ADR-0005: Comportamiento de "Hablar con el personal" en la v1

- **Estado:** Aceptada
- **Fecha:** 2026-12-07

## Contexto

Cuando un plato del pedido contiene un alérgeno declarado, la app ofrece
"Hablar con el personal". En la v1 los pedidos se simulan (ADR-0001) y no
existe un canal real hacia el personal del restaurante.

## Decisión

En la v1, "Hablar con el personal" solo muestra un mensaje que pide al
cliente buscar a una persona del restaurante y aclara que la demo no
envía ningún aviso.

- El botón **no resuelve** el conflicto ni habilita el envío del pedido.
- Un conflicto solo desaparece si el cliente quita el plato o corrige sus
  alergias.
- La app no ofrece ninguna opción para continuar a pesar del conflicto.

En la v2 el botón enviará una alerta a sala o cocina con la mesa y los
platos en conflicto. Cómo se registran las excepciones que apruebe el
personal queda fuera del alcance de la v1 y se decidirá entonces.

## Consecuencias

**Positivas:** el comportamiento es honesto (no promete un aviso que no
existe) y mantiene la regla de seguridad del ADR-0003.

**Negativas:** en la demo, el botón es informativo y no cierra el flujo.
