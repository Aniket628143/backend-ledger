import transactionModel from "../models/transaction.model.js";
import ledgerModel from "../models/ledger.model.js";
import emailService from "../services/email.service.js";
import accountModel from "../models/account.model.js";
import mongoose from "mongoose";

/**
 * - Create a new Transaction
 * THE 10-STEP TRASFER FLOW
    * 1. Validate request  
    * 2. Validate idempotency Key
    * 3. Check Account Status
    * 4. Derive Sender balance from ledger
    * 5. Create transaction ("PENDING")
    * 6. Create DEBIT ledger entry
    * 7. Create CREDIT ledger entry
    * 8. Mark transaction COMPLETED
    * 9. Commit MongoDB session
    * 10. send Email notification
 */

async function createTransaction(req, res){
    
    /**
     * 1. Validate request
     */
    const {fromAccount, toAccount, amount, idempotencyKey} = req.body

    if(!fromAccount || !toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({
            message: "All fields are required"
        })
    }

    const fromUserAccount = await accountModel.findOne({
        _id: fromAccount,

    })

    const toUserAccount = await accountModel.findOne({
        _id: toAccount, 
    })

    if (!fromUserAccount || !toUserAccount) {
        return res.status(400).json({
            message: "Invalid fromAccount or toAccount"
        })
    }

    /**
     * 2. Valideate idenpotency key 
     */

    const isTransactionAlreadyExists = await transactionModel.findOne({
        idempotencyKey: idempotencyKey
    })

    if(isTransactionAlreadyExists){
        if(isTransactionAlreadyExists.status === "COMPLETED"){
            return res.status(200).json({
                message: 'Transaction already completed',
                transaction: isTransactionAlreadyExists
            })
        }

        if(isTransactionAlreadyExists.status === "PENDING"){
            return res.status(200).json({
                message: "Transaction is still processing"
            })
        }

        if(isTransactionAlreadyExists.status === "FAILED"){
            return res.status(500).json({
                message: "Transaction processing failed"
            })
        }

        if(isTransactionAlreadyExists.status === "REVERSED"){
            return res.status(500).json({
                message: "Transaction was reversed, please try again"
            })
        }
    }

    /**
     * 3. Check account status
     */

    if (fromUserAccount.status !== "ACTIVE" || toUserAccount.status !== "ACTIVE") {
        return res.status(400).json({
            message: "Both fromAccount and toAccount must be active to process transaction"
        })
    }

    /**
     * 4. Derive sender balance from ledger
     */

    const balance = await fromUserAccount.getBalance()

    if(balance < amount){
        return res.status(400).json({
            message: `Insufficient balance, Current balance is ${balance}, Requested amount is ${amount}`
        })
    }


    /**
     * 5. Create transaction ("PENDING")
     */

    let transaction;
    try {
    const session = await mongoose.startSession()
    session.startTransaction()

    transaction = (await transactionModel.create([{
        fromAccount,
        toAccount,
        amount,
        idempotencyKey,
        status: "PENDING"
    }], {session}))[0]

    const  debitLedgerEntry = await ledgerModel.create([{
        account: fromAccount,
        amount,
        transaction,
        type: "DEBIT"
    }], {session})   

    const creditLedgerEntry = await ledgerModel.create([{
        account: toAccount,
        amount,
        transaction,
        type: "CREDIT"
    }], {session})   

    await transactionModel.findOneAndUpdate(
        { _id: transaction._id}, 
        {status: "COMPLETED"}, 
        {session}
    )

    await session.commitTransaction()
    session.endSession()
    } catch (error) {
        return res.status(400).json({
            message: "Transaction is PENDING due to some issue, please try again after sometime"
        })
    }
    /**
    * 10. send Email notification
    */

    await emailService.sendTransactionEmail(req.user.mail, req.user.name, amount, toAccount, fromAccount)
    res.status(201).json({
        message: "Transaction created successfully",
        transaction
    })
}

async function createInitialFundsTransaction(req, res){
    const {toAccount, amount, idempotencyKey} = req.body

    if(!toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({
            message: "All fields are required"
        })
    }

    const toUserAccount = await accountModel.findOne({
        _id: toAccount, 
    })

    if (!toUserAccount) {
        return res.status(400).json({
            message: "Invalid toAccount"
        })
    }

    const fromUserAccount = await accountModel.findOne({
        user: req.user._id
    })

    if(!fromUserAccount){
        return res.status(400).json({
            message: "System user account not found"
        })
    }

    const session = await mongoose.startSession()
    session.startTransaction()

    const transaction = new transactionModel({
        fromAccount: fromUserAccount._id,
        toAccount,
        amount,
        idempotencyKey,
        status: "PENDING"
    })

    const debitLedgerEntry = await ledgerModel.create([{
        account: fromUserAccount._id,
        amount: amount,
        transaction: transaction._id,
        type: "DEBIT"
    }], {session})

    const creditLedgerEntry = await ledgerModel.create([{
        account: toAccount,
        amount: amount,
        transaction: transaction._id,
        type: "CREDIT"
    }], {session})

    transaction.status = "COMPLETED"
    await transaction.save({session})

    await session.commitTransaction()
    session.endSession()

    return res.status(201).json({
        message: "Initial funds trasaction completed successfully",
        transaction: transaction
    })

}

export default {
    createTransaction,
    createInitialFundsTransaction
}