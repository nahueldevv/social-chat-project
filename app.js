import express from 'express'
import cookieParser from 'cookie-parser'
import 'dotenv/config'

import { userMiddleware } from './middlewares/user.js'
import { createUserRouter } from './routes/user.routes.js'
import { createChatRouter } from './routes/chat.routes.js'
import { UserModel } from './models/user.model.js'
import { ChatModel } from './models/chat.model.js'

export const createApp = ({ userModel, chatModel }) => {
  const app = express()

  // Configuración de vistas
  app.set('view engine', 'ejs')
  app.set('views', './views')

  // Middlewares
  app.use(express.json())
  app.use(express.urlencoded({ extended: true }))
  app.use(cookieParser())
  app.use(express.static('public'))

  // Middleware de usuario (debe ir antes de las rutas)
  app.use('/', userMiddleware)

  // Rutas de la API
  app.use('/api/user', createUserRouter({ userModel }))
  app.use('/api/chat', createChatRouter({ chatModel }))

  // Rutas de vistas
  app.use('/chat', createChatRouter({ chatModel }))

  // Ruta principal
  app.get('/', (req, res) => {
    const { user } = req.session
    if (user) {
      return res.redirect('/chat')
    }
    res.render('index', { 
      user: null,
      title: 'Social Chat - Login'
    })
  })

  // Ruta de logout (redirige a home)
  app.get('/logout', (req, res) => {
    res.clearCookie('access_token')
    res.redirect('/')
  })

  // Manejo de errores 404 - usar app.all en lugar de app.get
  app.all('*', (req, res) => {
    res.status(404).render('404', { 
      title: 'Página no encontrada',
      user: req.session.user
    })
  })

  return app
}
