require("dotenv").config();
const express = require("express");
const session = require("express-session");
const PgSession = require("connect-pg-simple")(session);
const bcrypt = require("bcryptjs");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const path = require("path");
const { pool, initializeDatabase } = require("./src/database");

const app = express();
const PORT = Number(process.env.PORT || 3000);
if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL to your PostgreSQL connection string.");
if (process.env.NODE_ENV === "production" && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32)) {
  throw new Error("Set SESSION_SECRET to a random value of at least 32 characters in production.");
}
app.disable("x-powered-by");
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      baseUri: ["'self'"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'", "data:"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      imgSrc: ["'self'", "data:"],
      objectSrc: ["'none'"],
      scriptSrc: ["'self'"],
      scriptSrcAttr: ["'none'"],
      styleSrc: ["'self'"],
      styleSrcAttr: ["'none'"]
    }
  }
}));
app.use(express.json({ limit: "20kb" }));
app.use(express.urlencoded({ extended: false }));
app.set("trust proxy", 1);
app.use(session({
  store: new PgSession({ pool, tableName: "user_sessions", createTableIfMissing: true }),
  name: "bloodlink.sid",
  secret: process.env.SESSION_SECRET || "development-only-change-this-secret",
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 8 * 60 * 60 * 1000 }
}));


function protectAgainstCrossSiteWrites(req,res,next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const fetchSite = req.get("sec-fetch-site");
  if (fetchSite === "cross-site") return res.status(403).json({ error: "Cross-site requests are not allowed." });
  const origin = req.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== req.get("host")) {
        return res.status(403).json({ error: "Request origin is not allowed." });
      }
    } catch {
      return res.status(403).json({ error: "Invalid request origin." });
    }
  }
  next();
}
app.use("/api", protectAgainstCrossSiteWrites);

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again later." }
});
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
app.use("/api", apiLimiter);

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 15, standardHeaders: true, legacyHeaders: false });
const clean = value => String(value ?? "").trim();
const validGroup = value => ["A+","A-","B+","B-","AB+","AB-","O+","O-"].includes(value);
const parseRecordId = value => { const id = Number(value); return Number.isSafeInteger(id) && id > 0 ? id : null; };
const validDate = value => { if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false; const date = new Date(`${value}T00:00:00Z`); return !Number.isNaN(date.getTime()) && date.toISOString().slice(0,10) === value; };
const asyncRoute = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);
function requireAuth(req,res,next) {
  if (!req.session.user) return res.status(401).json({ error: "Please sign in." });
  next();
}

app.get("/api/health", asyncRoute(async (req,res) => { await pool.query("SELECT 1"); res.json({ status:"ok", app:"BloodLink Response", database:"connected" }); }));

app.post("/api/auth/register", authLimiter, asyncRoute(async (req,res) => {
  const name=clean(req.body.name), email=clean(req.body.email).toLowerCase(), password=String(req.body.password || "");
  if (name.length<2 || name.length>80 || email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length<10 || password.length>100)
    return res.status(400).json({error:"Enter a valid name and email. Password must be 10–100 characters."});
  const hash=await bcrypt.hash(password,12);
  try {
    const result=await pool.query("INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) RETURNING id,name,email",[name,email,hash]);
    req.session.regenerate(err => {
      if (err) return res.status(500).json({error:"Could not start session."});
      req.session.user={id:result.rows[0].id,name,email};
      res.status(201).json({user:req.session.user});
    });
  } catch(e) { if(e.code==="23505") return res.status(409).json({error:"An account with this email already exists."}); throw e; }
}));

app.post("/api/auth/login", authLimiter, asyncRoute(async (req,res) => {
  const email=clean(req.body.email).toLowerCase(), password=String(req.body.password || "");
  const result=await pool.query("SELECT id,name,email,password_hash FROM users WHERE email=$1",[email]);
  const user=result.rows[0];
  if(!user || !(await bcrypt.compare(password,user.password_hash))) return res.status(401).json({error:"Email or password is incorrect."});
  req.session.regenerate(err=>{ if(err) return res.status(500).json({error:"Could not start session."}); req.session.user={id:user.id,name:user.name,email:user.email}; res.json({user:req.session.user}); });
}));
app.post("/api/auth/logout",(req,res)=>req.session.destroy(()=>{res.clearCookie("bloodlink.sid");res.json({ok:true});}));
app.get("/api/auth/me",(req,res)=>res.json({user:req.session.user||null}));
app.use("/api",requireAuth);

