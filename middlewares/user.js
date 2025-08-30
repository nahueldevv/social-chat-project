import jwt from 'jsonwebtoken'
import { JWT_SECRET } from '../config.js'

export const userMiddleware = (req, res, next) => {
  const token = req.cookies.access_token
  req.session = { user: null }

  if (token) {
    try {
      const data = jwt.verify(token, JWT_SECRET)
      req.session.user = data
    } catch (error) {
      // Token inválido, limpiar cookie
      res.clearCookie('access_token')
    }
  }

  next()
}