# GCG Consultoría — revisión de 4 propuestas

Sitio estático preparado para GitHub Pages.

## Estructura

- `index.html`: landing privada de revisión, deliberadamente neutral y sin vistas previas de los diseños.
- `v1/`: propuesta 1.
- `v2/`: propuesta 2.
- `v3/`: propuesta 3.
- `v4/`: propuesta 4.

Cada propuesta incluye un botón fijo **“Volver a propuestas”** para regresar al `index.html`.

## Comentarios

El formulario de la landing envía los comentarios a `paulo@oncotech.com.mx` mediante FormSubmit. En el primer envío, FormSubmit puede solicitar por correo confirmar la dirección receptora; después de esa validación los comentarios se entregan normalmente.

## Publicar en GitHub Pages

1. Sube **todo el contenido de esta carpeta** a la raíz del repositorio o a la rama que usarás para Pages.
2. En GitHub entra a **Settings → Pages**.
3. En **Build and deployment**, selecciona **Deploy from a branch**.
4. Elige la rama correspondiente y la carpeta `/ (root)`.
5. Guarda los cambios.
6. Cuando GitHub publique la URL, abre primero la landing (`index.html`) y prueba las cuatro rutas.
7. Haz tú mismo un envío de prueba del formulario para completar, si aparece, la confirmación inicial de FormSubmit.

No es necesario un backend para navegar las propuestas. El único servicio externo usado por la landing es FormSubmit para entregar los comentarios por correo.

### Prisma · revisión de «¿Te ha pasado?»

Al pulsar el cubo se abría de inmediato una ficha que tapaba parte del despliegue. El primer clic o toque debe mostrar las seis caras completas. Solo al elegir una cara se abre su ficha. Comprobar también que las flechas del teclado permitan recorrer las caras sin abrirlas.
