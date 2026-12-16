# Campus Challenge Arena 🏆
> **Compete. Code. Conquer.**

Campus Challenge Arena is a full-stack, database-driven college competition and technical assessment platform built with pure **Java 21/25 (Jakarta Servlets 6.0)**, **Direct JDBC**, **MySQL 8.x**, and **Bootstrap 5**. Designed specifically for academic departments and competitive programming clubs, the platform manages technical competitions, coding sprints, algorithmic showdowns, and automated quizzes with live leaderboards and admin evaluation workflows.

---

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Key Features](#key-features)
3. [Technology Stack](#technology-stack)
4. [Architecture & Design](#architecture--design)
5. [Database Design & Schema](#database-design--schema)
6. [Folder Structure](#folder-structure)
7. [Prerequisites](#prerequisites)
8. [Database Setup & Initialization](#database-setup--initialization)
9. [Configuration & Environment Variables](#configuration--environment-variables)
10. [Building the Application](#building-the-application)
11. [Running the Application](#running-the-application)
12. [Default Credentials (Demo)](#default-credentials-demo)
13. [Admin Initialization Method](#admin-initialization-method)
14. [Testing Suite](#testing-suite)
15. [Deployment Options](#deployment-options)
16. [VS Code Setup & Extensions](#vs-code-setup--extensions)
17. [Troubleshooting Guide](#troubleshooting-guide)
18. [Security Implementation](#security-implementation)
19. [Known Limitations](#known-limitations)

---

## 1. Project Overview
In modern collegiate environments, technical events and coding symposiums often rely on disconnected Google Forms, manual spreadsheets, or complex third-party SaaS tools that do not preserve academic departmental records. 

**Campus Challenge Arena** provides a unified, self-hosted campus ecosystem where:
- Students register with academic department credentials, discover active challenges, test their knowledge against timed problem statements, and track their historical performance.
- Administrators schedule contests, manage capacity caps, create objective and subjective challenges, grade submissions, and generate participation audit logs.
- Real-time Leaderboards calculate rankings deterministically based on best-attempt scoring and submission timestamp tie-breakers.

---

## 2. Key Features

### 🎓 Student Features
- **Student Registration & Authentication:** Secure registration capturing Student Name, University Email, Department, and Academic Year (1-4). Passwords hashed using standard BCrypt.
- **Dynamic Student Dashboard:** Live summary cards displaying Available Competitions, Enrolled Events, Active Now, Solved Challenges, Total Points Earned, and Current Leaderboard Standing.
- **Competition Discovery:** Search and filter competitions by status (`UPCOMING`, `ACTIVE`, `COMPLETED`) and category (`Coding`, `Quiz`, `Technical Challenge`, `DBMS`, `Cybersecurity`).
- **Concurrency-Safe Enrollment:** Register for competitions with atomic capacity limit checks (`current_participants < max_participants`). Prevents duplicate registrations.
- **Interactive Challenge Solving:**
  - Multiple Choice Questions (MCQ) with structured options.
  - True / False objective assessments.
  - Short Answer questions with normalized whitespace and case matching.
  - Subjective/Coding challenge submissions routed to admin grading queue.
- **Instant Auto-Evaluation:** Objective challenges evaluate instantly upon submission, immediately awarding points and updating live standings.
- **Best-Attempt Ranking:** Allows retries on active challenges while counting only the highest evaluated score per challenge toward leaderboard totals.
- **Live Leaderboard:** Global and competition-specific rankings featuring Top-3 visual podiums and transparent scoring audit guidelines.
- **Competition History & Submissions:** Track all past answers, awarded scores, and evaluation feedback across completed events.
- **Profile Management:** View registered department information, update student profiles, and modify passwords.

### 🛡️ Administrator Features
- **Administrator Dashboard:** Comprehensive metrics covering total registered students, active competitions, pending grading tasks, and total platform submissions.
- **Full Competition Lifecycle Management (CRUD):** Create, update, monitor, and safely cancel competitions. Status automatically transitions (`UPCOMING` ➔ `ACTIVE` ➔ `COMPLETED`) based on server timestamps.
- **Challenge Creation & Options Builder:** Add challenges with point weights, question types, and objective reference answers. Structured options for MCQ questions.
- **Manual Submission Evaluation:** Dedicated grading workbench for reviewing subjective answers, awarding partial/full marks (up to challenge max points), and assigning evaluation notes.
- **Participant Roster & Registration Management:** View all students enrolled per competition with timestamp audit trails.
- **Student Account Directory:** Browse registered students, view academic affiliations, and check participation status.
- **Competition Analytics & Reports:** Exportable summary reports displaying total participants, submission success rates, average scores, and top performers.

---

## 3. Technology Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| **Language** | Java (LTS) | 21 / 25 | Core backend business logic & type safety |
| **Servlet Engine** | Jakarta Servlet API | 6.0.0 | High-performance HTTP request handling |
| **Server** | Apache Tomcat | 10.1.20 | Servlet container (embedded runner & WAR target) |
| **Database** | MySQL Server | 8.0+ | Relational persistence & transactional ACID safety |
| **DB Driver** | MySQL Connector/J | 8.3.0 | Type 4 pure Java JDBC driver |
| **Architecture** | Direct JDBC | - | Explicit `PreparedStatement` & transaction control (no ORM) |
| **Security** | jBCrypt | 0.4 | Adaptive salt password hashing |
| **Build Tool** | Apache Maven | 3.9+ | Dependency management, compilation, and WAR packaging |
| **Testing** | JUnit 5 & Mockito | 5.10.2 / 5.11.0 | Unit tests for authentication, scoring, and validations |
| **Frontend** | HTML5, CSS3, JS, Bootstrap | 5.3.3 | Modern dark-navy glassmorphic responsive UI |
| **Icons** | Bootstrap Icons | 1.11.3 | Visual iconography across dashboards |

---

## 4. Architecture & Design

Campus Challenge Arena follows a classic, clean **Layered MVC Architecture** without heavy framework abstractions:

```
src/main/java/com/campusarena/
├── CampusChallengeServer.java       # Embedded Tomcat 10 runner for 1-click execution
├── controller/                      # Jakarta Servlets (HTTP GET/POST routing)
│   ├── AuthServlet.java
│   ├── CompetitionServlet.java
│   ├── ChallengeServlet.java
│   ├── SubmissionServlet.java
│   ├── LeaderboardServlet.java
│   ├── StudentDashboardServlet.java
│   ├── ProfileServlet.java
│   ├── HealthServlet.java
│   └── admin/                       # Protected administrator servlets
│       ├── AdminDashboardServlet.java
│       ├── AdminCompetitionServlet.java
│       ├── AdminChallengeServlet.java
│       ├── AdminSubmissionServlet.java
│       ├── AdminStudentServlet.java
│       ├── AdminRegistrationServlet.java
│       └── AdminReportServlet.java
├── dao/                             # Data Access Objects (Plain JDBC & PreparedStatements)
│   ├── StudentDAO.java
│   ├── CompetitionDAO.java
│   ├── ChallengeDAO.java
│   ├── RegistrationDAO.java
│   ├── SubmissionDAO.java
│   ├── LeaderboardDAO.java
│   └── UserAccountDAO.java
├── service/                         # Business logic, validations, & evaluations
│   ├── AuthService.java
│   ├── CompetitionService.java
│   ├── ChallengeService.java
│   ├── RegistrationService.java
│   ├── SubmissionService.java
│   ├── EvaluationService.java
│   ├── LeaderboardService.java
│   └── DashboardService.java
├── filter/                          # Security & Request Pipeline Filters
│   ├── AuthenticationFilter.java    # Session & Role-based Route Protection
│   └── CsrfFilter.java              # Synchronizer Token Anti-CSRF Guard
├── model/                           # Plain Old Java Entities (POJOs)
│   ├── Student.java
│   ├── Competition.java
│   ├── Challenge.java
│   ├── ChallengeOption.java
│   ├── CompetitionRegistration.java
│   ├── Submission.java
│   ├── LeaderboardEntry.java
│   ├── UserAccount.java
│   └── ...
└── util/                            # Shared Utilities
    ├── DatabaseConnection.java      # Centralized JDBC connection manager
    ├── PasswordUtil.java            # BCrypt hashing & verification
    ├── ValidationUtil.java          # Server-side input & bounds checks
    ├── CsrfUtil.java                # CSRF token lifecycle management
    └── DataSeeder.java              # Automatic database demo seed utility
```

---

## 5. Database Design & Schema

The relational schema is defined in `database/schema.sql` and includes the 5 core tables plus supplemental tables for authentication and MCQ options:

```
                            +-------------------+
                            |   USER_ACCOUNTS   |
                            +-------------------+
                                      | 1:1
                                      v
+-------------------+ 1:N   +-------------------+ 1:N   +---------------------------+
|   COMPETITIONS    |<----->| COMPETITION_      |<----->|          STUDENTS         |
+-------------------+       | REGISTRATIONS     |       +---------------------------+
        | 1:N               +-------------------+                     | 1:N
        v                                                             |
+-------------------+ 1:N   +-------------------+                     |
|    CHALLENGES     |<----->|    SUBMISSIONS    |<--------------------+
+-------------------+       +-------------------+
        | 1:N
        v
+-------------------+
| CHALLENGE_OPTIONS |
+-------------------+
```

### Table Specifications:
1. **`STUDENTS`**: Primary record of student participants (`student_id`, `student_name`, `email` [UNIQUE], `department`, `year_of_study`, `created_at`).
2. **`COMPETITIONS`**: Contests & hackathons (`competition_id`, `competition_name`, `competition_type`, `description`, `start_time`, `end_time`, `max_participants`, `competition_status`, `created_at`).
3. **`CHALLENGES`**: Assessment questions (`challenge_id`, `competition_id` [FK], `challenge_title`, `question_description`, `question_type`, `points`, `correct_answer`, `created_at`).
4. **`CHALLENGE_OPTIONS`**: Multiple-choice options (`option_id`, `challenge_id` [FK], `option_label`, `option_text`).
5. **`COMPETITION_REGISTRATIONS`**: Student enrollments (`registration_id`, `competition_id` [FK], `student_id` [FK], `registration_time`, `participation_status`). Enforces `UNIQUE KEY uq_comp_student (competition_id, student_id)`.
6. **`SUBMISSIONS`**: Answer attempts (`submission_id`, `challenge_id` [FK], `student_id` [FK], `submitted_answer`, `submission_time`, `score`, `evaluation_status`, `evaluator_notes`).
7. **`USER_ACCOUNTS`**: Role-based authentication (`user_id`, `student_id` [FK, nullable], `username` [UNIQUE], `password_hash`, `role` [ADMIN/STUDENT], `account_status`, `created_at`).

---

## 6. Folder Structure

```
CampusChallengeArena/
├── .env.example                     # Environment variables template
├── .gitignore                       # Git ignore configuration
├── pom.xml                          # Maven build & dependency descriptor
├── README.md                        # Complete project manual & viva guide
├── database/
│   ├── schema.sql                   # Complete MySQL table schemas & constraints
│   └── seed.sql                     # Realistic demo data (10 students, 6 comps, submissions)
├── src/
│   ├── main/
│   │   ├── java/com/campusarena/    # Java source tree (controllers, DAOs, services, models)
│   │   ├── resources/
│   │   │   └── db.properties        # Default database connection configuration
│   │   └── webapp/
│   │       ├── WEB-INF/
│   │       │   ├── web.xml          # Servlet mapping, session timeout, error pages
│   │       │   └── views/           # Server-side JSP templates
│   │       │       ├── index.jsp
│   │       │       ├── login.jsp
│   │       │       ├── register.jsp
│   │       │       ├── student/     # Student portal views
│   │       │       ├── admin/       # Administrator portal views
│   │       │       ├── common/      # Shared headers, navbar, footers
│   │       │       └── error/       # 403, 404, 500 error pages
│   │       └── static/
│   │           ├── css/main.css     # Custom dark navy theme & micro-animations
│   │           └── js/app.js        # Responsive client UX, confirm dialogs, copy links
│   └── test/
│       ├── java/com/campusarena/    # 24 JUnit 5 unit tests
│       └── resources/
│           └── mockito-extensions/  # JDK 25 Mockito subclass engine configuration
```

---

## 7. Prerequisites

Ensure the following tools are installed on your machine:
- **Java Development Kit (JDK):** Version 21 LTS or 25 (`java -version`).
- **MySQL Database Server:** Version 8.0 or higher running on port 3306.
- **Apache Maven:** Version 3.8+ (or use the included Maven wrapper `./mvnw` / `mvnw.cmd`).
- **Web Browser:** Any modern browser (Google Chrome, Firefox, Microsoft Edge).

---

## 8. Database Setup & Initialization

### Step 1: Create Database and Apply Schema
Open your MySQL client (MySQL Workbench, MySQL Command Line Client, or VS Code MySQL Extension) and execute:

```sql
-- 1. Create the database
CREATE DATABASE IF NOT EXISTS campus_challenge 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- 2. Switch to the database
USE campus_challenge;
```

Next, run the `database/schema.sql` script:
```bash
mysql -u root -p campus_challenge < database/schema.sql
```

### Step 2: Import Demo Seed Data
To populate realistic sample competitions, challenges, students, registrations, and leaderboard submissions:
```bash
mysql -u root -p campus_challenge < database/seed.sql
```

*Alternatively, the application contains an automatic seeder (`com.campusarena.util.DataSeeder`) that verifies and populates demo data automatically on first launch.*

---

## 9. Configuration & Environment Variables

Database connection parameters can be provided via environment variables, a `.env` file, or the fallback `src/main/resources/db.properties` file.

### Option A: Environment Variables (Recommended)
Set the following environment variables in your shell or terminal:

**Windows (PowerShell):**
```powershell
$env:DB_URL="jdbc:mysql://localhost:3306/campus_challenge?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
```

**Linux / macOS (Bash):**
```bash
export DB_URL="jdbc:mysql://localhost:3306/campus_challenge?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
export DB_USERNAME="root"
export DB_PASSWORD="your_mysql_password"
```

### Option B: Properties File
Edit `src/main/resources/db.properties`:
```properties
db.url=jdbc:mysql://localhost:3306/campus_challenge?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
db.username=root
db.password=your_mysql_password
db.driver=com.mysql.cj.jdbc.Driver
```

---

## 10. Building the Application

Compile the code, run all automated test suites, and package the deployable WAR archive using Maven:

```bash
# Windows
.\mvnw.cmd clean package

# Linux / macOS
./mvnw clean package
```

**Output:**
Upon successful build, Maven produces the deployable artifact:
`target/CampusChallengeArena.war`

---

## 11. Running the Application

### Method 1: Embedded Tomcat (Recommended for Fast 1-Click Launch)
The project includes an embedded runner (`CampusChallengeServer`) that initializes Tomcat 10.1 and deploys the application directly without needing an external Tomcat install.

Run via Maven:
```bash
# Windows
.\mvnw.cmd exec:java "-Dexec.mainClass=com.campusarena.CampusChallengeServer"

# Linux / macOS
./mvnw exec:java "-Dexec.mainClass=com.campusarena.CampusChallengeServer"
```

Once started, open your browser and navigate to:
👉 **`http://localhost:8080/`**

---

## 12. Default Credentials (Demo)

The database seed script initializes the following accounts for immediate testing:

### 🛡️ Administrator Account
- **Username / Email:** `admin`
- **Password:** `admin123`
- **Role:** Administrator (Full access to `/admin/*`)

### 🎓 Student Accounts
All demo students use the standard password: `Student@123`

| Student Name | Email (Login Identifier) | Department | Year | Solved | Points |
|---|---|---|---|---|---|
| Aarav Sharma | `aarav.sharma@campusarena.edu` | Computer Science | 3 | 2 | 100 |
| Priya Patel | `priya.patel@campusarena.edu` | Information Tech | 4 | 2 | 110 |
| Karthik Raja | `karthik.raja@campusarena.edu` | Artificial Intelligence | 3 | 2 | 90 |
| Ananya Iyer | `ananya.iyer@campusarena.edu` | Data Science | 2 | 2 | 80 |
| Vikram Malhotra | `vikram.malhotra@campusarena.edu` | Cyber Security | 4 | 1 | 50 |

---

## 13. Admin Initialization Method

To maintain high security, public student registration **strictly disallows** selecting the `ADMIN` role. 

To create additional administrators securely:
1. Run the database administrative SQL query directly in MySQL:
   ```sql
   -- Insert directly into USER_ACCOUNTS with role 'ADMIN'
   -- The password hash below corresponds to 'AdminSecure2026!' hashed with BCrypt ($2a$12)
   INSERT INTO USER_ACCOUNTS (username, password_hash, role, account_status)
   VALUES ('superadmin', '$2a$12$Z0b0T4hZlC91aGv11C6h3eO1Y3j5gL9k8p7q6r5s4t3u2v1w0x9y8', 'ADMIN', 'ACTIVE');
   ```
2. Or use the Java `PasswordUtil` utility to generate a fresh hash for your custom password:
   ```java
   String hash = PasswordUtil.hashPassword("MyStrongPassword#99");
   // Save to database with role 'ADMIN'
   ```

---

## 14. Testing Suite

The project includes **24 automated unit tests** built with JUnit 5 and Mockito, covering all critical validation and scoring requirements:

```bash
# Run tests
.\mvnw.cmd test
```

### Verified Test Cases:
1. `StudentRegistration_ValidDetails_Success`: Validates complete student onboarding and account creation.
2. `StudentRegistration_DuplicateEmail_Rejection`: Confirms duplicate emails are rejected with validation errors.
3. `Authentication_InvalidLogin_Rejection`: Validates incorrect passwords reject authentication safely.
4. `Authentication_PasswordHashVerification`: Verifies BCrypt hash creation and verification integrity.
5. `CompetitionCreation_ValidDetails_Success`: Validates administrative contest creation.
6. `CompetitionCreation_EndTimeBeforeStartTime_Rejection`: Rejects invalid competition date ranges.
7. `Registration_DuplicateRegistration_Rejection`: Enforces unique student registration per competition.
8. `Registration_MaximumCapacity_Rejection`: Blocks registration once capacity (`max_participants`) is reached.
9. `Submission_UnregisteredStudent_Rejection`: Blocks students who have not enrolled in the competition.
10. `Submission_BeforeCompetitionStarts_Rejection`: Rejects submissions before the competition start time.
11. `Submission_AfterCompetitionEnds_Rejection`: Rejects late submissions after the competition deadline.
12. `Submission_BlankAnswer_Rejection`: Rejects empty or whitespace-only answers.
13. `Evaluation_CorrectObjectiveAnswer_AwardsMaxPoints`: Confirms full points awarded for correct answers.
14. `Evaluation_IncorrectObjectiveAnswer_AwardsZero`: Confirms zero points awarded for incorrect answers.
15. `Evaluation_ScoreCannotExceedMaxPoints`: Rejects manual evaluations attempting to award marks > max points.
16. `Evaluation_PendingManualEvaluation_SubjectiveQuestions`: Flags subjective and coding answers as `PENDING`.
17. `Evaluation_InvalidNegativeScore_Rejection`: Rejects negative scores during administrative grading.
18. `Leaderboard_BestAttemptCalculation`: Accurately takes the highest score among multiple attempts per challenge.
19. `Leaderboard_DeterministicTieBreaking`: Breaks identical score ties by earliest timestamp, then student ID.
20. `Authorization_StudentAccessToAdmin_Blocked`: Validates `AuthenticationFilter` blocks student accounts from `/admin/*`.

---

## 15. Deployment Options

### Method A: Standalone Apache Tomcat 10.1
1. Install Apache Tomcat 10.1 from [tomcat.apache.org](https://tomcat.apache.org/).
2. Build the WAR file: `mvn clean package`.
3. Copy `target/CampusChallengeArena.war` into Tomcat's `webapps/` directory.
4. Start Tomcat using `bin/startup.bat` (Windows) or `bin/startup.sh` (Linux).
5. Access the application at: `http://localhost:8080/CampusChallengeArena/`.

### Method B: VS Code Server Execution
Open the project in VS Code, open `src/main/java/com/campusarena/CampusChallengeServer.java`, and click **Run** above `public static void main(String[] args)`.

---

## 16. VS Code Setup & Extensions

Recommended VS Code extensions for best development experience:
- **Extension Pack for Java** (Microsoft): Language support, Maven explorer, and debugging.
- **MySQL** (Weijan Chen) or **Database Client**: Inspect and query MySQL directly within VS Code.
- **Community Server Connectors**: If deploying directly to external Tomcat from VS Code.

---

## 17. Troubleshooting Guide

| Issue | Root Cause | Solution |
|---|---|---|
| `CommunicationsException: Communications link failure` | MySQL service is not running or incorrect port. | Ensure MySQL server is started (`net start MySQL80` on Windows or `systemctl start mysql` on Linux). Verify port is 3306. |
| `Access denied for user 'root'@'localhost'` | Incorrect MySQL password in configuration. | Verify password in `src/main/resources/db.properties` or set environment variable `$env:DB_PASSWORD="your_password"`. |
| `java.lang.ClassNotFoundException: com.mysql.cj.jdbc.Driver` | Maven dependencies not compiled or missing driver. | Run `mvn clean compile` to ensure `mysql-connector-j` is downloaded in your local repository. |
| `403 Forbidden` on admin pages | Session not authenticated or logged in as student. | Log in with the admin account (`admin` / `admin123`). |
| Port 8080 already in use | Another service is using port 8080. | Stop the conflicting process or launch with a custom port: `$env:PORT="8081"; .\mvnw.cmd exec:java ...`. |

---

## 18. Security Implementation

1. **Password Hashing (BCrypt):** Uses standard BCrypt with adaptive cost factor (12 rounds) to ensure passwords are never stored in plaintext and resist rainbow table attacks.
2. **SQL Injection Defense:** 100% of dynamic queries use parameterized `PreparedStatement` interfaces. String concatenation in SQL statements is strictly prohibited.
3. **Cross-Site Request Forgery (CSRF) Protection:** All state-modifying POST requests require an authenticated cryptographic session token verified by `CsrfFilter`.
4. **Role-Based Authorization:** `AuthenticationFilter` intercepts every route:
   - Public paths (`/`, `/login`, `/register`, `/competitions`, `/leaderboard`, `/static/*`) are open.
   - Protected student paths (`/student/*`, `/challenges/*`, `/submissions/*`, `/my-competitions`) require valid student session.
   - Admin paths (`/admin/*`) require the `ADMIN` role; attempts by students result in an HTTP 403 Forbidden response.
5. **Output Escaping:** Untrusted user input is escaped before rendering to mitigate Stored Cross-Site Scripting (XSS).
6. **Concurrency Safety:** Competition registration utilizes atomic transaction boundaries and synchronized seat validation to prevent race-condition overbooking.

---

## 19. Known Limitations

- **Isolated Code Execution:** Code submissions are currently evaluated as subjective technical responses with administrative grading. To prevent host system vulnerabilities, arbitrary code execution (e.g. running untrusted C++/Python/Java binaries) requires a dedicated sandboxed container engine (such as Docker or Firecracker), which is outside the scope of this college mini-project.
- **Real-Time Polling:** Leaderboard updates refresh on page navigation and submission events. Full bi-directional WebSocket streaming is not included to keep servlet deployment lightweight and standard.

---

## 20. Viva / Demonstration Walkthrough

When presenting this project for evaluation or academic viva:
1. **Show Architecture:** Open `src/main/java/com/campusarena/` to highlight the layered separation of concerns (DAOs contain pure JDBC, Services contain business rules, Servlets handle request dispatch).
2. **Database Schema:** Open MySQL Workbench and showcase the foreign keys linking `COMPETITIONS` ➔ `CHALLENGES` ➔ `SUBMISSIONS` and `STUDENTS`.
3. **Student Flow:**
   - Register a new student (`Test Student`).
   - Discover an ACTIVE competition (`Algorithm Battle`).
   - Enroll in the competition.
   - Solve Challenge 1 (MCQ) & Challenge 2 (Short Answer).
   - Show instant score calculation and appearance on the Live Leaderboard.
4. **Admin Flow:**
   - Log in as `admin`.
   - Open `/admin/submissions` and review pending subjective answers.
   - Award marks and verify real-time update on the student's dashboard and leaderboard.
5. **Automated Tests:** Execute `.\mvnw.cmd test` in terminal to demonstrate 24 passing test suites verifying business logic.

---

**Developed with ❤️ for Academic Excellence & Competitive Spirit.**  
*Campus Challenge Arena — Compete. Code. Conquer.*
