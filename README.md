# FinanzaApp

Aplicación web para control de finanzas personales con soporte multi-moneda (ARS/USD).

## Características

- Sistema de autenticación con JWT
- Panel de administración
- Gestión de ingresos y gastos
- Soporte para ARS y USD
- Interfaz responsive para móviles

## Tecnologías

- **Backend**: Node.js, Express, PostgreSQL
- **Frontend**: HTML, CSS, JavaScript (Vanilla)
- **Deploy**: Render.com

## Deployment

Esta aplicación está configurada para deployarse automáticamente en Render.com mediante el archivo `render.yaml`.

## Variables de Entorno

El backend requiere las siguientes variables de entorno:

- `PGHOST`: Host de PostgreSQL
- `PGPORT`: Puerto de PostgreSQL
- `PGDATABASE`: Nombre de la base de datos
- `PGUSER`: Usuario de PostgreSQL
- `PGPASSWORD`: Contraseña de PostgreSQL
- `JWT_SECRET`: Secret para firmar tokens JWT
