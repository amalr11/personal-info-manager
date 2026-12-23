const bcrypt=require("bcrypt");
const db=require("./db");

const express=require("express");
const path=require("path");
const app=express();
const PORT=3000;

app.use(express.static(path.join(__dirname, 'public')));

app.use(express.json());
app.post("/register",async(req,res)=>{
    const { username, password}=req.body || {};
if(typeof username!=="string" || typeof password!=="string"){
    return res.status(400).json({ error: "Username and password are required" });
}
const name=username.trim().toLowerCase();
if(name.length<3||name.length>30){
    return res.status(400).json({message:"Username mustbe 3 to 30 characters"});
}
if(password.length<8||Buffer.byteLength(password)>72){
    return res.status(400).json({message:"Password mustbe 8 to 72 characters"});
}
const passwordHash=await bcrypt.hash(password,10);
try{
    db.prepare("INSERT INTO users(username,password_hash)values(?,?)").run(name,passwordHash);
}catch(error){
    if(error.code==="SQLITE_CONSTRAINT_UNIQUE"){
        return res.status(409).json({message:"Username is already taken"});
    }
    throw error;
}
res.status(201).json({message:"Registration succesfull"});
});
app.listen(PORT,(error)=>{
    if(error) throw error;
    console.log(`Server running at http://localhost:${PORT}`);
});