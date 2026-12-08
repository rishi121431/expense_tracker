

import express from "express";

import {
    addExpense,
    getExpenses,
    updateExpense,
    deleteExpense,
    getExpenseSummary
} from "../controllers/expenseController.js";

import authMiddleware from "../middleware/authMiddleware.js";

// Create router FIRST
const router = express.Router();

// Authentication middleware
router.use(authMiddleware);

// Dashboard summary
router.get("/summary", getExpenseSummary);

// Expense CRUD
router.post("/", addExpense);
router.get("/", getExpenses);
router.put("/:id", updateExpense);
router.delete("/:id", deleteExpense);

export default router;
