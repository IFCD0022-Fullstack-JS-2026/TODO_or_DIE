# API de usuarios

Base URL: `/api`

Los routers se montan en `/api` desde `server/index.js`, así que las rutas finales son `/api/users/register` y `/api/users/login`.

---

## POST /api/users/register

Registra un nuevo usuario.

### Request body

```json
{
  "nombre": "test",
  "email": "test@example.com",
  "password": "123456"
}
```

### Respuestas

**201 Created** — usuario creado:
```json
{
  "success": true,
  "message": "Usuario creado",
  "data": { "nombre": "test", "email": "test@example.com" }
}
```

**400 Bad Request** — validación fallida:
```json
{ "success": false, "errors": ["El email no es válido"] }
```

**409 Conflict** — el email ya existe en la base de datos:
```json
{ "success": false, "errors": ["Email ya registrado"] }
```

**500 Internal Server Error**:
```json
{ "success": false, "message": "Error interno del servidor" }
```

---

## POST /api/users/login

Inicia sesión con email y contraseña.

### Request body

```json
{
  "email": "test@example.com",
  "password": "123456"
}
```

### Respuestas

**200 OK** — credenciales correctas. En `data` se devuelve `id`, `nombre` y `email`:
```json
{
  "success": true,
  "message": "Login exitoso",
  "data": { "id": 1, "nombre": "test", "email": "test@example.com", "token": "jwt:token"}
}
```

**400 Bad Request** — validación fallida:
```json
{ "success": false, "errors": ["La contraseña es obligatoria"] }
```

**401 Unauthorized** — email inexistente **o** contraseña incorrecta. Se devuelve el mismo mensaje en los dos casos para no revelar cuál ha fallado:
```json
{ "success": false, "message": "Email o contraseña incorrectos" }
```

**500 Internal Server Error**:
```json
{ "success": false, "message": "Error interno del servidor" }
```

## GET /api/users/perfil

Devuelve los datos del usuario autenticado. Requiere cabecera `Authorization`.

### Request headers

```
Authorization: Bearer <token>
```

El `<token>` se obtiene en la respuesta de `POST /api/users/login` (`data.token`).

### Respuestas

**200 OK** — token válido y usuario encontrado:
```json
{
  "success": true,
  "data": { "id": 1, "nombre": "test", "email": "test@example.com" }
}
```

**401 Unauthorized** — sin cabecera o cabecera mal formada:
```json
{ "success": false, "message": "Falta el token" }
```

**401 Unauthorized** — token inválido o caducado:
```json
{ "success": false, "message": "Token no válido o caducado" }
```

**404 Not Found** — el token es válido pero el usuario ya no existe:
```json
{ "success": false, "message": "Usuario no encontrado" }
```

**500 Internal Server Error**:
```json
{ "success": false, "message": "Error interno del servidor" }

```
## PUT /api/users/perfil 

Actualiza los datos del usuario, que se envian mediante el body nombre y email. Requiere cabecera `Authorization`.

### Request headers

Authorization: Bearer <token>

El `<token>` se obtiene en la respuesta de `POST /api/users/login` (`data.token`).

### Respuestas
Status 400 Bad Request: Validación fallida

Status 409 Conflict: Email ya existente en la base de datos: "Email ya registrado"

Status 404 Not Found: Token válido pero el usuario ya no existe: "Usuario no encontrado"

Status 200 OK: Token válido y usuario encontrado: "Perfil actualizado"

Status 500: Internal Server Error: "Error interno del servidor"

## DELETE /api/users/perfil

Elimina la cuenta del usuario. Requiere cabecera `Authorization`.

### Request headers

Authorization: Bearer <token>

El `<token>` se obtiene en la respuesta de `POST /api/users/login` (`data.token`).

### Respuestas

Status 404 Not Found: Token válido pero el usuario ya no existe: "Usuario no encontrado"

Status 200 OK: Token válido y usuario encontrado: "Cuenta borrada"

Status 500: Internal Server Error: "Error interno del servidor"

## PUT /api/users/password

Cambia la contraseña del usuario autenticado.

### Autenticación

Requiere cabecera `Authorization: Bearer <token>` (obtenido en `POST /api/users/login`).

### Request body

```json
{
  "actual": "123456",
  "nueva": "nuevaClave123"
}
```

- `actual`: contraseña actual del usuario.
- `nueva`: contraseña nueva, mínimo 6 caracteres.

### Respuestas

**200 OK** — contraseña actualizada:
```json
{ "success": true, "message": "Contraseña actualizada" }
```

**400 Bad Request** — validación fallida:
```json
{ "success": false, "errors": ["La contraseña nueva debe tener al menos 6 caracteres"] }
```

**400 Bad Request** — contraseña actual incorrecta:
```json
{ "success": false, "errors": ["La contraseña actual no es correcta"] }
```

