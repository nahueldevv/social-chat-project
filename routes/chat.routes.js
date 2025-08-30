import { Router } from "express"
import { requireAuth, requireAuthJSON } from "../middlewares/requireAuth.middleware.js"
import { ChatController } from "../controllers/chat.controller.js"
import { ChatModel } from "../models/chat.model.js"

export const createChatRouter = ({ chatModel }) => {
  const chatRouter = Router()
  const chatController = new ChatController({ chatModel })

  // Rutas de la API (JSON)
  chatRouter.get("/conversation/:userId", requireAuthJSON, chatController.getConversation)
  chatRouter.get("/conversations", requireAuthJSON, chatController.getRecentConversations)
  chatRouter.get("/unread", requireAuthJSON, chatController.getUnreadCount)

  // Ruta de la vista del chat
  chatRouter.get("/", requireAuth, (req, res) => {
    res.render('chat', { 
      user: req.session.user,
      title: 'Chat Social'
    })
  })

  return chatRouter
}
