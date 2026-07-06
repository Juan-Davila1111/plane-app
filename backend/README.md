# Plane App Backend

Backend profesional para la aplicación de planeación con Node.js, Express, MongoDB y TypeScript.

## Tecnologías

- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- JWT
- Bcrypt
- Zod (validaciones)
- Helmet
- CORS
- Rate Limiting
- Multer (carga de archivos)
- ExcelJS (importación de Excel)
- Swagger (documentación)
- Docker

## Estructura del proyecto

```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts
│   │   └── swagger.ts
│   ├── controllers/
│   │   ├── authController.ts
│   │   ├── userController.ts
│   │   ├── responsableController.ts
│   │   ├── temaController.ts
│   │   ├── reunionController.ts
│   │   └── importController.ts
│   ├── middlewares/
│   │   ├── authMiddleware.ts
│   │   ├── errorMiddleware.ts
│   │   └── rateLimit.ts
│   ├── models/
│   │   ├── User.ts
│   │   ├── Responsable.ts
│   │   ├── Tema.ts
│   │   └── Reunion.ts
│   ├── repositories/
│   │   ├── UserRepository.ts
│   │   ├── ResponsableRepository.ts
│   │   ├── TemaRepository.ts
│   │   └── ReunionRepository.ts
│   ├── routes/
│   │   ├── authRoutes.ts
│   │   ├── userRoutes.ts
│   │   ├── responsableRoutes.ts
│   │   ├── temaRoutes.ts
│   │   ├── reunionRoutes.ts
│   │   └── importRoutes.ts
│   ├── services/
│   │   ├── AuthService.ts
│   │   ├── UserService.ts
│   │   ├── ResponsableService.ts
│   │   ├── TemaService.ts
│   │   ├── ReunionService.ts
│   │   └── ImportService.ts
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   ├── validators/
│   │   └── index.ts
│   ├── uploads/
│   ├── app.ts
│   └── server.ts
├── .env
├── .env.example
├── docker-compose.yml
├── Dockerfile
├── package.json
└── tsconfig.json
```

## Instalación y uso

### Sin Docker

1. Instalar dependencias
```bash
npm install
```

2. Configurar variables de entorno (copiar .env.example a .env y modificar)
```bash
cp .env.example .env
```

3. Iniciar MongoDB localmente

4. Ejecutar en desarrollo
```bash
npm run dev
```

5. Compilar para producción
```bash
npm run build
npm start
```

### Con Docker

```bash
docker-compose up -d
```

## Documentación API

La documentación Swagger está disponible en:
`http://localhost:5000/api-docs`

## Endpoints principales

- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/profile` - Obtener perfil
- `GET /api/temas` - Obtener temas (con filtros y paginación)
- `GET /api/temas/search?q=...` - Buscar temas
- `GET /api/temas/stats` - Estadísticas
- `POST /api/excel/import` - Importar Excel

## Roles de usuario

- **Administrador**: Acceso completo
- **Responsable**: Editar registros asignados
- **Usuario**: Solo consultar información
