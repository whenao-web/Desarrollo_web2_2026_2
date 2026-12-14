# Módulo de Autenticación (`auth`) — Grupo 5

Gestiona la activación de cuentas estudiantiles y el inicio de sesión con contraseñas cifradas (`scrypt`) para el Campus UTAP.

## Rutas de la API (`/api/auth`)

### 1. Activar cuenta institucional
* **Ruta:** `POST /api/auth/activar`
* **Descripción:** Verifica que el correo exista en la tabla `users` (`404` si no existe) y que no tenga contraseña asignada (`409` si ya fue activada). Cifra la clave con `scrypt` y la guarda en `password_hash` (`201`).
* **Ejemplo de petición:**
  ```json
  {
    "correo": "ana.gomez@utap.test",
    "clave": "miClaveSegura123"
  }