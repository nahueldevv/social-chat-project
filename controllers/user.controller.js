import jwt from 'jsonwebtoken'
import { validateUser } from '../schemas/user.schema.js'
import { JWT_SECRET } from '../config.js'

export class UserController {
  constructor({ userModel }) {
    this.userModel = userModel
  }

  login = async (req, res) => {
    const result = validateUser(req.body)

    if (!result.success) {
      return res.status(400).json({ error: result.error.message })
    }

    try {
      const user = await this.userModel.login(result.data)
      const token = jwt.sign(user, JWT_SECRET, { 
        expiresIn: '24h' 
      })
      
      res.cookie('access_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 1000 * 60 * 60 * 24, // 24 horas
      })
      .json({ 
        success: true,
        message: 'Login exitoso',
        user: {
          id: user.id,
          username: user.username
        }
      })
    } catch (error) {
      res.status(400).json({ 
        success: false,
        error: error.message 
      })
    }
  }

  register = async (req, res) => {
    const result = validateUser(req.body)

    if (!result.success) {
      return res.status(400).json({ 
        success: false,
        error: result.error.message 
      })
    }

    try {
      const user = await this.userModel.create(result.data)
      res.status(201).json({ 
        success: true,
        message: 'Usuario registrado exitosamente',
        user: {
          id: user.id,
          username: user.username
        }
      })
    } catch (error) {
      res.status(400).json({ 
        success: false,
        error: error.message 
      })
    }
  }

  logout = (req, res) => {
    res
      .clearCookie('access_token')
      .json({ 
        success: true,
        message: 'Sesión cerrada exitosamente' 
      })
  }

  searchByUsername = async (req, res) => {
    const q = String(req.query.q ?? '').trim()
    if (!q) {
      return res.status(400).json({ 
        success: false,
        error: 'El parámetro de búsqueda es requerido' 
      })
    }

    try {
      const users = await this.userModel.searchByUsername(q, req.session?.user?.id)
      res.json({ 
        success: true,
        users 
      })
    } catch (error) {
      res.status(500).json({ 
        success: false,
        error: error.message 
      })
    }
  }

  getAllUsers = async (req, res) => {
    try {
      const users = await this.userModel.getAllUsers(req.session?.user?.id)
      res.json({ 
        success: true,
        users 
      })
    } catch (error) {
      res.status(500).json({ 
        success: false,
        error: error.message 
      })
    }
  }

  getProfile = async (req, res) => {
    try {
      const user = await this.userModel.findById(req.session.user.id)
      if (!user) {
        return res.status(404).json({ 
          success: false,
          error: 'Usuario no encontrado' 
        })
      }
      res.json({ 
        success: true,
        user 
      })
    } catch (error) {
      res.status(500).json({ 
        success: false,
        error: error.message 
      })
    }
  }
}