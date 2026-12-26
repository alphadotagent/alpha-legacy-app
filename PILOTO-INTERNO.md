# Operación de Alpha Legacy · Piloto interno

Alcance de prueba con datos ficticios. El administrador conserva la clave de equipo. No se hicieron envíos a terceras personas.

## Recorrido de diez minutos

1. En Eventos y Excel crea una actividad con fecha pasada. El nombre y la fecha identifican el evento. Elige el espacio y el anfitrión. Comprueba la nómina vacía.
2. Descarga la plantilla y completa Nombre, Rol y Aporte. Generación, Institución, Correo y WhatsApp son opcionales. Usa la primera hoja de un XLSX propio, hasta 100 filas y 1 MB. Escribe el teléfono como texto con código de país. No uses fórmulas. Selecciona el destino, comprueba la vista previa y confirma. La carga no acredita asistencia ni emite. El servidor publica el lote al terminar sin errores.
3. En Participaciones revisa los datos. Confirma quién comprobó el aporte y qué antecedente utilizó. Emite solo tras revisar la autorización para compartir. Diploma abre la impresión para guardar PDF. Comprueba el enlace y el folio antes de entregarlo.
4. Desde Trayectorias usa Sumar participación para registrar el mismo colaborador en otro evento. Cada alta independiente, también por Excel, inicia un historial distinto. No agrupamos por nombre o correo. No hay fusión retrospectiva. No se admiten dos nombres iguales en la misma nómina del piloto.
5. Para corregir un documento, el administrador registra el motivo y lo revoca. El enlace antiguo se marca como revocado al consultar el estado en línea. Edita la ficha pendiente, confirma y vuelve a emitir. La firma anterior sigue siendo matemáticamente válida. El papel y las copias compartidas no se borran. Si no se encuentra el folio, el lector debe pedir confirmación al equipo.
6. Desde una participación emitida elige Solicitar corroboración. Comparte el enlace privado con un destinatario autorizado. Puede confirmar, pedir corrección o indicar que no puede confirmar. Se admite una respuesta en 48 horas. Reemplazar, cancelar o revocar invalida la invitación abierta. La respuesta se conserva internamente y no sustituye la revisión del equipo. Una petición de corrección requiere intervención humana.
7. En Equipo crea una clave personal, entrégala de forma privada y desactívala al finalizar la colaboración. El operador puede leer todas las fichas, crear eventos, importar, actualizar pendientes e imprimir. No puede confirmar, emitir, retirar, administrar usuarios ni invitar. No compartir la clave de administración. Los datos ya vistos no desaparecen al desactivar la clave.

## Decisiones y pruebas

- El registro de identidad se enlaza explícitamente para reducir atribuciones incorrectas entre homónimos.
- Mantener la firma anterior y consultar el estado del folio permite distinguir autenticidad de vigencia. El verificador público envía solo el folio para esta consulta. Un comprobante local que no esté en el registro de nube mostrará vigencia desconocida.
- La posesión del enlace no demuestra pertenencia ni autorización de la institución. Antes de usar corroboraciones oficiales se requiere un canal de identidad y un mandato. La clave de operador tampoco identifica jurídicamente al usuario.
- En producción se usó Iris Piloto. Se probó carga XLSX, retiro y reemisión con folio distinto, persistencia de respuesta externa simulada, rechazo de enlaces inválidos, PDF y denegación de emisión y acceso para un operador desactivado. La suite de Micelio prueba el consumo único de la invitación en memoria.
- No se usaron contratos, activos ni redes Stellar. Este trabajo es línea de base previa al sprint. Pendientes retención, datos reales, permisos por institución, recuperación de claves y auditoría independiente.

## Desarrollo

Node 24, npm ci y npm run build. ExcelJS se sirve desde el mismo dominio y procesa el libro en el navegador. Solo enviar filas autorizadas. El backend requiere LEGACY_ADMIN y LEGACY_REVIEW. El panel utiliza claves de operador individuales generadas en Micelio. No almacenar claves en repositorios.
