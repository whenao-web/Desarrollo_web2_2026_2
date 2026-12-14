# Campus UTAP · Autenticación · Grupo 5

Desde la raíz del proyecto ejecuta `npm install` y `npm run dev`. Abre [Ingresar](http://localhost:3000/login/).
El servidor inicializa el directorio del chat, añade `users.password_hash` si falta y crea `sesiones`.
La configuración predeterminada usa `datos/utap.db`.

## Prueba manual

1. Escribe un correo ficticio del directorio, por ejemplo `ana.gomez@utap.test`.
2. Pulsa **Activar mi cuenta** y confirma una clave de prueba de 8 a 128 caracteres. La activación se realiza una sola vez.
3. Inicia sesión. El navegador guarda el perfil en `utap-chat-user` y el token por separado en `utap-token`, dentro de sessionStorage. Se abre `/chat/`.
4. Regresa al Campus y cierra la sesión desde el menú del perfil. Reinicia el servidor y comprueba que puedes entrar con la misma clave.
5. Ejecuta `npm test` para comprobar los casos de error y persistencia en una base temporal.

## API del grupo 5

Las dos primeras rutas reciben JSON con los campos `correo` y `clave`. Los datos incompletos devuelven 400.

| Ruta | Resultado |
| --- | --- |
| POST /api/auth/activar | 201 al activar, 404 si falta el estudiante, 409 si ya tiene clave |
| POST /api/auth/login | 200 con id, name, careerId, careerName y token, o 401 |
| GET /api/auth/me | Perfil de la sesión activa |
| POST /api/auth/logout | Revoca el token y devuelve 204 |
| GET /api/auth/estado | Disponibilidad del módulo |

Las rutas me y logout requieren `Authorization: Bearer <token>`. Sin sesión válida devuelven 401.
El token dura una hora y un nuevo ingreso reemplaza el anterior. La clave se guarda con scrypt y una sal aleatoria.

Este taller usa estudiantes ficticios. La primera activación no verifica la propiedad del correo.
El acceso interno y los sockets del chat siguen bajo la responsabilidad del grupo 2.
