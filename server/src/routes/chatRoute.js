import express from 'express';
import { getChatHistory, sendChatMessage } from '../controllers/chatController';
import authenticate from '../middlewares/auth';
const router=express.Router();
router.get('/',authenticate,getChatHistory);
router.post('/',authenticate,sendChatMessage);
export default router;
//flow:
//POST /api/chat → chatRoutes.js (matches URL + checks JWT) → chatController.js (loads/saves chat history) → budgetAgent.js (runs Gemini + AgentExecutor) → expenseTools.js (reads/writes MongoDB).