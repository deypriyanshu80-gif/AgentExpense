import { tool } from '@langchain/core/tools';
import { z } from 'zod';
import mongoose from 'mongoose';
import Expense from '../models/Expense.js';
import User from '../models/User.js';

export const createExpenseTools = (userId) => {
  const addExpense = tool(
    async ({ amount, category, note, spentAt }) => {
      const expense = await Expense.create({
        userId,
        amount,
        category,
        note,
        spentAt: spentAt ? new Date(spentAt) : new Date(),
      });

      const user = await User.findById(userId);
      const expenses = await Expense.find({ userId });

      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      let rawTotal = 0;
      for (const exp of expenses) {
        if (new Date(exp.spentAt) >= startOfMonth) {
          rawTotal += exp.amount;
        }
      }

      const currentMonthSpent = Math.round(rawTotal * 100) / 100;
      const remaining = user
        ? Math.round((user.monthlyBudget - currentMonthSpent) * 100) / 100
        : null;

      return JSON.stringify({
        currentMonthSpent,
        remaining,
        expense,
      });
    },
    {
      name: 'add_expense',
      description: 'Log an expense whenever user mentions spending money',
      schema: z.object({
        amount: z.number().positive().describe('Expense amount in INR'),
        category: z
          .enum(['Food', 'Travel', 'Bills', 'Shopping', 'Academics', 'Entertainment', 'Other'])
          .describe('Expense category'),
        note: z.string().trim().min(1).describe('Short description of the expense'),
        spentAt: z
          .string()
          .optional()
          .describe('Optional ISO date string if a past date was mentioned'),
      }),
    }
  );

  const deleteLastExpenseTool = tool(
    async () => {
      const deletedExpense = await Expense.findOneAndDelete(
        { userId },
        {
          sort: {
            createdAt: -1,
            _id: -1,
          },
        }
      );

      if (!deletedExpense) {
        return 'no expenses left to delete';
      }

      return JSON.stringify({
        deletedExpense,
      });
    },
    {
      name: 'delete_last_expense',
      description:
        "Delete the user's most recently logged expense when they ask to undo or remove their last entry.",
      schema: z.object({}),
    }
  );

  const getSpendingSummaryTool = tool(
    async ({ category, days }) => {
      const match = {
        userId: new mongoose.Types.ObjectId(userId), // converts hex string to ObjectId for aggregate $match
      };

      if (category) {
        match.category = category;
      }

      if (days) {
        const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
        match.spentAt = { $gte: cutoff };
      }

      const results = await Expense.aggregate([
        { $match: match },
        {
          $group: {
            _id: '$category',
            totalSpent: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
      ]);

      let amt = 0;
      for (const group of results) {
        amt += group.totalSpent;
      }

      const totalAmt = Math.round(amt * 100) / 100;

      return JSON.stringify({
        breakdown: results,
        totalAmt,
        days: days || 'all-time',
      });
    },
    {
      name: 'get_spending_summary',
      description:
        'Get total spending grouped by category for a user, optionally filtered by a category and/or number of past days.',
      schema: z.object({
        category: z
          .enum(['Food', 'Travel', 'Bills', 'Shopping', 'Academics', 'Entertainment', 'Other'])
          .optional()
          .describe('Optional category to filter by'),
        days: z
          .number()
          .int()
          .positive()
          .optional()
          .describe('Optional number of past days to look back (e.g., 7 for last week, 30 for last month)'),
      }),
    }
  );

  return [addExpense, deleteLastExpenseTool, getSpendingSummaryTool];
};