const mongoose=require('mongoose');
const Schema=mongoose.Schema;
const ChatMessageSchema=new Schema({
    userId:{
        type:Schema.Types.ObjectId,
        ref:'User',
        required:true
    },
    role:{
        enum:['assistant','user'],
        required:true,
        type:String
    },
    content:{
        required:true,
        trim:true,
        type:String
    },
    createdAt:{
        type:Date,
        default:Date.now
    },
})
ChatMessageSchema.index({ userId: 1, createdAt: -1 });
module.exports=mongoose.model('ChatMessage',ChatMessageSchema);