**401 Unauthorized** — sin token o token inválido/caducado:
```json
{ "success": false, "message": "Falta el token" }
```
```json
{ "success": false, "message": "Token no válido o caducado" }
```

**404 Not Found** — el usuario del token ya no existe:
```json
{ "success": false, "message": "Usuario no encontrado" }
```

**500 Internal Server Error**:
```json
{ "success": false, "message": "Error interno del servidor" }
```

## POST /api/users/recuperar

Solicita la recuperación de contraseña mediante email.

No requiere autenticación.

El usuario proporciona su email y, si está registrado, recibe un enlace
para restablecer su contraseña.

El enlace contiene un token JWT de recuperación con una validez de **15
minutos**.

### Request body

``` json
{
  "email": "test@example.com"
}
```

### Respuestas

**200 OK**

La respuesta es siempre la misma, independientemente de si el email está
registrado o no, para evitar revelar qué cuentas existen:

``` json
{
  "success": true,
  "message": "Si el email está registrado, te hemos enviado un enlace"
}
```

**400 Bad Request**

``` json
{
  "success": false,
  "errors": ["El email no es válido"]
}
```

**500 Internal Server Error:**

``` json
{
  "success": false,
  "message": "Error interno del servidor"
}
```

## POST /api/users/restablecer

Restablece la contraseña del usuario mediante el token recibido por
email.

No requiere autenticación.

El token debe ser válido, no haber caducado y corresponder a una
solicitud de recuperación de contraseña.

### Request body

``` json
{
  "token": "token_jwt_recuperacion",
  "nueva": "nuevaClave123"
}
```

-   `token`: token JWT recibido en el email de recuperación.
-   `nueva`: nueva contraseña, con un mínimo de 6 caracteres.

### Respuestas

**200 OK**

``` json
{
  "success": true,
  "message": "Contraseña cambiada"
}
```

**400 Bad Request**

``` json
{
  "success": false,
  "errors": [
    "La contraseña nueva debe tener al menos 6 caracteres"
  ]
}
```

**400 Bad Request**

``` json
{
  "success": false,
  "errors": [
    "El enlace no es válido o ha caducado"
  ]
}
```

**404 Not Found**

``` json
{
  "success": false,
  "message": "Usuario no encontrado"
}
```

**500 Internal Server Error:**

``` json
{
  "success": false,
  "message": "Error interno del servidor"
}
```

## POST /api/users/register

Registra un nuevo usuario con la cuenta sin confirmar y envía un correo con un enlace de confirmación que incluye un token JWT válido durante 1 día.

Se muestra la Preview URL de Ethereal en la consola del servidor.

No requiere autenticación.

### Request body

``` json
{
  "nombre": "test",
  "email": "test@example.com",
  "password": "123456"
}

```
### Respuestas

**200 OK**
``` json
{
  "success": true,
  "message": "Te hemos enviado un correo para confirmar la cuenta",
  "data": {
    "nombre": "test",
    "email": "test@example.com"
  }
}
```
**400 Bad Request**
``` json
{
  "success": false,
  "errors": [
    "El email no es válido"
  ]
}
```
**409 Conflict**
``` json
{
  "success": false,
  "errors": [
    "Email ya registrado"
  ]
}
```
**500 Internal Server Error:**
``` json
{
  "success": false,
  "message": "Error interno del servidor"
}






```
## POST /api/users/confirmar

Confirma la cuenta del usuario mediante el token JWT recibido por correo.

No requiere autenticación.

El token debe ser válido y no haber caducado.

### Request body

``` json
{
  "token": "token_jwt_confirmar"
}

```
### Respuestas

**200 OK**
``` json
{
  "success": true,
  "message": "Cuenta confirmada correctamente"
}
```
**400 Bad Request**
``` json
{
  "success": false,
  "message": "El enlace no es válido o ha caducado"
}
```
**500 Internal Server Error:**
``` json
{
  "success": false,
  "message": "Error interno del servidor"
}




```

## POST /api/users/login

Inicia sesión con email y contraseña. Requiere que la cuenta esté confirmada

### Request body
``` json
{
  "email": "test@example.com",
  "password": "123456"
}
```
### Respuestas

**200 OK**
``` json
{
  "success": true,
  "message": "Login exitoso",
  "data": { "id": 1, "nombre": "test", "email": "test@example.com", "token": "jwt:token" }
}
```
**400 Bad Request**
``` json
{
    "success": false,
    "errors": [
        "El email no es válido"
    ]
}
```
**401 Bad Request**
``` json
{
    "success": false,
    "message": "Email o contraseña incorrectos"
}
```
**403 Forbidden**
``` json
{
    "success": false,
    "message": "Confirma tu cuenta desde el correo antes de entrar"
}
```
**500 Internal Server Error:**
``` json
{
  "success": false,
  "message": "Error interno del servidor"
}