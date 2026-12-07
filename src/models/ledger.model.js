import mongoose from "mongoose";

const ledgerSchema = new mongoose.Schema({
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: [true, "Ledger must be assiciated with a account"],
        index: true,
        immutable: true
    },
    amount: {
        type: Number,
        required: [true, "Amount is required for ledger"],
        min: [0, "Amount must be greater than 0"],
        immutable: true,   
    },
    transaction: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Transaction',
        required: [true, "Ledger must be assiciated with a transaction"],
        index: true,
        immutable: true
    },
    type: {
        type: String,
        enum: {
            values: ["DEBIT", "CREDIT"],
            message: "type can be either DEBIT or CREDIT",
        },
        required: [true, "Type is required for ledger"],
        immutable: true
    }
})


function preventLedgetModification() {
    throw new Error("Ledger cannot be modified")
}

ledgerSchema.pre('findOneAndUpdate', preventLedgetModification);
ledgerSchema.pre('findOneAndDelete', preventLedgetModification);
ledgerSchema.pre('findOneAndReplace', preventLedgetModification);
ledgerSchema.pre('updateMany', preventLedgetModification);
ledgerSchema.pre('deleteMany', preventLedgetModification);
ledgerSchema.pre('updateOne', preventLedgetModification);
ledgerSchema.pre('deleteOne', preventLedgetModification);   
ledgerSchema.pre('remove', preventLedgetModification);



const ledgerModel = mongoose.model("Ledger", ledgerSchema)

export default ledgerModel
