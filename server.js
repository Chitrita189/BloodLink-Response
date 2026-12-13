require("dotenv").config();
const express = require("express");
const session = require("express-session");
const SQLiteStore = require("connect-sqlite3")(session);
const bcrypt = require("bcryptjs");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");
const db = require("./src/database");

const app = express();
const PORT = Number(process.env.PORT || 3000);
if (process.env.NODE_ENV === "production" && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32)) {
  throw new Error("Set SESSION_SECRET to a random value of at least 32 characters in production.");
}
app.disable("x-powered-by");
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "20kb" }));
app.use(express.urlencoded({ extended: false }));
app.use(session({
  store: new SQLiteStore({ db: "sessions.sqlite", dir: path.join(__dirname, "data") }),
  name: "bloodlink.sid",
  secret: process.env.SESSION_SECRET || "development-only-change-this-secret",
  resave: false, saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 8 * 60 * 60 * 1000 }
}));
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 15, standardHeaders: true, legacyHeaders: false });
const clean = value => String(value ?? "").trim();
const validGroup = value => ["A+","A-","B+","B-","AB+","AB-","O+","O-"].includes(value);
const asyncRoute = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);
function requireAuth(req,res,next) {
  if (!req.session.user) return res.status(401).json({ error: "Please sign in." });
  next();
}
app.get("/api/health", (req,res) => res.json({ status:"ok", app:"BloodLink Response" }));
app.post("/api/auth/register", authLimiter, asyncRoute(async (req,res) => {
  const name=clean(req.body.name), email=clean(req.body.email).toLowerCase(), password=String(req.body.password || "");
  if (name.length<2 || name.length>80 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length<10 || password.length>100)
    return res.status(400).json({error:"Enter a valid name and email. Password must be 10–100 characters."});
  const hash=await bcrypt.hash(password,12);
  try {
    const result=db.prepare("INSERT INTO users(name,email,password_hash) VALUES(?,?,?)").run(name,email,hash);
    req.session.user={id:Number(result.lastInsertRowid),name,email};
    res.status(201).json({user:req.session.user});
  } catch(e) { if(String(e.code).includes("SQLITE_CONSTRAINT")) return res.status(409).json({error:"An account with this email already exists."}); throw e; }
}));
app.post("/api/auth/login", authLimiter, asyncRoute(async (req,res) => {
  const email=clean(req.body.email).toLowerCase(), password=String(req.body.password || "");
  const user=db.prepare("SELECT id,name,email,password_hash FROM users WHERE email=?").get(email);
  if(!user || !(await bcrypt.compare(password,user.password_hash))) return res.status(401).json({error:"Email or password is incorrect."});
  req.session.regenerate(err=>{ if(err) return res.status(500).json({error:"Could not start session."}); req.session.user={id:user.id,name:user.name,email:user.email}; res.json({user:req.session.user}); });
}));
app.post("/api/auth/logout",(req,res)=>req.session.destroy(()=>{res.clearCookie("bloodlink.sid");res.json({ok:true});}));
app.get("/api/auth/me",(req,res)=>res.json({user:req.session.user||null}));
app.use("/api",requireAuth);

app.get("/api/dashboard",(req,res)=>{
  const count=(table,where="")=>db.prepare(`SELECT COUNT(*) n FROM ${table} ${where}`).get().n;
  res.json({donors:count("donors"),availableDonors:count("donors","WHERE availability='Available'"),requests:count("blood_requests"),openRequests:count("blood_requests","WHERE status!='Resolved'"),hospitals:count("hospitals")});
});
app.get("/api/donors",(req,res)=>res.json(db.prepare("SELECT id,name,blood_group,area,availability,last_donation,created_at FROM donors WHERE user_id=? ORDER BY id DESC").all(req.session.user.id)));
app.post("/api/donors",(req,res)=>{
  const b=req.body, name=clean(b.name), group=clean(b.blood_group), area=clean(b.area), availability=b.availability==="Unavailable"?"Unavailable":"Available", last=clean(b.last_donation)||null;
  if(name.length<2||name.length>80||!validGroup(group)||!area||area.length>100) return res.status(400).json({error:"Enter a valid name, blood group and area."});
  const result=db.prepare("INSERT INTO donors(user_id,name,blood_group,area,availability,last_donation) VALUES(?,?,?,?,?,?)").run(req.session.user.id,name,group,area,availability,last);
  res.status(201).json({id:Number(result.lastInsertRowid)});
});
app.patch("/api/donors/:id",(req,res)=>{
  const id=Number(req.params.id), availability=req.body.availability;
  if(!Number.isInteger(id)||!["Available","Unavailable"].includes(availability)) return res.status(400).json({error:"Invalid donor update."});
  const r=db.prepare("UPDATE donors SET availability=? WHERE id=? AND user_id=?").run(availability,id,req.session.user.id);
  if(!r.changes)return res.status(404).json({error:"Donor not found."}); res.json({ok:true});
});
app.delete("/api/donors/:id",(req,res)=>{const r=db.prepare("DELETE FROM donors WHERE id=? AND user_id=?").run(Number(req.params.id),req.session.user.id);if(!r.changes)return res.status(404).json({error:"Donor not found."});res.json({ok:true});});

