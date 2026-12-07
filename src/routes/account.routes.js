import express from "express";
import authMiddlesware from "../middlewares/auth.middlesware.js";
import accountController from "../controllers/account.controller.js";

const router = express.Router();


/** 
 * - POST /api/accounts/
 * - Create a new account
 * - Protected Route
 */
router.post('/', authMiddlesware.authMiddleware, accountController.createAccountController);

/**
 * - GET /api/accounts/
 * - Get all accounts of the logged in user
 * - Protected Route
 */
router.get("/", authMiddlesware.authMiddleware, accountController.getUserAccountsController)

/**
 * - GET /api/accounts/balance/:accountID
 */
router.get("/balance/:accountID", authMiddlesware.authMiddleware, accountController.getAccountBalanceController)

export default router