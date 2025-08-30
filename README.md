# 💬 Social Chat - Aplicación de Chat en Tiempo Real

Una aplicación de chat social completa construida con Node.js, Express, Socket.IO y PostgreSQL, que permite a los usuarios registrarse, buscar otros usuarios y chatear en tiempo real.

## 🚀 Características

- **Autenticación JWT** con cookies httpOnly seguras
- **Registro y login** de usuarios
- **Búsqueda de usuarios** en tiempo real
- **Chat privado 1:1** con Socket.IO
- **Persistencia de mensajes** en PostgreSQL
- **Historial de conversaciones** completo
- **Indicador de escritura** en tiempo real
- **Diseño responsive** para móvil y desktop
- **Arquitectura MVC** bien organizada
- **API REST** separada de las vistas

## 🛠️ Tecnologías Utilizadas

- **Backend**: Node.js, Express.js
- **Base de Datos**: PostgreSQL
- **Tiempo Real**: Socket.IO
- **Autenticación**: JWT + Cookies httpOnly
- **Frontend**: EJS (templates), CSS3, JavaScript ES6+
- **Validación**: Zod
- **Hashing**: bcrypt
- **Base de Datos**: postgres (driver)

## 📋 Requisitos Previos

- Node.js 16+ 
- PostgreSQL 12+
- npm o yarn

## 🚀 Instalación

### 1. Clonar el repositorio
```bash
git clone <url-del-repositorio>
cd social-chat-project
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar base de datos
```bash
# Crear base de datos PostgreSQL
createdb social_chat_db

# O usar psql
psql -U postgres
CREATE DATABASE social_chat_db;
```

### 4. Configurar variables de entorno
Crear un archivo `.env` en la raíz del proyecto:

```env
# Configuración del servidor
PORT=4000
NODE_ENV=development

# Configuración de JWT
JWT_SECRET=tu-clave-secreta-muy-larga-y-segura-aqui
SALT_ROUNDS=10

# Configuración de la base de datos PostgreSQL
DATABASE_URL=postgresql://usuario:contraseña@localhost:5432/social_chat_db

# O configuración individual
DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=tu_contraseña
DB_PORT=5432
DB_NAME=social_chat_db
```

### 5. Ejecutar el servidor
```bash
# Desarrollo (con auto-reload)
npm run dev

# Producción
npm start
```

El servidor estará disponible en `http://localhost:4000`

## 🏗️ Estructura del Proyecto

```
social-chat-project/
├── app.js                 # Configuración principal de Express
├── server.js             # Punto de entrada del servidor
├── config.js             # Configuración de variables de entorno
├── database.js           # Configuración y conexión a PostgreSQL
├── package.json          # Dependencias del proyecto
├── .env                  # Variables de entorno (crear)
├── middlewares/          # Middlewares de Express
│   ├── user.js          # Middleware de usuario
│   ├── requireAuth.middleware.js  # Autenticación requerida
│   └── socket.js        # Middleware de Socket.IO
├── models/               # Modelos de datos
│   ├── user.model.js    # Modelo de usuario
│   └── chat.model.js    # Modelo de chat
├── controllers/          # Controladores
│   ├── user.controller.js # Controlador de usuario
│   └── chat.controller.js # Controlador de chat
├── routes/               # Rutas de la aplicación
│   ├── user.routes.js   # Rutas de usuario
│   └── chat.routes.js   # Rutas de chat
├── sockets/              # Lógica de Socket.IO
│   └── chat.socket.js   # Manejadores de chat
├── schemas/              # Esquemas de validación
│   └── user.schema.js   # Esquema de validación de usuario
└── views/                # Vistas EJS
    ├── index.ejs         # Página de login/registro
    ├── chat.ejs          # Interfaz de chat
    └── 404.ejs           # Página de error
```

## 🔐 API Endpoints

### Usuarios
- `POST /api/user/register` - Registrar nuevo usuario
- `POST /api/user/login` - Iniciar sesión
- `POST /api/user/logout` - Cerrar sesión
- `GET /api/user/profile` - Obtener perfil del usuario
- `GET /api/user/search?q=query` - Buscar usuarios
- `GET /api/user/all` - Obtener todos los usuarios

### Chat
- `GET /api/chat/conversation/:userId` - Obtener conversación
- `GET /api/chat/conversations` - Obtener conversaciones recientes
- `GET /api/chat/unread` - Obtener mensajes no leídos

### Vistas
- `GET /` - Página de login/registro
- `GET /chat` - Interfaz de chat (requiere autenticación)

## 💬 Eventos de Socket.IO

### Cliente → Servidor
- `chat:sendMessage` - Enviar mensaje
- `chat:typing` - Indicar escritura

### Servidor → Cliente
- `chat:newMessage` - Nuevo mensaje recibido
- `chat:messageSent` - Confirmación de mensaje enviado
- `chat:error` - Error en el chat
- `user:typing` - Usuario escribiendo
- `user:online` - Usuario conectado
- `user:offline` - Usuario desconectado

## 🎨 Características de la UI

- **Diseño moderno** con gradientes y sombras
- **Responsive design** para móvil y desktop
- **Sidebar** con lista de usuarios y búsqueda
- **Chat principal** con burbujas de mensaje
- **Indicadores visuales** de estado online/offline
- **Búsqueda en tiempo real** de usuarios
- **Navegación intuitiva** entre conversaciones

## 🔒 Seguridad

- **JWT tokens** almacenados en cookies httpOnly
- **Validación de entrada** con Zod
- **Hashing de contraseñas** con bcrypt
- **Middleware de autenticación** para rutas protegidas
- **Sanitización** de datos de entrada
- **CORS configurado** para desarrollo

## 🚀 Funcionalidades del Chat

1. **Registro y Login**: Sistema completo de autenticación
2. **Búsqueda de Usuarios**: Buscar usuarios por nombre
3. **Chat Privado**: Conversaciones 1:1 en tiempo real
4. **Historial**: Carga automática de mensajes anteriores
5. **Indicador de Escritura**: Ver cuando alguien está escribiendo
6. **Notificaciones**: Mensajes de error y éxito
7. **Responsive**: Funciona en móvil y desktop

## 🧪 Pruebas

Para probar la aplicación:

1. **Registra dos usuarios** diferentes
2. **Inicia sesión** con uno de ellos
3. **Busca al otro usuario** en la barra lateral
4. **Selecciona el usuario** para iniciar chat
5. **Envía mensajes** y verifica que lleguen en tiempo real
6. **Abre otra pestaña** con el otro usuario para probar chat bidireccional

## 🐛 Solución de Problemas

### Error de conexión a la base de datos
- Verificar que PostgreSQL esté ejecutándose
- Comprobar credenciales en `.env`
- Verificar que la base de datos exista

### Socket.IO no conecta
- Verificar que el servidor esté ejecutándose
- Comprobar que las cookies se estén enviando
- Revisar la consola del navegador para errores

### Usuarios no aparecen
- Verificar que haya usuarios registrados
- Comprobar permisos de la base de datos
- Revisar logs del servidor

## 📝 Licencia

Este proyecto está bajo la Licencia ISC.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

## 📞 Soporte

Si tienes problemas o preguntas:

1. Revisa la documentación
2. Busca en los issues existentes
3. Crea un nuevo issue con detalles del problema

---

**¡Disfruta chateando! 🎉**
