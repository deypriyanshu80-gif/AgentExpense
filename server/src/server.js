import "dotenv";
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import chatRoutes from './routes/chatRoutes.js';
import authRoutes from './routes/authRoutes.js';
import expenseRoutes from './routes/expenseRoutes.js';
import { connectDB } from './config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });


const app = express();
app.use('/api', authRoutes);             // /api/register, /api/login, /api/auth/me, /api/auth/updateBudget
app.use('/api/expenses', expenseRoutes);    // /api/expenses, /api/expenses/:id
app.use('/api/chat', chatRoutes);       // /api/chat
const PORT = process.env.PORT || 5000;
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};
startServer();








app.use((err,req,res,next)=>{
    console.log(err.stack);
    const statusCode=err.statusCode||500;
    res.status(statusCode).json({
        message:err.message||'error loading in'
    })
})