# Menú QR Restaurante

Aplicación web para que los comensales hagan su pedido escaneando un código QR en la mesa, indicando alergias y resolviendo dudas con un asistente virtual.

> Proyecto en desarrollo (Sprint 0)
> **Demo en vivo:** https://erikyulliambautista.github.io/menu-qr-restaurante/?mesa=7

## Objetivo

Reducir la dependencia de meseros para tomar pedidos sin sacrificar la experiencia del cliente ni la seguridad alimentaria.

## ADR(Architecture Decision Record)

- [ADR-0001: Hosting estatico y datos simulados](docs/adr/0001-hosting-estatico-y-datos-simulados.md)
- [ADR-0002: Convención de idiomas](docs/adr/0002-convencion-de-idiomas.md)
- [ADR-0003: Declarar las alergias al inicio del flujo](docs/adr/0003-alergias-al-inicio-del-flujo.md)
- [ADR-0004: Notas por plato](docs/adr/0004-notas-por-plato.md)
- [ADR-0005: hablar con el personal](docs/adr/0005-hablar-con-el-personal-en-la-v1.md)
- [ADR-0006: pedido como instantanea](docs/adr/0006-pedido-como-instantanea.md)
- [ADR-0007: reglas del chatbot](docs/adr/0007-chatbot-de-reglas.md)
- [ADR-0008: rutas con hash](docs/adr/0008-rutas-con-hash.md)

## Wireframes

> 📐 **Archivo interactivo:** [Ver wireframes en Figma](https://www.figma.com/design/nnH53HFe358QMDHOiCYFKX/Sin-t%C3%ADtulo?node-id=11-281&t=9m9e6a0xoKUgqEK2-1)

### Flujo principal

|                 Menú                 |                    Detalle del plato                     |                 Carrito                 |
| :----------------------------------: | :------------------------------------------------------: | :-------------------------------------: |
| ![Menú](docs/wireframes/01-menu.png) | ![Detalle del plato](docs/wireframes/02-item-detail.png) | ![Carrito](docs/wireframes/03-cart.png) |

|                   Alergias                    |                  Chatbot                   |                     Confirmación                     |
| :-------------------------------------------: | :----------------------------------------: | :--------------------------------------------------: |
| ![Alergias](docs/wireframes/04-allergies.png) | ![Chatbot](docs/wireframes/05-chatbot.png) | ![Confirmación](docs/wireframes/06-confirmation.png) |

### Estados alternativos y alertas

|                        Plato agotado                        |                    Carrito vacío                    |                      Advertencia de alergia                       |
| :---------------------------------------------------------: | :-------------------------------------------------: | :---------------------------------------------------------------: |
| ![Plato agotado](docs/wireframes/01-menu-plato-agotado.png) | ![Carrito vacío](docs/wireframes/03-cart-empty.png) | ![Advertencia de alergia](docs/wireframes/04-allergy-warning.png) |

## Requisitos

- Node.js 20.19 o superior (se desarrolla con Node 22)
- npm

## Cómo correrlo

```bash
git clone https://github.com/ErikYulliamBautista/menu-qr-restaurante.git
cd menu-qr-restaurante
npm install
npm run dev
```

Abre `http://localhost:5173/menu-qr-restaurante/?mesa=7`.

## Estructura del proyecto

```text
src/
├── components/   # piezas reutilizables
├── pages/        # pantallas completas
├── hooks/        # lógica con estado reutilizable
├── utils/        # funciones puras
└── data/         # menu.json
```

## Stack

React, Vite, TypeScript y Tailwind CSS.

## Estado

- [x] Repositorio creado
- [x] Documentación y wireframes
- [x] MVP de menú, alergias y carrito

## Licencia

MIT
