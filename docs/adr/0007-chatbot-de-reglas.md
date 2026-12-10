# ADR-0007: Chatbot de reglas que informa y nunca certifica

- **Estado:** Aceptada
- **Fecha:** 2026-12-12

## Contexto

El brief pide un asistente que resuelva dudas. Un asistente sobre
alimentos y alergias tiene un riesgo particular: una respuesta
equivocada o demasiado segura puede causar daño real.

## Decisión

- El asistente de la v1 funciona con reglas en el navegador, sin
  llamadas de red.
- Solo usa datos de `menu.json` y de los datos del restaurante.
- Nunca afirma que un plato sea seguro, apto o libre de un alérgeno.
  Ante una pregunta de seguridad responde con un mensaje fijo que remite
  al personal.
- Una respuesta "el menú no lista X" siempre aclara que eso no descarta
  trazas.
- No recomienda platos que contengan alérgenos declarados por el cliente.
- Toda respuesta sobre comida incluye el aviso de contaminación cruzada.
- Si no entiende la pregunta, lo dice.
- Si en la v2 se conecta un modelo de lenguaje, la llamada pasará por una
  función serverless (la clave nunca va en el frontend) y las mismas
  reglas de seguridad se convertirán en pruebas que la respuesta debe
  cumplir.

## Alternativas consideradas

| Alternativa                                           | Por qué se descartó                                     |
| ----------------------------------------------------- | ------------------------------------------------------- |
| Modelo de lenguaje desde el navegador                 | Expone la clave y puede inventar alérgenos              |
| Modelo de lenguaje con función serverless desde la v1 | Añade infraestructura y costo antes de validar el flujo |
| Sin asistente                                         | El brief lo pide y reduce las consultas al personal     |

## Consecuencias

**Positivas:** respuestas predecibles y verificables con pruebas, sin
costo, y las reglas de seguridad quedan escritas como código.

**Negativas:** solo entiende un conjunto limitado de preguntas y puede
confundirse con palabras sueltas.
