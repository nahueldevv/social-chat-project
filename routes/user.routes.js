
import { Router } from "express"
import { UserController } from "../controllers/user.controller.js"
import { requireAuth, requireAuthJSON } from "../middlewares/requireAuth.middleware.js"

export const createUserRouter = ({ userModel }) => {
  const userRouter = Router()
  const userController = new UserController({ userModel })

  // Rutas públicas (sin autenticación)
  userRouter.post('/login', userController.login)
  userRouter.post('/register', userController.register)
  userRouter.post('/logout', userController.logout)

  // Rutas protegidas (con autenticación)
  userRouter.get('/profile', requireAuthJSON, userController.getProfile)
  userRouter.get('/search', requireAuthJSON, userController.searchByUsername)
  userRouter.get('/all', requireAuthJSON, userController.getAllUsers)

  return userRouter
}