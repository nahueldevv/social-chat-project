import cookie from "cookie"
import jwt from "jsonwebtoken"
import { JWT_SECRET } from "../config.js"

export const socketMiddleware = (socket, next) => {
  const rawCookie = socket.handshake.headers.cookie
  
  if (!rawCookie) {
    return next(new Error('No se encontró cookie de autenticación'))
  }

  const cookies = cookie.parse(rawCookie)
  const token = cookies.access_token // Cambiado de 'token' a 'access_token'

  if (!token) {
    return next(new Error('No se encontró token de autenticación'))
  }

  try {
    const user = jwt.verify(token, JWT_SECRET)
    socket.user = user
    next()
  } catch (err) {
    next(new Error('Token de autenticación inválido'))
  }
}