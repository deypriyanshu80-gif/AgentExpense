import { runBudgetAgent } from "../agent/budgetAgent.js";
import  ChatMessage  from "../models/ChatMessage.js";
export const sendChatMessage=async(req,res)=>{
    try{
        const userId=req.user.id;
        const {message}=req.body;
        if(!message||typeof message !== 'string'||!message.trim())
        {
            return res.status(400).json({message:'invalid message'});
        }
        const userMessage=message.trim();
        const lastTenMessage=await ChatMessage.find({userId})
        .sort({createdAt:-1,_id:-1})
        .limit(10)
        .lean();
    const history=lastTenMessage.reverse();
    const {reply,dbMutated}=await runBudgetAgent({
        userId,
        history,
        userMessage
    });
    await ChatMessage.insertMany([
        {
            userId,
            role:'user',
            content:userMessage
        },
        {
            userId,
            role:'assistant',
            content:reply
        }
    ])
    return res.status(200).json({reply,dbMutated});
    }
    
    catch(err){
        console.log("chat error:    ",err);
        return res.status(500).json({message:'Something went wrong while loading in the chat'});

    }
}
