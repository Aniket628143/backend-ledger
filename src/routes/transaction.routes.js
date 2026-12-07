import express from "express";
import authMiddlesware from "../middlewares/auth.middlesware.js";
import transactionController from "../controllers/transaction.controller.js";


const transactionRoutes = express.Router();

/**
 * - POST /api/transactions/
 * - Create a new transaction
 */
transactionRoutes.post('/', authMiddlesware.authMiddleware, transactionController.createTransaction);


/**
 * - POST /api/transactions/system/initial-funds
 * - Create initial funds transaction from system user
 */

transactionRoutes.post('/system/initial-funds', authMiddlesware.authSystemUserMiddleware, transactionController.createInitialFundsTransaction);


export default transactionRoutes