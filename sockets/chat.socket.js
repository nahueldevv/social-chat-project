import { ChatModel } from '../models/chat.model.js'

const onlineUsers = new Map()

export function registerChatHandler(io) {
  io.on('connection', (socket) => {
    const userId = socket.user.id
    const username = socket.user.username

    console.log(`🔌 Usuario conectado: ${username} (ID: ${userId})`)

    // Agregar usuario a la lista de usuarios online
    if (!onlineUsers.has(userId)) {
      onlineUsers.set(userId, new Set())
    }
    onlineUsers.get(userId).add(socket.id)

    // Notificar a otros usuarios que este usuario está online
    socket.broadcast.emit('user:online', { userId, username })

    // Manejar envío de mensajes
    socket.on('chat:sendMessage', async ({ to, text }) => {
      if (!to || !text || !text.trim()) {
        socket.emit('chat:error', { message: 'Mensaje o destinatario inválido' })
        return
      }

      try {
        // Guardar mensaje en la base de datos
        const message = await ChatModel.saveMessage({
          senderId: userId,
          receiverId: to,
          text: text.trim()
        })

        const messageData = {
          id: message.id,
          sender_id: message.sender_id,
          receiver_id: message.receiver_id,
          text: message.text,
          created_at: message.created_at,
          sender_username: username
        }

        // Enviar confirmación al emisor
        socket.emit('chat:messageSent', messageData)

        // Enviar mensaje al destinatario si está online
        const receiverSockets = onlineUsers.get(to)
        if (receiverSockets) {
          for (const receiverSocketId of receiverSockets) {
            io.to(receiverSocketId).emit('chat:newMessage', messageData)
          }
        }
      } catch (error) {
        console.error('Error enviando mensaje:', error)
        socket.emit('chat:error', { message: 'Error al enviar el mensaje' })
      }
    })

    // Manejar escritura en tiempo real
    socket.on('chat:typing', ({ to, isTyping }) => {
      const receiverSockets = onlineUsers.get(to)
      if (receiverSockets) {
        for (const receiverSocketId of receiverSockets) {
          io.to(receiverSocketId).emit('chat:userTyping', {
            userId,
            username,
            isTyping
          })
        }
      }
    })

    // Manejar desconexión
    socket.on('disconnect', () => {
      console.log(`🔌 Usuario desconectado: ${username} (ID: ${userId})`)
      
      const userSockets = onlineUsers.get(userId)
      if (userSockets) {
        userSockets.delete(socket.id)
        if (userSockets.size === 0) {
          onlineUsers.delete(userId)
          // Notificar a otros usuarios que este usuario está offline
          socket.broadcast.emit('user:offline', { userId, username })
        }
      }
    })
  })

  // Función para obtener usuarios online
  io.getOnlineUsers = () => {
    const online = []
    for (const [userId, sockets] of onlineUsers.entries()) {
      if (sockets.size > 0) {
        online.push(userId)
      }
    }
    return online
  }
}