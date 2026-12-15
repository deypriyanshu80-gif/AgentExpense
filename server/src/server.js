import "dotenv";
const {connectDB}=require('');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const express=require('express');
const app = express();
//importing stuff for bullmq
connectDB();
//to allow the patch request
const cors = require('cors');
app.use(cors());








app.use((err,req,res,next)=>{
    console.log(err.stack);
    const statusCode=err.statusCode||500;
    res.status(statusCode).json({
        message:err.message||'error loading in'
    })
})