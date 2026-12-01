# Brief del producto: Menú QR Restaurante

## Problema

El restaurante quiere reducir la dependencia de meseros para tomar
pedidos, sin empeorar la experiencia del cliente ni la seguridad
alimentaria.

## Solución propuesta

El comensal escanea un código QR en su mesa, consulta el menú, arma su
pedido, indica alergias o restricciones y lo envía a cocina. Un asistente
virtual responde dudas frecuentes.

## Usuarios

| Usuario       | Necesidad                                           |
| ------------- | --------------------------------------------------- |
| Comensal      | Pedir rápido desde el celular, a veces con alergias |
| Cocina        | Ver pedidos claros con las alergias destacadas      |
| Administrador | Editar menú, precios y disponibilidad               |

## Alcance

### MVP (v1)

- Menú por categorías con búsqueda y filtros dietéticos
- Carrito y confirmación del pedido
- Número de mesa tomado de la URL (`?mesa=7`)
- Selección estructurada de alérgenos y campo de notas
- Advertencia automática si un plato contiene un alérgeno elegido
- Chatbot de preguntas frecuentes basado en reglas
- Diseño responsive, pensado primero para celular

### v2

- Vista de cocina con pedidos en tiempo real
- Panel de administración del menú
- Llamar al mesero o pedir la cuenta
- Multiidioma (ES/EN)
- Chatbot con IA

### Fuera de alcance

- Pagos en línea
- Cuentas de usuario
- Integración con sistemas de punto de venta

## Métricas de éxito

- Tiempo desde que el cliente se sienta hasta que envía el pedido
- Porcentaje de pedidos realizados por la web
- Errores de pedido
- Consultas resueltas por el chatbot sin intervención humana

## Riesgos

| Riesgo                                              | Mitigación                                                                                           |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Un error con alergias puede causar daño real        | Aviso claro de que la app no garantiza ausencia de alérgenos y flujo de confirmación con el personal |
| Clientes sin celular o con poca experiencia digital | Mantener la opción de atención por mesero                                                            |
| GitHub Pages no tiene backend                       | Ver ADR-0001                                                                                         |
