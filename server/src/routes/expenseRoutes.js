import express from 'express';
import mongoose from 'mongoose';
import Expense from '../models/Expense.js'; 
import User from '../models/User.js';       
import authenticate from '../middleware/auth.js';
const router=express.Router();
router.use(authenticate);


router.get('/',async(req,res)=>{
//calculating monthly expenses
//fetching user expenses
try{
const expenses=await Expense.find({userId});
const user=await User.findById(req.body.id);
if(!user)
    return res.status(401).json({message:'user not found'});
const now=Date.now();
//extracting this month's data
const startOfMonth=new Date(now.getFullYear(),now.getMonth(),1);   //Date(0,0,01)-->first date of month
let rawTotal=0;
for(const exp of expenses)
{
    if(new Date(exp.spentAt)>=startOfMonth)   //if the expense was spent after the start of month , then add it to monthly expense
    {
        rawTotal+=exp.amount;
    }
}
const currentMonthlySpent=Math.round(rawTotal*100)/100;
res.status(400).json({message:'ok',
    expenses,
    summary:{
        currentMonthlySpent,
        monthlyBudget:user.monthlyBudget,
    }
});
}catch(err){
    console.error('Get expenses error:', err);
    return res.status(500).json({ message: 'Server error' });
}
})
//deleting a specific expense
router.delete('/:id',async(req,res)=>{  //url extraction
//checking if the expense id is valid *********************

try{
    if(!mongoose.Types.ObjectId.isValid(req.params.id))
{
    return res.status(400).json({ message: 'Invalid expense ID' });
}
const deletedExpense=await Expense.findOneAndDelete({
    _id:req.params.id,
    userId //FROM req.user.id(JWT)
})
if(!deletedExpense)
    return res.status(404).json({message:'Expense not found'});

res.status(400).json({message:'deleted',
    id:deletedExpense._id,//deltes the expense id of the expense u want to delete


})
}
catch(err)
{
    console.error('Delete expense error:', err);
    return res.status(500).json({ message: 'Server error' });
}
})


