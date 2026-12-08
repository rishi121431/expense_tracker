import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true, min: 0.01 },
    category: { type: String, required: true, trim: true },
    date: { type: Date, default: Date.now },
    note: { type: String, trim: true },
    // "income" is supported so the supplied frontend can calculate a real balance.
    type: { type: String, enum: ["income", "expense"], default: "expense" }
  },
  { timestamps: true }
);

const Expense = mongoose.model("Expense", expenseSchema);
export default Expense;
