# Panel de administración (`/admin`)

Al entrar con tu correo y contraseña aparece una **bienvenida** con estas opciones
(cada persona ve solo las que le corresponden):

| Opción | Para qué sirve |
|---|---|
| **Multimedia** | Ver, **subir y borrar fotos y videos**. Todo lo que subes queda disponible para usarlo en cualquier página. |
| **Modificar sitio web** | Abre la página real, lista para editar (como Google Sites). |
| **Transmisiones y Media** | Las herramientas de siempre: En vivo, Transmisiones, Proyectos, Galería, Canales. Solo con permiso de Media. |
| **Usuarios y accesos** | Solo pastor y administrador: crear cuentas y elegir qué página edita cada una. |

## Cómo se edita la página

Al abrir una página desde “Modificar sitio web” aparece una barra negra abajo:

- **Textos**: haz clic sobre cualquier texto y escribe. Si lo dejas vacío vuelve al original.
- **Formato del texto**: al hacer clic en un texto aparece una barra flotante con negrita, cursiva, subrayado,
  **tipografía**, **tamaño**, **color**, alineación, lista con viñetas y **Párrafo** (agrega un párrafo nuevo).
  Si no seleccionas nada, el formato se aplica a todo el texto; si seleccionas una parte, solo a esa parte.
  En textos largos, **Enter** crea un párrafo nuevo; en textos cortos, Enter termina y **Shift+Enter** hace un salto
  de línea. “Quitar formato” (la goma) deja el texto como estaba.
- **Fotos y logos**: haz clic sobre la foto → eliges otra de tu biblioteca o subes una nueva
  (“Usar la original” la restaura).
- **Secciones**: pasa el mouse por una sección → flechas para **subir/bajar**, ojo para **ocultar**.
  Entre secciones hay un botón **“Agregar sección”**: texto, texto con foto, galería, video,
  botón de invitación o espacio en blanco. Las que agregas también se pueden mover y borrar.
- **Carruseles**: botón “Carruseles” (agregar, quitar y ordenar fotos).
- **Enlaces**: botón “Enlaces” (WhatsApp, Instagram, redes sociales).
- Nada se publica hasta pulsar **Guardar**. “Descartar” deshace lo no guardado. “Panel” vuelve a la bienvenida.

Los accesos funcionan igual que antes: pastor y administrador editan todo; un encargado solo las
páginas que se le marcaron (se revisa también en las reglas de Firestore).

## Puesta en marcha

1. **Authentication → Sign-in method**: activar *Correo y contraseña* y crear las cuentas de
   pastor y administrador (Authentication → Users → Add user).
2. Revisar los correos en `firestore.rules` (función `isOwner`).
3. **Publicar `firestore.rules`** (Firestore → Reglas → Publicar, o `firebase deploy --only firestore:rules`).
   Cambiaron: ahora incluyen la biblioteca multimedia. Hay que volver a publicarlas.
4. *(Opcional, solo para subir archivos de video propios)*: activar **Firebase Storage** (requiere plan
   Blaze) y publicar `storage.rules` (`firebase deploy --only storage`). En Storage → Reglas, Firebase
   puede pedir permiso para que las reglas lean Firestore: aceptar.

## Fotos y videos: qué se puede

- **Fotos**: se reducen en el navegador y se guardan en Firestore (sin plan de pago). Los PNG/WebP
  conservan su fondo transparente (logos).
- **Videos**: lo más simple es **pegar el enlace de YouTube o de un video de Facebook** (“Video por
  enlace”); funciona sin costo. Subir el archivo del video requiere Storage (paso 4), máx. 300 MB.
- No se puede borrar un archivo que está en uso: el panel indica en qué página está.

## Limitaciones

- El sitio es estático: quien visita una página por primera vez puede ver un instante el contenido
  original antes del cambio; las siguientes visitas cargan la copia guardada en su navegador.
- El video del banner de inicio (`iglesia.mp4`), el mapa de Google y los horarios de servicios no
  se editan desde el sitio.
- El orden de secciones y el contenido nuevo se guardan por página; si más adelante el código agrega
  una sección nueva, aparece al final.
- Quitar un usuario borra sus permisos (su cuenta sigue en Authentication, sin poder editar nada).

## Agregar una página nueva

1. Usa `useContentT("app.<seccion>.<bloque>")` en lugar de `useTranslations`, y `<Tx t={t} k="clave" />`
   para los textos, más `useSiteImage` / `useSiteGallery` / `useSiteLink` para fotos y enlaces.
2. Agrega sus textos a `messages/es.json` bajo un prefijo nuevo.
3. Regístrala en `lib/content/registry.ts` (id, ruta, prefijo, fotos, galerías, enlaces).
4. En `page.tsx` arma la página con `<Sections pageId="…" sections={[…]} />`.

Firestore: `content/{pagina}` (textos, enlaces, fotos y orden de secciones), `contentImages/{id}`
(fotos), `library/{id}` (biblioteca), `users/{correo}` (rol y páginas permitidas).
