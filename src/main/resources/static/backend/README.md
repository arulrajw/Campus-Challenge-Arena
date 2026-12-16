# Campus Challenge Arena — MySQL-backed version

## Important: no preloaded data
The application does not insert sample competitions, MCQs, students, or attempts. The MySQL schema creates empty tables only. Create real records through the API/admin tooling.

## 1. Requirements
- Node.js 18+
- MySQL 8+
- A terminal

## 2. Configure MySQL and API
From the `static/backend` directory:

1. Run `schema.sql` in MySQL Workbench or the MySQL CLI:
   `mysql -u root -p < schema.sql`
2. Copy `.env.example` to `.env` and enter your MySQL username/password.
3. Install and start:
   `npm install`
   `npm start`
4. Verify `http://localhost:3000/api/health` returns `{"ok":true,...}`.

Do not commit `.env` or expose database credentials in browser JavaScript.

## 3. CRUD endpoints (MySQL)

| Entity | Create | Read | Update | Delete |
|---|---|---|---|---|
| Competitions | `POST /api/competitions` | `GET /api/competitions` and `GET /api/competitions/:id` | `PUT /api/competitions/:id` | `DELETE /api/competitions/:id` |
| Students | `POST /api/students` | `GET /api/students` | `PUT /api/students/:id` | `DELETE /api/students/:id` |
| MCQ questions | `POST /api/competitions/:id/questions` | `GET /api/competitions/:id/questions` | `PUT /api/questions/:id` | `DELETE /api/questions/:id` |

### Create a scheduled coding MCQ competition
`POST http://localhost:3000/api/competitions` with JSON:
```json
{
  "title": "Data Structures MCQ",
  "description": "Timed multiple-choice assessment on data structures.",
  "category": "Coding MCQ",
  "starts_at": "2026-11-01 10:00:00",
  "duration_minutes": 30,
  "status": "published"
}
```
Use a future start time appropriate to your event. Valid duration is 1–240 minutes. Store times consistently with your MySQL/server timezone.

### Add a question
`POST http://localhost:3000/api/competitions/1/questions`:
```json
{
  "question_text": "Which data structure follows FIFO?",
  "option_a": "Stack",
  "option_b": "Queue",
  "option_c": "Tree",
  "option_d": "Graph",
  "correct_option": "B",
  "points": 1
}
```
This is an example request body only; it is not inserted automatically.

### Create a student
`POST http://localhost:3000/api/students`:
```json
{
  "name": "Student Name",
  "email": "student@example.edu",
  "department": "Computer Science",
  "year_of_study": "2"
}
```

Use Postman, Insomnia, or curl to call these endpoints. JSON request bodies are validated; parameterized SQL is used for database writes.

## 4. Timed competition rules
1. Admin creates a competition and adds MCQ questions.
2. Student must have a record in `students` and use that MySQL `student_id`.
3. Start using `POST /api/competitions/:id/start` with `{"student_id": 1}`.
4. API checks publication status, start/end time, and permits one attempt per student per competition.
5. Submit using `POST /api/attempts/:attempt_id/submit` with `{"answers":{"1":"B","2":"A"}}`.
6. Server checks expiry and calculates the score from answer keys stored in MySQL. Correct answers are not returned by the student question endpoint.

The API enforces a timed window and one attempt, but production use still needs authentication/authorization, admin-only permissions, rate limiting, and HTTPS before deployment. Do not expose admin endpoints publicly without authentication.

## 5. Frontend
Open `index.html` or use VS Code Live Server. Pages are responsive and shared CSS alignment fixes apply across the landing, login, student, and admin layouts. The current static dashboard is a frontend shell; API CRUD and timed attempt operations are exposed by the backend above and should be connected to authenticated UI actions for a production deployment.
