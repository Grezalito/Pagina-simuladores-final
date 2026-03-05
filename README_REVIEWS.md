# Sistema de Reseñas - Guía de Configuración

## 📋 Requisitos Previos

- Node.js (v18 o superior)
- PostgreSQL (v12 o superior)
- npm o yarn

## 🗄️ Configuración de PostgreSQL

### 1. Instalar PostgreSQL

**Windows:**
- Descarga PostgreSQL desde [postgresql.org](https://www.postgresql.org/download/windows/)
- Durante la instalación, recuerda la contraseña que configures para el usuario `postgres`

**macOS:**
```bash
brew install postgresql
brew services start postgresql
```

**Linux:**
```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### 2. Crear la Base de Datos

Abre la terminal de PostgreSQL (psql) o usa pgAdmin:

```sql
-- Conectarse a PostgreSQL
psql -U postgres

-- Crear la base de datos
CREATE DATABASE simuladores_db;

-- Conectarse a la base de datos
\c simuladores_db

-- Ejecutar el script de migración
\i backend/migrations/001_create_reviews_table.sql
```

O desde la línea de comandos:

```bash
# Crear la base de datos
createdb -U postgres simuladores_db

# Ejecutar migración
psql -U postgres -d simuladores_db -f backend/migrations/001_create_reviews_table.sql
```

## ⚙️ Configuración del Backend

### 1. Copiar archivo de variables de entorno

```bash
cd backend
copy .env.example .env
```

### 2. Editar `.env` con tus credenciales

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=simuladores_db
DB_USER=postgres
DB_PASSWORD=TU_CONTRASEÑA_AQUI
PORT=3000
```

### 3. Instalar dependencias (ya hecho)

```bash
npm install
```

## 🚀 Ejecutar la Aplicación

### Opción 1: Ejecutar Backend y Frontend por separado

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
ng serve
```

### Opción 2: Usar concurrently (recomendado)

Primero instala concurrently en el proyecto raíz:
```bash
npm install --save-dev concurrently
```

Luego ejecuta ambos con un solo comando:
```bash
npm run dev
```

## 🔗 URLs de la Aplicación

- **Frontend:** http://localhost:4200
- **Backend API:** http://localhost:3000
- **Ver todas las reseñas:** http://localhost:4200/reviews
- **Crear nueva reseña:** http://localhost:4200/reviews/new?simulator=sim1

## 📱 Flujo de Uso con QR

1. **Generar QR Code** que apunte a: `http://localhost:4200/reviews/new?simulator=SIMULATOR_ID`
2. **Cliente escanea QR** → Se abre el formulario de reseña
3. **Cliente completa formulario** → Datos se guardan en PostgreSQL
4. **Reseñas aparecen** en http://localhost:4200/reviews

## 🧪 Probar la API

### Crear una reseña de prueba:

```bash
curl -X POST http://localhost:3000/api/reviews \
  -H "Content-Type: application/json" \
  -d '{
    "company_name": "Empresa Demo",
    "simulator_id": "sim1",
    "rating": 5,
    "comment": "¡Excelente experiencia con el simulador!"
  }'
```

### Obtener todas las reseñas:

```bash
curl http://localhost:3000/api/reviews
```

### Obtener reseñas de un simulador específico:

```bash
curl http://localhost:3000/api/reviews?simulator_id=sim1
```

## 📊 Estructura de la Base de Datos

```sql
reviews
├── id (SERIAL PRIMARY KEY)
├── company_name (VARCHAR 255)
├── simulator_id (VARCHAR 100)
├── rating (INTEGER 1-5)
├── comment (TEXT)
├── visit_date (DATE)
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)
```

## 🔧 Solución de Problemas

### Error de conexión a PostgreSQL

- Verifica que PostgreSQL esté corriendo: `pg_isready`
- Verifica las credenciales en `.env`
- Asegúrate de que la base de datos existe

### Error CORS en el frontend

- Verifica que el backend esté corriendo en puerto 3000
- Revisa la configuración de CORS en `backend/server.js`

### Componentes no se muestran

- Verifica que `ng serve` esté corriendo sin errores
- Revisa la consola del navegador para errores
- Asegúrate de que las rutas estén configuradas correctamente

## 📝 Próximos Pasos

1. Personalizar el diseño según tu marca
2. Añadir más simuladores con IDs únicos
3. Implementar autenticación si es necesario
4. Configurar producción con variables de entorno apropiadas
5. Generar códigos QR para cada simulador
