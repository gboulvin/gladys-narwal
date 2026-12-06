# Narwal

Controla tus robots aspiradores y fregadores Narwal desde Gladys, a través de la nube de Narwal.

## Instalación

En Gladys, abre **Integraciones**, luego la tienda de integraciones externas, busca **Narwal** y haz clic en **Instalar**.

## Configuración

Introduce el correo y la contraseña de tu cuenta de la app Narwal y la dirección HTTPS de la API de la nube de Narwal, y usa **Probar la conexión**. Los robots de la cuenta se publican como dispositivos: añádelos desde la pestaña de descubrimiento.

## Dispositivos

Cada robot tiene cuatro funciones: batería (%), estado (en espera, limpiando, en pausa, volviendo a la base, en la base, error), limpieza (1 iniciar / 0 pausa) y volver a la base. Los robots se actualizan cada minuto.

## Escenas y paneles

Disparadores: **Limpieza terminada** y **Error del robot** (con el texto del error). Acciones: **Iniciar limpieza**, **Volver a la base**, **Localizar el robot**, cada una devuelve `done`. Widget **Robot Narwal**: batería en directo, estado y botones Iniciar / Base / Localizar para el robot elegido en sus ajustes.

## Límites

Solo se usa la nube: Narwal no publica una API pública y el control local no está implementado. Por eso la dirección de la nube es un ajuste y los intercambios deben comprobarse con el servicio real. La integración funciona en todo el mundo.

## Ayuda

¿Una pregunta o un problema? Pregunta en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abre una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-narwal/issues).
