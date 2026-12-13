const fs=require("fs");
const path=require("path");
const Database=require("better-sqlite3");
const dir=path.join(__dirname,"..","data");
fs.mkdirSync(dir,{recursive:true});
const db=new Database(path.join(dir,"bloodlink.sqlite"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
db.exec(`
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT NOT NULL,email TEXT NOT NULL UNIQUE,password_hash TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS donors(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL,name TEXT NOT NULL,blood_group TEXT NOT NULL,area TEXT NOT NULL,availability TEXT NOT NULL DEFAULT 'Available',last_donation TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS blood_requests(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL,patient TEXT NOT NULL,hospital TEXT NOT NULL,blood_group TEXT NOT NULL,units INTEGER NOT NULL,area TEXT NOT NULL,priority TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'Searching',created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS hospitals(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL,name TEXT NOT NULL,area TEXT NOT NULL,contact TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE);
CREATE INDEX IF NOT EXISTS donors_user_group_idx ON donors(user_id,blood_group,availability);
CREATE INDEX IF NOT EXISTS requests_user_status_idx ON blood_requests(user_id,status);
`);
module.exports=db;