app.get("/api/dashboard",asyncRoute(async(req,res)=>{
  const result=await pool.query(`SELECT
    (SELECT COUNT(*)::int FROM donors WHERE user_id=$1) AS donors,
    (SELECT COUNT(*)::int FROM donors WHERE user_id=$1 AND availability='Available') AS "availableDonors",
    (SELECT COUNT(*)::int FROM blood_requests WHERE user_id=$1) AS requests,
    (SELECT COUNT(*)::int FROM blood_requests WHERE user_id=$1 AND status!='Resolved') AS "openRequests",
    (SELECT COUNT(*)::int FROM hospitals WHERE user_id=$1) AS hospitals`,[req.session.user.id]);
  res.json(result.rows[0]);
}));

app.get("/api/donors",asyncRoute(async(req,res)=>{
  const r=await pool.query("SELECT id,name,blood_group,area,availability,last_donation,created_at FROM donors WHERE user_id=$1 ORDER BY id DESC",[req.session.user.id]);res.json(r.rows);
}));
app.post("/api/donors",asyncRoute(async(req,res)=>{
  const b=req.body,name=clean(b.name),group=clean(b.blood_group),area=clean(b.area),availability=clean(b.availability||"Available"),last=clean(b.last_donation)||null;
  if(name.length<2||name.length>80||!validGroup(group)||!area||area.length>100||!["Available","Unavailable"].includes(availability)||(last&&!validDate(last)))return res.status(400).json({error:"Enter valid donor details and a valid last donation date."});
  const r=await pool.query("INSERT INTO donors(user_id,name,blood_group,area,availability,last_donation) VALUES($1,$2,$3,$4,$5,$6) RETURNING id",[req.session.user.id,name,group,area,availability,last]);res.status(201).json({id:r.rows[0].id});
}));
app.patch("/api/donors/:id",asyncRoute(async(req,res)=>{
  const id=parseRecordId(req.params.id),availability=req.body.availability;
  if(!id||!["Available","Unavailable"].includes(availability))return res.status(400).json({error:"Invalid donor update."});
  const r=await pool.query("UPDATE donors SET availability=$1 WHERE id=$2 AND user_id=$3",[availability,id,req.session.user.id]);
  if(!r.rowCount)return res.status(404).json({error:"Donor not found."});res.json({ok:true});
}));
app.delete("/api/donors/:id",asyncRoute(async(req,res)=>{
  const id=parseRecordId(req.params.id);if(!id)return res.status(400).json({error:"Invalid donor ID."});
  const r=await pool.query("DELETE FROM donors WHERE id=$1 AND user_id=$2",[id,req.session.user.id]);if(!r.rowCount)return res.status(404).json({error:"Donor not found."});res.json({ok:true});
}));

