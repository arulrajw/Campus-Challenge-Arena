require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const app = express();
app.use(cors());
app.use(express.json({limit:'1mb'}));
const pool = mysql.createPool({
  host:process.env.DB_HOST||'localhost', port:Number(process.env.DB_PORT||3306),
  user:process.env.DB_USER||'root', password:process.env.DB_PASSWORD||'',
  database:process.env.DB_NAME||'campus_challenge_arena',
  waitForConnections:true, connectionLimit:10, timezone:'Z'
});
const asyncRoute = fn => (req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
const positiveId = v => Number.isSafeInteger(Number(v)) && Number(v)>0;
app.get('/api/health', asyncRoute(async(req,res)=>{
  await pool.query('SELECT 1'); res.json({ok:true,database:process.env.DB_NAME||'campus_challenge_arena'});
}));

// CRUD: competitions
app.get('/api/competitions', asyncRoute(async(req,res)=>{
 const [rows]=await pool.query(`SELECT c.*, (SELECT COUNT(*) FROM questions q WHERE q.competition_id=c.id) question_count
 FROM competitions c ORDER BY c.starts_at ASC`);
 res.json(rows);
}));
app.post('/api/competitions', asyncRoute(async(req,res)=>{
 const {title,description,category='Coding MCQ',starts_at,duration_minutes,status='draft'}=req.body;
 if(!title?.trim()||!description?.trim()||!starts_at||!Number.isInteger(Number(duration_minutes))||Number(duration_minutes)<1||Number(duration_minutes)>240)
   return res.status(400).json({error:'title, description, start time, and duration (1–240 minutes) are required'});
 const [r]=await pool.execute('INSERT INTO competitions(title,description,category,starts_at,duration_minutes,status) VALUES(?,?,?,?,?,?)',
 [title.trim(),description.trim(),category,starts_at,Number(duration_minutes),status]);
 const [[row]]=await pool.execute('SELECT * FROM competitions WHERE id=?',[r.insertId]); res.status(201).json(row);
}));
app.get('/api/competitions/:id', asyncRoute(async(req,res)=>{
 if(!positiveId(req.params.id)) return res.status(400).json({error:'Invalid ID'});
 const [[row]]=await pool.execute('SELECT * FROM competitions WHERE id=?',[req.params.id]);
 if(!row)return res.status(404).json({error:'Competition not found'}); res.json(row);
}));
app.put('/api/competitions/:id', asyncRoute(async(req,res)=>{
 const id=req.params.id; if(!positiveId(id))return res.status(400).json({error:'Invalid ID'});
 const {title,description,category,starts_at,duration_minutes,status}=req.body;
 if(!title?.trim()||!description?.trim()||!starts_at||!Number.isInteger(Number(duration_minutes))||Number(duration_minutes)<1||Number(duration_minutes)>240)
  return res.status(400).json({error:'Valid title, description, start time and duration (1–240 minutes) are required'});
 const [r]=await pool.execute('UPDATE competitions SET title=?,description=?,category=?,starts_at=?,duration_minutes=?,status=? WHERE id=?',
 [title.trim(),description.trim(),category||'Coding MCQ',starts_at,Number(duration_minutes),status||'draft',id]);
 if(!r.affectedRows)return res.status(404).json({error:'Competition not found'});
 const [[row]]=await pool.execute('SELECT * FROM competitions WHERE id=?',[id]);res.json(row);
}));
app.delete('/api/competitions/:id', asyncRoute(async(req,res)=>{
 if(!positiveId(req.params.id))return res.status(400).json({error:'Invalid ID'});
 const [r]=await pool.execute('DELETE FROM competitions WHERE id=?',[req.params.id]);
 if(!r.affectedRows)return res.status(404).json({error:'Competition not found'});res.json({deleted:true,id:Number(req.params.id)});
}));

// CRUD: students
app.get('/api/students',asyncRoute(async(req,res)=>{const [rows]=await pool.query('SELECT * FROM students ORDER BY created_at DESC');res.json(rows)}));
app.post('/api/students',asyncRoute(async(req,res)=>{
 const {name,email,department,year_of_study}=req.body;
 if(!name?.trim()||!email?.trim()||!department?.trim()||!year_of_study?.trim())return res.status(400).json({error:'All student fields are required'});
 const [r]=await pool.execute('INSERT INTO students(name,email,department,year_of_study) VALUES(?,?,?,?)',[name.trim(),email.trim(),department.trim(),year_of_study.trim()]);
 const [[row]]=await pool.execute('SELECT * FROM students WHERE id=?',[r.insertId]);res.status(201).json(row);
}));
app.put('/api/students/:id',asyncRoute(async(req,res)=>{
 if(!positiveId(req.params.id))return res.status(400).json({error:'Invalid ID'});
 const {name,email,department,year_of_study}=req.body;
 if(!name?.trim()||!email?.trim()||!department?.trim()||!year_of_study?.trim())return res.status(400).json({error:'All student fields are required'});
 const [r]=await pool.execute('UPDATE students SET name=?,email=?,department=?,year_of_study=? WHERE id=?',[name.trim(),email.trim(),department.trim(),year_of_study.trim(),req.params.id]);
 if(!r.affectedRows)return res.status(404).json({error:'Student not found'});
 const [[row]]=await pool.execute('SELECT * FROM students WHERE id=?',[req.params.id]);res.json(row);
}));
app.delete('/api/students/:id',asyncRoute(async(req,res)=>{
 if(!positiveId(req.params.id))return res.status(400).json({error:'Invalid ID'});
 const [r]=await pool.execute('DELETE FROM students WHERE id=?',[req.params.id]);if(!r.affectedRows)return res.status(404).json({error:'Student not found'});res.json({deleted:true});
}));

// CRUD: MCQ questions. Correct answers are only exposed to admins through this management API.
app.get('/api/competitions/:id/questions',asyncRoute(async(req,res)=>{
 const [rows]=await pool.execute('SELECT id,competition_id,question_text,option_a,option_b,option_c,option_d,points FROM questions WHERE competition_id=? ORDER BY id',[req.params.id]);res.json(rows);
}));
app.post('/api/competitions/:id/questions',asyncRoute(async(req,res)=>{
 const {question_text,option_a,option_b,option_c,option_d,correct_option,points=1}=req.body;
 if(![question_text,option_a,option_b,option_c,option_d].every(x=>typeof x==='string'&&x.trim())||!['A','B','C','D'].includes(correct_option)||!Number.isInteger(Number(points))||Number(points)<1)
  return res.status(400).json({error:'Question, four options, correct_option A/B/C/D and positive points are required'});
 const [r]=await pool.execute('INSERT INTO questions(competition_id,question_text,option_a,option_b,option_c,option_d,correct_option,points) VALUES(?,?,?,?,?,?,?,?)',
 [req.params.id,question_text.trim(),option_a.trim(),option_b.trim(),option_c.trim(),option_d.trim(),correct_option,Number(points)]);
 res.status(201).json({id:r.insertId,competition_id:Number(req.params.id)});
}));
app.put('/api/questions/:id',asyncRoute(async(req,res)=>{
 const {question_text,option_a,option_b,option_c,option_d,correct_option,points=1}=req.body;
 if(!positiveId(req.params.id)||![question_text,option_a,option_b,option_c,option_d].every(x=>typeof x==='string'&&x.trim())||!['A','B','C','D'].includes(correct_option)||!Number.isInteger(Number(points))||Number(points)<1)return res.status(400).json({error:'Invalid question fields'});
 const [r]=await pool.execute('UPDATE questions SET question_text=?,option_a=?,option_b=?,option_c=?,option_d=?,correct_option=?,points=? WHERE id=?',[question_text.trim(),option_a.trim(),option_b.trim(),option_c.trim(),option_d.trim(),correct_option,Number(points),req.params.id]);
 if(!r.affectedRows)return res.status(404).json({error:'Question not found'});res.json({updated:true,id:Number(req.params.id)});
}));
app.delete('/api/questions/:id',asyncRoute(async(req,res)=>{
 const [r]=await pool.execute('DELETE FROM questions WHERE id=?',[req.params.id]);if(!r.affectedRows)return res.status(404).json({error:'Question not found'});res.json({deleted:true});
}));

// Timed MCQ attempt: student must already exist in MySQL. Server enforces scheduled window and expiry.
app.post('/api/competitions/:id/start',asyncRoute(async(req,res)=>{
 const studentId=Number(req.body.student_id), competitionId=Number(req.params.id);
 if(!positiveId(studentId)||!positiveId(competitionId))return res.status(400).json({error:'Valid student_id required'});
 const [[c]]=await pool.execute('SELECT * FROM competitions WHERE id=?',[competitionId]);
 if(!c)return res.status(404).json({error:'Competition not found'});
 const now=new Date(), start=new Date(c.starts_at), end=new Date(start.getTime()+c.duration_minutes*60000);
 if(c.status!=='published')return res.status(409).json({error:'Competition is not published'});
 if(now<start)return res.status(409).json({error:'Competition has not started yet',starts_at:c.starts_at});
 if(now>=end)return res.status(409).json({error:'Competition time window has ended'});
 const [existing]=await pool.execute('SELECT id FROM attempts WHERE student_id=? AND competition_id=?',[studentId,competitionId]);
 if(existing.length)return res.status(409).json({error:'An attempt already exists for this student'});
 const expires=new Date(Math.min(now.getTime()+c.duration_minutes*60000,end.getTime()));
 const [r]=await pool.execute('INSERT INTO attempts(student_id,competition_id,started_at,expires_at) VALUES(?,?,?,?)',[studentId,competitionId,now,expires]);
 const [questions]=await pool.execute('SELECT id,question_text,option_a,option_b,option_c,option_d,points FROM questions WHERE competition_id=? ORDER BY id',[competitionId]);
 res.status(201).json({attempt_id:r.insertId,expires_at:expires,questions});
}));
app.post('/api/attempts/:id/submit',asyncRoute(async(req,res)=>{
 const attemptId=Number(req.params.id), answers=req.body.answers;
 if(!positiveId(attemptId)||!answers||typeof answers!=='object'||Array.isArray(answers))return res.status(400).json({error:'answers must be an object mapping question IDs to A/B/C/D'});
 const [[a]]=await pool.execute('SELECT * FROM attempts WHERE id=?',[attemptId]);
 if(!a)return res.status(404).json({error:'Attempt not found'});
 if(a.submitted_at)return res.status(409).json({error:'Attempt already submitted'});
 if(new Date()>new Date(a.expires_at))return res.status(409).json({error:'Time is up; submission is closed'});
 const [qs]=await pool.execute('SELECT id,correct_option,points FROM questions WHERE competition_id=?',[a.competition_id]);
 let score=0; for(const q of qs)if(answers[q.id]===q.correct_option)score+=q.points;
 await pool.execute('UPDATE attempts SET submitted_at=NOW(),score=? WHERE id=?',[score,attemptId]);
 res.json({submitted:true,score,max_score:qs.reduce((n,q)=>n+q.points,0)});
}));
app.use((err,req,res,next)=>{console.error(err);if(err.code==='ER_DUP_ENTRY')return res.status(409).json({error:'Duplicate record or attempt'});if(err.code==='ER_NO_REFERENCED_ROW_2')return res.status(400).json({error:'Referenced student or competition does not exist'});res.status(500).json({error:'Server/database error. Check backend configuration.'})});
const port=Number(process.env.PORT||3000);
app.listen(port,()=>console.log(`Campus Challenge Arena API listening on http://localhost:${port}`));
