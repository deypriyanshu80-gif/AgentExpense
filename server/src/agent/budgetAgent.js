import {  createAgent } from "langchain";
import { HumanMessage, AIMessage } from '@langchain/core/messages';
import { createExpenseTools } from './expenseTools.js';
import { AgentExecutor, createToolCallingAgent } from '@langchain/classic/agents';
import {ChatGoogleGenerativeAI} from '@langchain/google-genai';

import { ChatPromptTemplate, MessagesPlaceholder } from '@langchain/core/prompts';
export const runBudgetAgent=async({userId,history = [],userMessage})=>{
    const llm=new ChatGoogleGenerativeAI({
        model:process.env.GOOGLE_MODEL,
        apiKey:process.env.GOOGLE_API,
        temperature:0,
    })
    const tools=createExpenseTools(userId);
    //agent creation
  const prompt=ChatPromptTemplate.fromMessages([
    [
        'system',
        `You are a helpful student expense tracker assistant. Today's date is ${new Date().toISOString().split('T')[0]}.`
    ],
    new MessagesPlaceholder('chat_history'),
    [
        'human',
        '${input}',
    ],
    new MessagesPlaceholder('agent_scratchpad')
    ,
  ]);
//CREATING CHAT HISTORY******************* 
  const chat_history=history.map((msg)=>
        msg.role=='user'?new HumanMessage(msg.content):new AIMessage(msg.content));

  
const agent=createToolCallingAgent(({llm,tools,prompt}));
const agentExecutor=await AgentExecutor({
    tools,agent
})
const response=await AgentExecutor.invoke({
    input:userMessage,
    chat_history,
});
const dbMutated = (response.intermediateSteps || []).some(
    (step) =>
      step.action.tool === 'add_expense' ||
      step.action.tool === 'delete_last_expense'
  );
return {reply:response.output,dbMutated};
}