app.get("/api/requests",asyncRoute(async(req,res)=>{
  const r=await pool.query("SELECT * FROM blood_requests WHERE user_id=$1 ORDER BY id DESC",[req.session.user.id]);res.json(r.rows);
}));
app.post("/api/requests",asyncRoute(async(req,res)=>{
  const b=req.body,patient=clean(b.patient),hospital=clean(b.hospital),group=clean(b.blood_group),area=clean(b.area),units=Number(b.units),priority=clean(b.priority||"Normal");
  if(!patient||patient.length>80||!hospital||hospital.length>120||!area||area.length>100||!validGroup(group)||!Number.isInteger(units)||units<1||units>20||!["Emergency","Urgent","Normal"].includes(priority))return res.status(400).json({error:"Check the request details and units (1–20)."});
  const r=await pool.query("INSERT INTO blood_requests(user_id,patient,hospital,blood_group,units,area,priority) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id",[req.session.user.id,patient,hospital,group,units,area,priority]);res.status(201).json({id:r.rows[0].id});
}));
app.patch("/api/requests/:id/status",asyncRoute(async(req,res)=>{
  const allowed=["Searching","Verified","Donors contacted","Donor confirmed","Resolved"],status=clean(req.body.status);
  if(!allowed.includes(status))return res.status(400).json({error:"Invalid request status."});
  const id=parseRecordId(req.params.id);if(!id)return res.status(400).json({error:"Invalid request ID."});
  const r=await pool.query("UPDATE blood_requests SET status=$1 WHERE id=$2 AND user_id=$3",[status,id,req.session.user.id]);
  if(!r.rowCount)return res.status(404).json({error:"Request not found."});res.json({ok:true});
}));
app.delete("/api/requests/:id",asyncRoute(async(req,res)=>{
  const id=parseRecordId(req.params.id);if(!id)return res.status(400).json({error:"Invalid request ID."});
  const r=await pool.query("DELETE FROM blood_requests WHERE id=$1 AND user_id=$2",[id,req.session.user.id]);if(!r.rowCount)return res.status(404).json({error:"Request not found."});res.json({ok:true});
}));

app.get("/api/hospitals",asyncRoute(async(req,res)=>{
  const r=await pool.query("SELECT * FROM hospitals WHERE user_id=$1 ORDER BY id DESC",[req.session.user.id]);res.json(r.rows);
}));
app.post("/api/hospitals",asyncRoute(async(req,res)=>{
  const b=req.body,name=clean(b.name),area=clean(b.area),contact=clean(b.contact);
  if(name.length<2||name.length>120||!area||area.length>100||contact.length>30)return res.status(400).json({error:"Enter valid hospital details."});
  const r=await pool.query("INSERT INTO hospitals(user_id,name,area,contact) VALUES($1,$2,$3,$4) RETURNING id",[req.session.user.id,name,area,contact]);res.status(201).json({id:r.rows[0].id});
}));
app.delete("/api/hospitals/:id",asyncRoute(async(req,res)=>{
  const id=parseRecordId(req.params.id);if(!id)return res.status(400).json({error:"Invalid hospital ID."});
  const r=await pool.query("DELETE FROM hospitals WHERE id=$1 AND user_id=$2",[id,req.session.user.id]);if(!r.rowCount)return res.status(404).json({error:"Hospital not found."});res.json({ok:true});
}));

const compatibility={"A+":["A+","A-","O+","O-"],"A-":["A-","O-"],"B+":["B+","B-","O+","O-"],"B-":["B-","O-"],"AB+":["A+","A-","B+","B-","AB+","AB-","O+","O-"],"AB-":["A-","B-","AB-","O-"],"O+":["O+","O-"],"O-":["O-"]};
app.get("/api/matches",asyncRoute(async(req,res)=>{
  const group=clean(req.query.blood_group),area=clean(req.query.area);
  if(!validGroup(group))return res.status(400).json({error:"Choose a valid blood group."});
  const r=await pool.query("SELECT id,name,blood_group,area,availability,last_donation FROM donors WHERE user_id=$1 AND availability='Available' AND blood_group = ANY($2::varchar[]) ORDER BY CASE WHEN blood_group=$3 THEN 0 ELSE 1 END,id DESC",[req.session.user.id,compatibility[group],group]);
  const matches=r.rows.filter(d=>!area||d.area.toLowerCase().includes(area.toLowerCase()));
  res.json({matches,notice:"Preliminary software matching only. Blood group compatibility, donor eligibility and cross-matching must be confirmed by qualified healthcare professionals."});
}));

app.use(express.static(path.join(__dirname,"..","frontend")));
app.get("*",(req,res)=>res.sendFile(path.join(__dirname,"..","frontend","index.html")));
app.use((err,req,res,next)=>{console.error(err);res.status(500).json({error:"An unexpected server error occurred."});});

async function start() {
  await initializeDatabase();
  app.listen(PORT,()=>console.log(`BloodLink running at http://localhost:${PORT}`));
}
start().catch(err=>{console.error("BloodLink startup failed:",err);process.exit(1);});
