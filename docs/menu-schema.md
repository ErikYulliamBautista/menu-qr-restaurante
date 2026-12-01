# Esquema de datos del menú

Este documento describe la estructura del archivo `menu.json`, que es la
fuente de datos del menú. La interfaz, el carrito, los filtros y la
advertencia de alergias dependen de este formato, por lo que cualquier
cambio debe reflejarse aquí.

> Los **nombres de los campos** van en inglés y los **valores visibles
> para el cliente** van en español (ver [ADR-0002](adr/0002-convencion-de-idiomas.md)).

## Estructura general

```json
{
  "categories": [],
  "items": []
}
```

| Clave        | Tipo                | Descripción                              |
| ------------ | ------------------- | ---------------------------------------- |
| `categories` | lista de categorías | Define las secciones del menú y su orden |
| `items`      | lista de platos     | Todos los platos del restaurante         |

## Categoría

| Campo  | Tipo  | Obligatorio | Descripción                                                        |
| ------ | ----- | ----------- | ------------------------------------------------------------------ |
| `id`   | texto | Sí          | Identificador único en minúsculas y con guiones (`platos-fuertes`) |
| `name` | texto | Sí          | Nombre visible para el cliente (`Platos fuertes`)                  |

El **orden** de la lista define el orden en que se muestran las secciones.

## Plato

| Campo         | Tipo            | Obligatorio | Descripción                                                                                                                                  |
| ------------- | --------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`          | texto           | Sí          | Identificador único y estable (`ajiaco-santafereno`). Se usa en el carrito y en los pedidos, por eso no debe cambiar aunque cambie el nombre |
| `name`        | texto           | Sí          | Nombre visible para el cliente                                                                                                               |
| `description` | texto           | Sí          | Ingredientes y preparación, en una o dos frases                                                                                              |
| `price`       | número entero   | Sí          | Precio en pesos colombianos (COP), sin decimales ni símbolos. Ejemplo: `32000`                                                               |
| `category`    | texto           | Sí          | Debe coincidir con el `id` de una categoría existente                                                                                        |
| `image`       | texto           | Sí          | Ruta relativa a la imagen (`images/ajiaco-santafereno.jpg`)                                                                                  |
| `dietary`     | lista de textos | Sí          | Etiquetas dietéticas. Puede estar vacía (`[]`)                                                                                               |
| `allergens`   | lista de textos | Sí          | Alérgenos que contiene el plato. Puede estar vacía (`[]`), pero **nunca debe omitirse**                                                      |
| `available`   | verdadero/falso | Sí          | `false` oculta el plato o lo marca como agotado sin borrarlo                                                                                 |

### Por qué el precio es un entero

JavaScript representa los decimales con errores de redondeo
(`0.1 + 0.2` da `0.30000000000000004`). Al trabajar con dinero, se usa
un entero en la unidad mínima de la moneda. El COP no se usa con
centavos en la práctica, así que el entero equivale a pesos. El formato
con puntos de miles (`$32.000`) se aplica solo al mostrarlo.

### Por qué `allergens` nunca se omite

Un campo ausente es ambiguo: no se sabe si el plato no tiene alérgenos o
si nadie lo revisó. Una lista vacía (`[]`) afirma explícitamente que
el plato fue revisado y no contiene ninguno de los 14 alérgenos.

## Etiquetas dietéticas (`dietary`)

| Clave         | Significado                                          |
| ------------- | ---------------------------------------------------- |
| `vegan`       | Sin ningún ingrediente de origen animal              |
| `vegetarian`  | Sin carne ni pescado; puede contener huevo o lácteos |
| `gluten_free` | Sin trigo, cebada, centeno ni avena con gluten       |

Un plato vegano también es vegetariano, pero para evitar duplicados se
etiqueta solo con `vegan`. Los filtros de la interfaz deben tenerlo en
cuenta: al filtrar por "vegetariano" también deben aparecer los veganos.

## Alérgenos (`allergens`)

Se usa una lista fija de 14 claves, basada en los alérgenos de
declaración obligatoria en la Unión Europea. La interfaz muestra la
traducción al español.

| Clave         | Español           | Ejemplos                                  |
| ------------- | ----------------- | ----------------------------------------- |
| `gluten`      | Gluten (cereales) | Trigo, cebada, centeno, avena             |
| `crustaceans` | Crustáceos        | Camarón, langostino, cangrejo             |
| `eggs`        | Huevo             | Huevo y derivados                         |
| `fish`        | Pescado           | Pescado y salsas con pescado              |
| `peanuts`     | Maní              | Maní y derivados                          |
| `soybeans`    | Soya              | Soya, salsa de soya, tofu                 |
| `milk`        | Leche (lácteos)   | Leche, queso, crema, mantequilla          |
| `tree_nuts`   | Frutos secos      | Almendras, nueces, avellanas, marañón     |
| `celery`      | Apio              | Apio y sus derivados                      |
| `mustard`     | Mostaza           | Mostaza y sus derivados                   |
| `sesame`      | Sésamo            | Ajonjolí y derivados                      |
| `sulphites`   | Sulfitos          | Vino, vinagre, frutos secos deshidratados |
| `lupin`       | Altramuz          | Harina de altramuz                        |
| `molluscs`    | Moluscos          | Calamar, pulpo, almejas, mejillones       |

Los textos de esta tabla en la columna "Español" son los que se mostrarán
en la pantalla de selección de alergias.

## Reglas de coherencia

Estas reglas deben cumplirse siempre. Más adelante se verificarán con una
prueba automática, porque una contradicción en estos datos sería un error
de seguridad.

1. Todo `category` de un plato debe existir en `categories`.
2. Todos los `id` de platos son únicos, y los `id` de categorías también.
3. Todo valor de `allergens` debe ser una de las 14 claves de la lista.
4. Todo valor de `dietary` debe ser `vegan`, `vegetarian` o `gluten_free`.
5. Un plato con `gluten_free` **no puede** incluir `gluten` en `allergens`.
6. Un plato con `vegan` **no puede** incluir `milk`, `eggs`, `fish`,
   `crustaceans` ni `molluscs` en `allergens`.
7. Un plato con `vegetarian` **no puede** incluir `fish`, `crustaceans`
   ni `molluscs` en `allergens`.
8. `price` debe ser un entero mayor que cero.
9. `allergens` y `dietary` deben estar presentes en todos los platos.

## Ejemplo completo de un plato

```json
{
  "id": "tres-leches",
  "name": "Torta de tres leches",
  "description": "Bizcocho húmedo bañado en tres tipos de leche, con crema chantilly.",
  "price": 16000,
  "category": "postres",
  "image": "images/tres-leches.jpg",
  "dietary": ["vegetarian"],
  "allergens": ["gluten", "milk", "eggs"],
  "available": true
}
```

## Cómo agregar o modificar un plato

1. Define un `id` único y no lo cambies después.
2. Revisa la receta completa y marca **todos** los alérgenos, incluidos
   los de salsas, aderezos y acompañamientos.
3. Si hay duda sobre un ingrediente, se declara el alérgeno. Es preferible
   advertir de más que de menos.
4. Verifica las reglas de coherencia antes de hacer el commit.

## Limitación importante

Los datos de alérgenos son informativos. No reemplazan la confirmación
con el personal del restaurante, sobre todo en casos de alergias graves
o contaminación cruzada en la cocina. La interfaz debe mostrar este aviso
al cliente.
