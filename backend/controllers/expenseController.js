
import Expense from "../models/Expense.js";

// 1. ADD EXPENSE
export const addExpense = async (req, res) => {
    try {
        const { amount, category, date, note, type = "expense" } = req.body;

        if (!amount || !category) {
            return res.status(400).json({
                message: "Amount and category are required"
            });
        }

        if (Number(amount) <= 0) {
            return res.status(400).json({
                message: "Amount must be greater than zero"
            });
        }

        const expense = await Expense.create({
            userId: req.user.id,
            amount,
            category,
            date,
            note,
            type
        });

        res.status(201).json({
            message: "Expense added successfully",
            expense
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to add expense",
            error: error.message
        });
    }
};


// 2. VIEW ALL EXPENSES
export const getExpenses = async (req, res) => {
    try {
        const expenses = await Expense.find({
            userId: req.user.id
        }).sort({ date: -1 });

        res.status(200).json({
            count: expenses.length,
            expenses
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch expenses",
            error: error.message
        });
    }
};


// 3. UPDATE EXPENSE
export const updateExpense = async (req, res) => {
    try {
        const { amount, category, date, note, type } = req.body;

        if (
            amount !== undefined &&
            (!Number.isFinite(Number(amount)) || Number(amount) <= 0)
        ) {
            return res.status(400).json({
                message: "Amount must be greater than zero"
            });
        }

        const expense = await Expense.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.id
            },
            { amount, category, date, note, type },
            { new: true, runValidators: true }
        );

        if (!expense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.status(200).json({
            message: "Expense updated successfully",
            expense
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update expense",
            error: error.message
        });
    }
};


// 4. DELETE EXPENSE
export const deleteExpense = async (req, res) => {
    try {
        const expense = await Expense.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!expense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.status(200).json({
            message: "Expense deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete expense",
            error: error.message
        });
    }
};

// 5. DASHBOARD SUMMARY
export const getExpenseSummary = async (req, res) => {
    try {
        const userId = req.user.id;

        // Get all expenses of logged-in user
        const expenses = await Expense.find({ userId });

        const income = expenses
            .filter(expense => expense.type === "income")
            .reduce((total, expense) => total + expense.amount, 0);
        const totalSpent = expenses
            .filter(expense => expense.type !== "income")
            .reduce((total, expense) => total + expense.amount, 0);
        const now = new Date();
        const monthlyExpenses = expenses.filter(expense => {
            const expenseDate = new Date(expense.date);
            return expenseDate.getMonth() === now.getMonth() &&
                   expenseDate.getFullYear() === now.getFullYear();
        });
        const monthlySpent = monthlyExpenses
            .filter(expense => expense.type !== "income")
            .reduce((total, expense) => total + expense.amount, 0);
        const categorySpending = {};
        expenses.filter(expense => expense.type !== "income").forEach(expense => {
            categorySpending[expense.category] =
                (categorySpending[expense.category] || 0) + expense.amount;
        });
        const monthlySpending = {};
        expenses.filter(expense => expense.type !== "income").forEach(expense => {
            const date = new Date(expense.date);
            const month = date.toLocaleString("en-US", { month: "short", year: "numeric" });
            monthlySpending[month] = (monthlySpending[month] || 0) + expense.amount;
        });

        res.status(200).json({
            totalSpent,
            totalIncome: income,
            balance: income - totalSpent,
            monthlySpent,
            totalExpenses: expenses.length,
            categorySpending,
            monthlySpending
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch dashboard summary",
            error: error.message
        });
    }
};
