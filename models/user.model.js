import bcrypt from 'bcrypt'
import { SALT_ROUNDS } from '../config.js'
import { sql } from '../database.js'

export class UserModel {
  static async create({ username, password }) {
    try {
      const hashedPassword = await bcrypt.hash(password, Number(SALT_ROUNDS))
      const [user] = await sql`
        INSERT INTO users (username, password)
        VALUES (${username}, ${hashedPassword})
        RETURNING id, username, created_at
      `
      return user
    } catch (err) {
      if (err.code === '23505') { // Unique violation
        throw new Error('El nombre de usuario ya existe')
      }
      throw new Error('Error al crear el usuario' + err.message)
    }
  }

  static async login({ username, password }) {
    try {
      const [user] = await sql`
        SELECT * FROM users WHERE username = ${username}
      `

      if (!user) {
        throw new Error('El nombre de usuario no existe')
      }

      const isPasswordValid = await bcrypt.compare(password, user.password)
      if (!isPasswordValid) {
        throw new Error('Contraseña incorrecta')
      }

      const { password: _p, ...publicUser } = user
      return publicUser
    } catch (err) {
      throw err
    }
  }

  static async findById(id) {
    try {
      const [user] = await sql`
        SELECT id, username, created_at FROM users WHERE id = ${id}
      `
      return user || null
    } catch (err) {
      throw new Error('Error al buscar el usuario')
    }
  }

  static async searchByUsername(query, excludeUserId = null) {
    try {
      let sqlQuery = sql`
        SELECT id, username, created_at 
        FROM users 
        WHERE username ILIKE ${`%${query}%`}
      `
      
      if (excludeUserId) {
        sqlQuery = sql`
          SELECT id, username, created_at 
          FROM users 
          WHERE username ILIKE ${`%${query}%`} AND id != ${excludeUserId}
        `
      }
      
      const users = await sqlQuery
      return users
    } catch (err) {
      throw new Error('Error al buscar usuarios')
    }
  }

  static async getAllUsers(excludeUserId = null) {
    try {
      let sqlQuery = sql`
        SELECT id, username, created_at FROM users
      `
      
      if (excludeUserId) {
        sqlQuery = sql`
          SELECT id, username, created_at FROM users WHERE id != ${excludeUserId}
        `
      }
      
      const users = await sqlQuery
      return users
    } catch (err) {
      throw new Error('Error al obtener usuarios')
    }
  }
}