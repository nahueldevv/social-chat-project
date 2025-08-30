import { sql } from '../database.js'

export class ChatModel {
  static async saveMessage({ senderId, receiverId, text }) {
    try {
      const [message] = await sql`
        INSERT INTO messages (sender_id, receiver_id, text)
        VALUES (${senderId}, ${receiverId}, ${text})
        RETURNING id, sender_id, receiver_id, text, created_at
      `
      return message
    } catch (err) {
      throw new Error('Error al guardar el mensaje')
    }
  }

  static async getConversation({ userId1, userId2 }) {
    try {
      console.log('userId1', userId1)
      console.log('userId2', userId2)
      const messages = await sql`
        SELECT 
          m.id,
          m.sender_id,
          m.receiver_id,
          m.text,
          m.created_at,
          u.username as sender_username
        FROM messages m
        JOIN users u ON m.sender_id = u.id
        WHERE (m.sender_id = ${userId1} AND m.receiver_id = ${userId2})
           OR (m.sender_id = ${userId2} AND m.receiver_id = ${userId1})
        ORDER BY m.created_at ASC
      `
      return messages
    } catch (err) {
      throw new Error('Error al obtener la conversación')
    }
  }

  static async getRecentConversations(userId) {
    try {
      const conversations = await sql`
        SELECT DISTINCT ON (other_user.id) 
          other_user.id,
          other_user.username,
          last_message.text as last_message,
          last_message.created_at as last_message_time
        FROM users other_user
        JOIN messages last_message ON (
          (last_message.sender_id = ${userId} AND last_message.receiver_id = other_user.id) OR
          (last_message.sender_id = other_user.id AND last_message.receiver_id = ${userId})
        )
        WHERE other_user.id != ${userId}
        ORDER BY other_user.id, last_message.created_at DESC
      `
      return conversations
    } catch (err) {
      throw new Error('Error al obtener conversaciones recientes')
    }
  }

  static async getUnreadCount(userId) {
    try {
      const [result] = await sql`
        SELECT COUNT(*) as count
        FROM messages 
        WHERE receiver_id = ${userId} AND read_at IS NULL
      `
      return result.count
    } catch (err) {
      throw new Error('Error al obtener mensajes no leídos')
    }
  }
}