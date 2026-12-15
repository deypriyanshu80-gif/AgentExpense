//user side regulations
const mongoose=require('mongoose');
const Schema=mongoose.Schema;
const UserSchema=new Schema({timestamps:true},{
    name:{
        required:true,
        type:String
    },
    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true,
    },
    password:{
        type:String,
        required:true,
        select:false,
    },
    monthlyBudget:{
        type:Number,
        default:0,
    },
    

})
module.exports=mongoose.model('User',UserSchema);