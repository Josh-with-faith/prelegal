# prelegal

SaaS para redactar acuerdos legales a partir de las plantillas en `templates/`.

## Arquitectura (V1 foundation)

- `frontend/`: Next.js, exportado de forma estática (`output: "export"`).
- `backend/`: FastAPI (proyecto `uv`). Sirve la API (`/api/health`) y el frontend estático.
- SQLite temporal en `/tmp/prelegal.db`, recreada desde cero en cada arranque (tabla `users`).
- Todo empaquetado en un único contenedor Docker, disponible en http://localhost:8000.

## Uso

```bash
scripts/start-mac.sh     # o start-linux.sh / start-windows.ps1
scripts/stop-mac.sh      # o stop-linux.sh / stop-windows.ps1
```

## Autenticación y documentos guardados

- La vista inicial es la página `/login` (inicio de sesión y registro): sin sesión, `/` redirige a ella y `/api/chat` responde 401. Sesión con JWT en cookie `HttpOnly` (`SameSite=Lax`, 7 días); contraseñas con bcrypt.
- Los documentos se guardan por usuario (`/api/saved-documents`). La base se recrea al arrancar el contenedor, así que los datos son temporales.
- Variables opcionales (en `.env`): `JWT_SECRET` (si falta se genera uno por proceso) y `COOKIE_SECURE=true` cuando se sirve por HTTPS.

## Tests

```bash
cd backend && uv run pytest
cd frontend && npm test
```
