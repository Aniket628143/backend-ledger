import express from 'express'
import authController from '../controllers/auth.controller.js'

const router = express.Router()

/** POST /api/auth/register */
router.post('/register', authController.userRegistrationController)

/** POST /api/auth/login */
router.post('/login', authController.userLoginController)

/** POST /api/auth/logout */
router.post('/logout', authController.userLogoutController)

export default router