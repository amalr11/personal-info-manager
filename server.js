const bcrypt=require("bcrypt");
const db=require("./db");

const express=require("express");
const path=require("path");
const session=require("express-session");
process.loadEnvFile(path.join(__dirname,".env"));
const { encrypt, decrypt } = require("./encryption");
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

function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Please log in first" });
  }
  next();
}

app.get("/me", requireLogin, (req, res) => {
  const user = db.prepare("SELECT username FROM users WHERE id = ?")
    .get(req.session.userId);
  res.json(user);
});

app.post("/logout", requireLogin, (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie("connect.sid");
    res.json({ message: "Logged out" });
  });
});

const CATEGORIES = ["Identity", "Education", "Banking", "Other"];

function readEntry(body) {
  const { title, category, value } = body || {};
  if (typeof title !== "string" || typeof category !== "string" || typeof value !== "string") {
    return { error: "All fields are required" };
  }
  const t = title.trim();
  const c = category.trim();
  const v = value.trim();
  if (!t || !v) return { error: "Fields cannot be empty" };
  if (!CATEGORIES.includes(c)) return { error: "Invalid category" };
  if (t.length > 100 || v.length > 500) return { error: "Input is too long" };
  return { t, c, v };
}

app.post("/entries", requireLogin, (req, res) => {
const { error, t, c, v } = readEntry(req.body);
  if (error) return res.status(400).json({ message: error });

  db.prepare("INSERT INTO entries (user_id, title, category, value) VALUES (?, ?, ?, ?)")
    .run(req.session.userId, t, c, encrypt(v));

  res.status(201).json({ message: "Entry saved" });
});

app.put("/entries/:id", requireLogin, (req, res) => {
  const { error, t, c, v } = readEntry(req.body);
  if (error) return res.status(400).json({ message: error });

  const result = db.prepare("UPDATE entries SET title = ?, category = ?, value = ? WHERE id = ? AND user_id = ?")
    .run(t, c, encrypt(v), req.params.id, req.session.userId);

  if (result.changes === 0) return res.status(404).json({ message: "Entry not found" });
  res.json({ message: "Entry updated" });
});

app.get("/entries", requireLogin, (req, res) => {
  const entries = db.prepare("SELECT id, title, category, value FROM entries WHERE user_id = ? ORDER BY id DESC")
    .all(req.session.userId);
  res.json(entries.map((entry) => ({ ...entry, value: decrypt(entry.value) })));
});

app.delete("/entries/:id", requireLogin, (req, res) => {
  const result = db.prepare("DELETE FROM entries WHERE id = ? AND user_id = ?")
    .run(req.params.id, req.session.userId);

  if (result.changes === 0) {
    return res.status(404).json({ message: "Entry not found" });
  }
  res.json({ message: "Entry deleted" });
});

app.use((error, req, res, next) => {
  console.error(error);
  const status = error.status || 500;
  res.status(status).json({
    message: status === 500 ? "Something went wrong" : "Invalid request"
  });
});

app.listen(PORT,(error)=>{
    if(error) throw error;
    console.log(`Server running at http://localhost:${PORT}`);
});