app.get("/api/requests",(req,res)=>res.json(db.prepare("SELECT * FROM blood_requests WHERE user_id=? ORDER BY id DESC").all(req.session.user.id)));
app.post("/api/requests",(req,res)=>{
 const b=req.body, patient=clean(b.patient), hospital=clean(b.hospital), group=clean(b.blood_group), area=clean(b.area), units=Number(b.units), priority=["Emergency","Urgent","Normal"].includes(b.priority)?b.priority:"Normal";
 if(!patient||patient.length>80||!hospital||hospital.length>120||!area||area.length>100||!validGroup(group)||!Number.isInteger(units)||units<1||units>20)return res.status(400).json({error:"Check the request details and units (1–20)."});
 const result=db.prepare("INSERT INTO blood_requests(user_id,patient,hospital,blood_group,units,area,priority) VALUES(?,?,?,?,?,?,?)").run(req.session.user.id,patient,hospital,group,units,area,priority);
 res.status(201).json({id:Number(result.lastInsertRowid)});
});
app.patch("/api/requests/:id/status",(req,res)=>{
 const allowed=["Searching","Verified","Donors contacted","Donor confirmed","Resolved"], status=clean(req.body.status);
 if(!allowed.includes(status))return res.status(400).json({error:"Invalid request status."});
 const r=db.prepare("UPDATE blood_requests SET status=? WHERE id=? AND user_id=?").run(status,Number(req.params.id),req.session.user.id);
 if(!r.changes)return res.status(404).json({error:"Request not found."});res.json({ok:true});
});
app.delete("/api/requests/:id",(req,res)=>{const r=db.prepare("DELETE FROM blood_requests WHERE id=? AND user_id=?").run(Number(req.params.id),req.session.user.id);if(!r.changes)return res.status(404).json({error:"Request not found."});res.json({ok:true});});

app.get("/api/hospitals",(req,res)=>res.json(db.prepare("SELECT * FROM hospitals WHERE user_id=? ORDER BY id DESC").all(req.session.user.id)));
app.post("/api/hospitals",(req,res)=>{
 const b=req.body,name=clean(b.name),area=clean(b.area),contact=clean(b.contact);
 if(name.length<2||name.length>120||!area||area.length>100||contact.length>30)return res.status(400).json({error:"Enter valid hospital details."});
 const result=db.prepare("INSERT INTO hospitals(user_id,name,area,contact) VALUES(?,?,?,?)").run(req.session.user.id,name,area,contact);
 res.status(201).json({id:Number(result.lastInsertRowid)});
});
app.delete("/api/hospitals/:id",(req,res)=>{const r=db.prepare("DELETE FROM hospitals WHERE id=? AND user_id=?").run(Number(req.params.id),req.session.user.id);if(!r.changes)return res.status(404).json({error:"Hospital not found."});res.json({ok:true});});

const compatibility={"A+":["A+","A-","O+","O-"],"A-":["A-","O-"],"B+":["B+","B-","O+","O-"],"B-":["B-","O-"],"AB+":["A+","A-","B+","B-","AB+","AB-","O+","O-"],"AB-":["A-","B-","AB-","O-"],"O+":["O+","O-"],"O-":["O-"]};
app.get("/api/matches",(req,res)=>{
 const group=clean(req.query.blood_group),area=clean(req.query.area);
 if(!validGroup(group))return res.status(400).json({error:"Choose a valid blood group."});
 const types=compatibility[group], marks=types.map(()=>"?").join(",");
 const rows=db.prepare(`SELECT id,name,blood_group,area,availability,last_donation FROM donors WHERE user_id=? AND availability='Available' AND blood_group IN (${marks}) ORDER BY CASE WHEN blood_group=? THEN 0 ELSE 1 END,id DESC`).all(req.session.user.id,...types,group);
 const matches=rows.filter(d=>!d.last_donation || (Date.now()-new Date(d.last_donation).getTime())/86400000>=90).filter(d=>!area||d.area.toLowerCase().includes(area.toLowerCase()));
 res.json({matches,notice:"Preliminary software matching only. Blood group compatibility, donor eligibility and cross-matching must be confirmed by qualified healthcare professionals."});
});

app.use(express.static(path.join(__dirname,"public")));
app.get("*",(req,res)=>res.sendFile(path.join(__dirname,"public","index.html")));
app.use((err,req,res,next)=>{console.error(err);res.status(500).json({error:"An unexpected server error occurred."});});
app.listen(PORT,()=>console.log(`BloodLink running at http://localhost:${PORT}`));
