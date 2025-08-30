import { createApp } from "./app.js"
import { UserModel } from "./models/user.model.js"
import { ChatModel } from "./models/chat.model.js"
import { Server as SocketIOServer } from "socket.io"
import { socketMiddleware } from "./middlewares/socket.js"
import { registerChatHandler } from "./sockets/chat.socket.js"
import { initDatabase } from "./database.js"

import { createServer } from "node:http"
import { PORT } from './config.js'

async function startServer() {
  try {
    // Inicializar base de datos
    await initDatabase()
    console.log('✅ Base de datos conectada')

    // Crear aplicación Express
    const app = createApp({ 
      userModel: UserModel,
      chatModel: ChatModel
    })
    
    const server = createServer(app)
    
    // Configurar Socket.IO
    const io = new SocketIOServer(server, {
      cors: { 
        origin: '*', 
        credentials: true 
      }
    })

    // Aplicar middleware de autenticación a Socket.IO
    io.use(socketMiddleware)

    // Registrar manejadores de chat
    registerChatHandler(io)

    // Iniciar servidor
    server.listen(PORT, () => {
      console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`)
      console.log(`📱 Chat social listo para usar`)
    })

  } catch (error) {
    console.error('❌ Error iniciando el servidor:', error.message)
    process.exit(1)
  }
}

startServer()
