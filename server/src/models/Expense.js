const mongoose=require('mongoose');
const Schema=mongoose.Schema;
const ExpenseSchema=new Schema({timestamps:true},{
    userId:{
        type:Schema.Types.ObjectId,
        ref:'User',
        required:true    
    },
    amount:{
        type:Number,
        required:[true,'Amount is required'],
        min:[0.01,'Amount must be atleast 0.01'],
    },
    category:{
        type:String,
        enum:['Food', 'Travel', 'Bills', 'Shopping', 'Academics', 'Entertainment', 'Other'],
        default:'Other',

    },
    note:{
        type:String,
        trim:true,
        maxLength:200,
    },
    spentAt:{
        type:Date,
        default:Date.now,
    },
})
ExpenseSchema.index({userId:1,spentAt:-1}),
module.exports=mongoose.model('Expense',ExpenseSchema);