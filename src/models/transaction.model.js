import mongoose from "mongoose";


const transactionSchema = new mongoose.Schema({
    fromAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: [true, "Transaction must have a from account"],
        index: true
    },
    toAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: [true, "Transaction must have a to account"],
        index: true
    },
    status: {
        type: String,
        enum:{
            values: ["PENDING", "COMPLETED", "FAILED", "REVERSED"],
            message: "status can be either PENDING, COMPLETED, FAILED or REVERSED"
        },
        default: "PENDING"
    },
    amount :{
        type: Number,
        required: [true, "Amount is required for transaction"],
        min: [0, "Amount must be greater than 0"]   
    },
    idempotencyKey: {
        type: String,
        required: [true, "Idempotency key is required for transaction"],
        unique: [true, "Idempotency key must be unique"],
        index: true
    }   
}, {
    timestamps: true
})

const transactionModel = mongoose.model("Transaction", transactionSchema)

export default transactionModel
