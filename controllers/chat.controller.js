import { ChatModel } from '../models/chat.model.js'

export class ChatController {
  constructor({ chatModel }) {
    this.chatModel = chatModel
  }

  getConversation = async (req, res) => {
    try {
      const { userId } = req.params
      const currentUserId = req.session.user.id

      if (!userId || userId === currentUserId) {
        return res.status(400).json({
          success: false,
          error: 'ID de usuario inválido'
        })
      }

      const messages = await this.chatModel.getConversation({
        userId1: currentUserId,
        userId2: userId
      })

      res.json({
        success: true,
        messages
      })
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      })
    }
  }

  getRecentConversations = async (req, res) => {
    try {
      const currentUserId = req.session.user.id
      const conversations = await this.chatModel.getRecentConversations(currentUserId)

      res.json({
        success: true,
        conversations
      })
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      })
    }
  }

  getUnreadCount = async (req, res) => {
    try {
      const currentUserId = req.session.user.id
      const count = await this.chatModel.getUnreadCount(currentUserId)

      res.json({
        success: true,
        count
      })
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      })
    }
  }
}
