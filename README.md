# Alpha Legacy · Aplicación de memoria de aportes

[Aplicación](https://alpha-legacy-app.vercel.app/) · [Micelio](https://github.com/alphadotagent/micelio) · [API](https://micelio-alpha-docere.vercel.app/swagger)

Aplicación independiente del proyecto inicial de investigación Alpha Legacy. Reúne aportes de colaboradores temporales, generaciones y delegaciones. Piloto con ejemplos ficticios. No se ha desplegado un contrato en Stellar.

[Guía del piloto interno y resultados](PILOTO-INTERNO.md)
## Recorrido interno

[Decisiones, prueba y procedimiento de entrega](ENTREGA.md)

Registrar, comprobar, emitir y preparar el envío desde la misma ficha. El operador sigue siendo responsable de enviar el mensaje. La clave LEGACY_ADMIN permite entrar. El adaptador api/micelio.js usa LEGACY_REVIEW únicamente desde el servidor para acceder a /api/legacy. La firma se hace en Micelio. No incluir secretos en archivos públicos.

## Investigación Instawards

[Ensayo reproducible y plan de 30 días](https://github.com/alphadotagent/micelio/blob/main/docs/PILOTO.md) · [Bitácora de decisiones](https://github.com/alphadotagent/micelio/blob/main/docs/DECISIONES-PILOTO.md)

El caso de Legacy es una persona que necesita demostrar en su institución qué aportó al participar en una delegación. Ya se ensayó la comprobación local de una constancia ficticia y la conectividad de Testnet. La emisión mediante Soroban y el lector independiente siguen propuestos para un sprint sujeto a acuerdo.
