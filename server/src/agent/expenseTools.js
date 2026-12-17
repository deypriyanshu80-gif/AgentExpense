//BRIDGE BETWEEN GEMINI AND MONGODB
import { StringOutputParser } from "@langchain/core/output_parsers";
import { PromptTemplate } from "@langchain/core/prompts";
import { tool } from "@langchain/core/tools";
import {z} from "zod";
import Expense from "../models/Expense.js";
import mongoose from 'mongoose';
import User from "../models/User.js";
export const CreateExpenseTools=(userId)=>{
    const addExpense=tool(
async({amount,category,note,spentAt})=>{
const expense =Expense.create({
    userId,
    amount,
    category,
    note,
    spentAt:spentAt?Date.now(spentAt):Date.now()
})
// now going to take care of the amount ,,, it will get added to the current monthly spent , and get subtracted from remaining budget
const expenses=await Expense.find({userId});
const now=Date.now();
const startOfMonth=new Date(now.getFullYear(),now.getFullMonth(),1);
let total=0;
for(const exp of expenses)
{
    if(new Date(exp.spentAt)>=startOfMonth)
    total+=exp.amount;
}
const currentMonthSpent=Math.round(rawTotal*100)/100;
const remaining=user.monthlyBudget-currentMonthSpent;
return JSON.stringify({
    currentMonthSpent,
    remaining,
    expense,
    
});
},
{
    name:'add_expense',
    description:"Log an expense whenever user mentions spending money",
    schema:z.object({
        amount:z.number().positive().describe('Expense amount in INR'),
        category:z.enum(['Food', 'Travel', 'Bills', 'Shopping', 'Academics', 'Entertainment', 'Other'])
                .describe('Expense category'),
                note:z.string().trim().min(1).describe('Short description of the expense'),
                spentAt:z.string().optional().describe('Optional ISO date string if a past date was mentioned'),
                
    })
}
    )
return [addExpense,deleteLastExpenseTool,getSpendingSummaryTool];   //meant to be done this way
}
//tool to delte last expense(can be asked to the agent)
const deleteLastExpenseTool=tool(
    async()=>{
        const deletedExpense=await Expense.findOneAndDelete({userId},{sort:
            {
                createdAt:-1,
                _id:-1,
            }
          })
        if(!deletedExpense)
        {
            return "no expenses left to delete";

        }
        return JSON.stringify({
            deletedExpense,
        })
    },
    {
    name:'delete_last_expense',
    description:"Delete the user\'s most recently logged expense when they ask to undo or remove their last entry.",
    schema:z.object({}),
})
//tool if the user asks to bring his total spendings on a week or any day(range of days) in diff categories(food,travel etc..)
const getSpendingSummaryTool=tool(
    async(category,days)=>{
        const match={
            userId:new mongoose.Types.ObjectId(userId),  //converts mongoose object to string 
        }
        if(category)
        {
            match.category=category;
        }
        if(days)
        {
            const cutoff=new Date(Date.now()-days*24*60*60*1000)    //days to ms
            match.spentAt={$gte:cutoff}; //greater than and equal to cutoff
        }
        const results=await Expense.aggregate([
            {$match:match},
            {$group:
                {
                    _id:'$category',
                    totalSpent:{$sum:'$amount'},
                    count:{$sum:1},
                }
            }
        ])
        let amt=0;
        for(const group of results)
        {
            amt+=group.totalSpent;
        }
        const totalAmt=Math.round(amt*100)/100;
        return JSON.stringify({
            breakdown:results,
            totalAmt,
            days:days||'all-time', //if days wasnt passed then gemini will understand that it has to give all time data
        })

    },
    {
        name:'get_spending_summary',
        description:'Get total spending grouped by category for a user, optionally filtered by a category and/or number of past days.',
        schema:z.object({
            //category,days
            category:z.enum(['Food', 'Travel', 'Bills', 'Shopping', 'Academics', 'Entertainment', 'Other']).optional().describe('Optional category to filter by'),
            days:z.number().int().positive().optional().describe('Optional number of past days to look back (e.g., 7 for last week, 30 for last month')
    })
    }
)