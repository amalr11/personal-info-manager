const bcrypt=require("bcrypt");
const db=require("./db");

const express=require("express");
const path=require("path");
const session=require("express-session");
process.loadEnvFile(path.join(__dirname,".env"));
if(!process.env.SESSION_SECRET){
    throw new Error ("SESSION_SECRET is missing from .env");
}
const app=express();
const PORT=3000;

app.use(express.static(path.join(__dirname, 'public')));

app.use(express.json());
app.use(session({
    secret:process.env.SESSION_SECRET,
    resave:false,
    saveUninitialized:false,
    cookie:{
        httpOnly:true,
        sameSite:"strict",
        maxAge:30*60*1000
    }
}));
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

app.post("/login",async(req,res,next)=>{
    const{username,password}=req.body ||{};

    if(typeof username!=="string"||typeof password!="string"){
        return res.status(400).json({message: "Username and password are required"});
    }

    const user=db.prepare("SELECT *FROM users WHERE username =?").get(username.trim().toLowerCase());

    if(!user||!(await bcrypt.compare(password,user.password_hash))){
        return res.status(401).json({message:"Invalid username or password"});
    }
    req.session.regenerate((error)=>{
        if(error)return next(error);
        req.session.userId=user.id;
        res.json({message:"Login successfull"});
    });
});

app.listen(PORT,(error)=>{
    if(error) throw error;
    console.log(`Server running at http://localhost:${PORT}`);
});