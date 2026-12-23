const express=require("express");
const app=express();
const PORT=3000;

app.get("/",(req,res)=>{
    res.send("Personal information Manager is running");
});

app.listen(PORT,(error)=>{
    if(error) throw error;
    console.log(`Server running at http://localhost:${PORT}`);
});