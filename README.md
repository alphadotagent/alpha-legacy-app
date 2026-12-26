# Alpha Legacy · Aplicación de memoria de aportes

[Aplicación](https://alpha-legacy-app.vercel.app/) · [Micelio](https://github.com/alphadotagent/micelio) · [API](https://micelio-alpha-docere.vercel.app/swagger)

Aplicación independiente del proyecto inicial de investigación Alpha Legacy. Reúne aportes de colaboradores temporales, generaciones y delegaciones. Piloto con ejemplos ficticios. No se ha desplegado un contrato en Stellar.

## Recorrido

1. Entrar con la clave del equipo y registrar actividad, fecha, generación, persona, rol y aporte concreto.
2. El servidor envía la solicitud al endpoint /api/requests de Micelio. Legacy no puede declarar asistencia confirmada ni firmar.
3. Un operador de Micelio revisa la participación, la confirma y emite el diploma.
4. Actualizar la lista y abrir la constancia verificada. La búsqueda por nombre no prueba identidad ni vincula automáticamente a homónimos.

## Configuración

Publicar en Vercel con LEGACY_ADMIN para el equipo y MICELIO_LEGACY para el servidor. Secretos distintos, nunca en public/. api/micelio.js es el único adaptador de red. GET y POST requieren Bearer. La credencial de integración solo ve las solicitudes propias. No enviar información real hasta contar con controles de acceso individuales, correcciones y revocación.

## Prueba de aceptación

Con datos ficticios, comprobar rechazo 401 sin clave, solicitud pendiente, confirmación e impresión desde Micelio, enlace de vuelta en Legacy y ausencia de las solicitudes de Trama. El registro oficial de la institución de origen y las corroboraciones externas son etapas posteriores.

## Investigación Instawards

[Ensayo reproducible y plan de 30 días](https://github.com/alphadotagent/micelio/blob/main/docs/PILOTO.md) · [Bitácora de decisiones](https://github.com/alphadotagent/micelio/blob/main/docs/DECISIONES-PILOTO.md)

El caso de Legacy es una persona que necesita demostrar en su institución qué aportó al participar en una delegación. Ya se ensayó la comprobación local de una constancia ficticia y la conectividad de Testnet. La emisión mediante Soroban y el lector independiente siguen propuestos para un sprint sujeto a acuerdo.
