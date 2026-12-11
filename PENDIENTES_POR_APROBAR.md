# Shalom: pendientes por revisar y aprobar

Fecha: 11 de diciembre de 2026.

Este documento reúne propuestas para la web y la aplicación de Misión Cristiana Shalom. **Ninguna propuesta queda autorizada para implementar por estar en esta lista.** Antes de comenzar cada pendiente, se deben aprobar su alcance, responsables y cualquier costo externo.

## 1. Base de datos y accesos — prioridad inmediata

Situación actual: no se ha identificado la conexión de producción de Shalom. `DATABASE_URL` está vacía en la configuración local. Las conexiones de Neon revisadas no contenían las tablas de cuentas de Shalom. **El nuevo administrador todavía no se ha creado.**

- [ ] Identificar la base y rama que usa producción desde la configuración de Vercel.
- [ ] Confirmar quién administra las cuentas de Vercel y Neon.
- [ ] Crear el administrador nuevo en la base correcta y comprobar su acceso al panel.
- [ ] Revisar los permisos con cuentas reales de administrador, pastor, líder de sector, líder de célula, discípulo y cuenta pendiente.
- [ ] Definir un procedimiento de recuperación de acceso.
- [ ] Definir respaldos y realizar una prueba de restauración.
- [ ] Evaluar un historial de acciones administrativas: quién cambió qué y cuándo.

La eliminación protegida de cuentas ya se implementó y publicó. Falta verificarla con sesiones reales en el entorno correcto. No se ha eliminado ninguna cuenta durante estas tareas.

## 2. Mi célula — siguiente mejora propuesta

- [ ] Aprobar una pantalla con célula y líder asignados, próxima reunión, ubicación y anuncios del grupo.
- [ ] Definir qué datos puede consultar cada integrante.
- [ ] Aprobar las herramientas del líder: integrantes, visitantes, asistencia y seguimiento pendiente.
- [ ] Definir si se usará registro manual, QR o ambos para la asistencia.
- [ ] Establecer quién puede consultar teléfonos y otros datos personales; no publicar un directorio abierto.

## 3. Anuncios propios por sede, sector y célula

Actualmente la web enlaza los canales oficiales de Facebook e Instagram. Esta propuesta es crear anuncios administrables dentro de Shalom.

- [ ] Aprobar campos: título, imagen, descripción, fecha, sede y enlace opcional.
- [ ] Definir destinatarios: iglesia completa, sede, sector o célula.
- [ ] Definir quién redacta, revisa y publica.
- [ ] Incluir fecha de vencimiento y archivo de anuncios anteriores.
- [ ] Evaluar notificaciones opcionales, sus preferencias y frecuencia máxima.

## 4. Devocionales y acompañamiento

Ya existe un espacio de devocionales. Estos puntos son mejoras propuestas, no una reconstrucción completa.

- [ ] Aprobar planes de lectura preparados por la iglesia.
- [ ] Revisar y completar la respuesta privada del líder y el seguimiento de reflexiones.
- [ ] Definir recordatorios opcionales y su horario.
- [ ] Confirmar quién puede leer cada reflexión y su respuesta.
- [ ] Mantener el progreso personal sin clasificaciones públicas entre miembros.

## 5. Informes de células

Ya existe un flujo de preparación, revisión y envío, con exportación Word. Se propone completar su seguimiento.

- [ ] Aprobar estados y responsables: borrador, revisado, enviado, recibido y observado.
- [ ] Definir cómo se solicitan correcciones y cómo se reenvía un informe.
- [ ] Definir historial de cambios y versiones.
- [ ] Revisar el resumen pastoral de células que enviaron, pendientes y observadas.
- [ ] Validar el formato Word con los responsables de la iglesia.
- [ ] Evaluar si también hace falta exportación PDF.

## 6. Recepción de personas nuevas

- [ ] Aprobar un acceso público «Soy nuevo» con formulario breve y elección de sede.
- [ ] Definir los datos mínimos y la autorización de contacto.
- [ ] Asignar un responsable de acompañamiento.
- [ ] Definir estados de seguimiento y recordatorios internos.
- [ ] Decidir si se integrará WhatsApp, de qué manera y con qué costos. No enviar mensajes automáticos sin aprobación.

## 7. Predicaciones, oración y voluntariado — etapa posterior

- [ ] Evaluar una biblioteca de predicaciones mediante videos de los canales oficiales.
- [ ] Definir categorías y responsables de actualizar el contenido.
- [ ] Evaluar peticiones de oración privadas, con destinatarios y acceso claramente definidos.
- [ ] Evaluar calendario, turnos y confirmación de disponibilidad de voluntarios.
- [ ] Revisar necesidades particulares antes de plantear registro de niños y familias.

## 8. Separación entre web, aplicación y panel

| Espacio | Enfoque propuesto |
| --- | --- |
| Web pública | Presentar Shalom, sedes, horarios confirmados, anuncios, predicaciones y recepción de visitantes. |
| Aplicación / Mi Shalom | Mi célula, devocional, actividades, guardados y acompañamiento personal. |
| Panel de líderes | Personas, asistencia, informes y seguimiento, con alcance según el rol. |

- [ ] Aprobar esta distribución antes de ampliar los menús.
- [ ] Recopilar fotografías reales y horarios confirmados para la portada y las sedes.
- [ ] Probar los recorridos completos en escritorio, Android e iPhone.

## 9. Propuestas que conviene posponer

- [ ] Chat propio: evaluar moderación, soporte y necesidad frente a los canales existentes.
- [ ] Donaciones: evaluar responsables, proveedor, comisiones y conciliación antes de integrar pagos.
- [ ] Aplicación para App Store: validar primero la PWA en un iPhone real y después aprobar alcance y costos de una aplicación iOS.

## Orden sugerido, sujeto a aprobación

1. Resolver base, administrador y verificación de permisos.
2. Mi célula y anuncios por sede.
3. Completar devocionales, informes y recepción de personas nuevas.
4. Evaluar predicaciones, oración, voluntariado y distribución iOS.

## Registro de decisiones

Marcar una casilla significa que el punto fue revisado; **no significa que se aprobó**. Registrar la decisión explícita en esta tabla.

| Propuesta | Decisión: aprobar / ajustar / posponer / rechazar | Alcance aprobado | Responsable de aprobar | Fecha |
| --- | --- | --- | --- | --- |
| Base de datos y accesos | Pendiente | — | — | — |
| Mi célula | Pendiente | — | — | — |
| Anuncios | Pendiente | — | — | — |
| Devocionales | Pendiente | — | — | — |
| Informes | Pendiente | — | — | — |
| Personas nuevas | Pendiente | — | — | — |
| Predicaciones, oración y voluntariado | Pendiente | — | — | — |
| Distribución web / app / panel | Pendiente | — | — | — |
| Chat, donaciones y aplicación iOS | Pendiente | — | — | — |

## Referencias consultadas

Ejemplos de funciones existentes en otras iglesias y plataformas, como referencia y no como obligación de copiarlas:

- [Life.Church App](https://www.life.church/app/): grupos, contenidos y registro mediante QR.
- [Elevation Church App](https://www.elevationchurch.org/app): predicaciones, transmisiones y comunidad.
- [Planning Center Groups](https://www.planningcenter.com/groups): organización de grupos, asistencia, informes y permisos.
- [Church Center: seguimiento de visitantes](https://help.planningcenter.com/en/140962-managing-group-visitors.html).
