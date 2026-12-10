# ADR-0006: El pedido como instantánea y estado simulado en la v1

- **Estado:** Aceptada
- **Fecha:** 2026-12-10

## Contexto

Al enviar un pedido hay que decidir qué se guarda y cómo se identifica.
Los precios, nombres y alérgenos del menú pueden cambiar después, y un
pedido ya enviado no debe cambiar con ellos.

## Decisión

- El pedido guarda una **copia** del nombre, precio y alérgenos de cada
  plato, junto con la mesa, la declaración de alergias, la nota de cada
  línea y el total.
- El número de pedido es consecutivo por navegador y empieza en 101.
- El estado inicial es "Recibido" y no cambia en la v1.
- Se guardan en `localStorage` los últimos 20 pedidos. Al cargarlos se
  validan, y se descarta cualquiera con datos incoherentes (por ejemplo,
  un total que no coincide con sus líneas).
- La confirmación avisa de que en la demo el pedido no llega a una
  cocina real.

## Consecuencias

**Positivas:** el pedido es un registro estable y verificable, y la forma
del objeto ya sirve de contrato para la vista de cocina de la v2.

**Negativas:** los números de pedido pueden repetirse entre navegadores.
En la v2 los asignará el servidor.
