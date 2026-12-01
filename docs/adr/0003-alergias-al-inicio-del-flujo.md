# ADR-0003: Declarar las alergias al inicio del flujo

- **Estado:** Aceptada
- **Fecha:** 2026-12-01

## Contexto

El primer diseño pedía las alergias después de armar el carrito. Al
revisar los wireframes se vio que el cliente construye su pedido sin
saber qué platos le hacen daño y se entera de los conflictos al final,
cuando ya eligió. Eso empeora la experiencia y, en un caso de alergia
grave, aumenta el riesgo de que un plato peligroso llegue al pedido.

## Decisión

El comensal declara sus alergias **una sola vez, al entrar a la app,
antes de ver el menú**.

- La pantalla de alergias es el primer paso del flujo. Ninguna opción
  viene marcada: el botón "Continuar" se habilita solo cuando el cliente
  marca "No tengo alergias" o al menos un alérgeno.
- Las alergias declaradas se guardan en el navegador y se muestran en el
  encabezado del menú, con una opción para editarlas.
- Cada tarjeta del menú compara los alérgenos del plato con los del
  cliente. Si hay coincidencia, muestra una marca visible
  "⚠️ Contiene X" con el nombre del alérgeno en español.
- Un plato en conflicto **sigue visible**, pero no se puede agregar
  directamente al pedido. En su lugar se ofrece "Consultar con el
  personal".
- No existe la opción "Continuar de todas formas".
- Si el cliente edita sus alergias con el carrito ya armado, la app
  vuelve a revisar el carrito y avisa de los platos que entren en
  conflicto.
- El campo de texto "Otras restricciones" no se puede comparar de forma
  automática. Su contenido viaja a cocina junto con el pedido y la
  interfaz lo indica claramente.

## Alternativas consideradas

| Alternativa                                              | Por qué se descartó                                                                               |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Pedir las alergias después del carrito (diseño original) | El conflicto se descubre al final y obliga a rehacer el pedido                                    |
| Ocultar los platos en conflicto                          | Esconde información, el cliente no sabe por qué un plato desapareció y puede pensar que no existe |
| Permitir "Continuar de todas formas"                     | Convierte la advertencia en un trámite que se salta sin leer                                      |

## Consecuencias

**Positivas:** el cliente sabe desde el principio qué evitar, el conflicto
se previene en lugar de corregirse, y el flujo coincide con lo que haría
un mesero, que pregunta por alergias antes de recomendar.

**Negativas:** añade un paso antes de ver el menú y requiere guardar el
estado de alergias y revisarlo en varios puntos (menú, detalle, carrito y
confirmación). Esto exige pruebas automáticas sobre la lógica de
conflicto, porque un fallo ahí es un fallo de seguridad.

**Pendiente:** la v1 no puede garantizar que cocina vea las alergias de
verdad, porque los pedidos se simulan (ver ADR-0001). Se resuelve en la v2.
