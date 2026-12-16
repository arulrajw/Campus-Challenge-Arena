const state = {
  page: 'landing',
  activeRole: 'student', // 'student' or 'admin'
  authTab: 'login',      // 'login' or 'register'
  authRole: 'student',   // 'student' or 'admin'
  currentUser: {
    id: null,
    name: 'Guest Student',
    email: '',
    role: 'student',
    department: 'Computer Science',
    year: '2nd year',
    avatar: 'GS',
    points: 0,
    rank: '—',
    bio: ''
  },
  adminUser: {
    id: null,
    name: 'Administrator',
    email: '',
    role: 'admin',
    department: 'Faculty Admin',
    year: 'Faculty Lead',
    avatar: 'AD',
    points: 0,
    rank: 'Faculty Lead',
    bio: 'Faculty coordinator managing collegiate hackathons and coding tournaments.'
  },
  competitions: [],
  challenges: [],
  submissions: [],
  studentsList: [],
  enrolled: [],
  solved: [],
  history: [],
  examAttempts: [],
  activeOngoingAttempt: null,
  activeExam: null,
  examTimerInterval: null,
  latestResult: null,
  testTabFilter: 'all',
  adminCompSearch: '',
  adminCompStatus: 'all',
  adminCompType: 'all',
  adminCompSort: 'newest',
  adminChallengeSearch: '',
  adminChallengeComp: 'all',
  adminChallengeDiff: 'all',
  adminChallengeCat: 'all',
  adminChallengePub: 'all',
  adminChallengeSort: 'newest'
};

const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];

const pageNames = {
  landing: 'Home / Welcome',
  auth: 'Sign In / Register',
  dashboard: 'Dashboard',
  competitions: 'Competitions',
  'my-tests': 'My Tests',
  challenges: 'Practice Challenges',
  submissions: 'My Submissions',
  leaderboard: 'Campus Leaderboard',
  results: 'Exam Results & Scorecard',
  history: 'Activity History',
  admin: 'Administrator Dashboard',
  'admin-tests': 'Test Management',
  'admin-competitions': 'Competition Management',
  'admin-challenges': 'Challenge Management',
  'admin-attempts': 'Student Exam Attempts',
  students: 'Student Directory',
  reports: 'Reports & Analytics',
  profile: 'My Profile'
};

function escapeHTML(s=''){
  return String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function toast(message, type='success'){
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  $('#toastRegion')?.append(el);
  setTimeout(()=>el.remove(), 3200);
}

const api = {
  async get(url){
    try {
      const res = await fetch(url);
      if(!res.ok) return null;
      return await res.json();
    } catch(e){
      console.warn('GET error:', url, e);
      return null;
    }
  },
  async post(url, data){
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Role': state.activeRole || 'student'
        },
        body: JSON.stringify(data)
      });
      const d = await res.json().catch(()=>null);
      return { ok: res.ok, status: res.status, data: d };
    } catch(e){
      console.error('POST error:', url, e);
      return { ok: false, error: e };
    }
  },
  async put(url, data){
    try {
      const res = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Role': state.activeRole || 'student'
        },
        body: JSON.stringify(data)
      });
      const d = await res.json().catch(()=>null);
      return { ok: res.ok, status: res.status, data: d };
    } catch(e){
      console.error('PUT error:', url, e);
      return { ok: false, error: e };
    }
  },
  async delete(url){
    try {
      const res = await fetch(url, {
        method: 'DELETE',
        headers: {
          'X-User-Role': state.activeRole || 'student'
        }
      });
      const d = await res.json().catch(()=>null);
      return { ok: res.ok, status: res.status, data: d };
    } catch(e){
      console.error('DELETE error:', url, e);
      return { ok: false, error: e };
    }
  }
};

async function fetchDatabaseData(){
  try {
    const [comps, chals, subs, studs, regs, attempts] = await Promise.all([
      api.get('/api/competitions'),
      api.get('/api/challenges'),
      api.get('/api/submissions'),
      api.get('/api/students'),
      api.get('/api/competition-registrations'),
      api.get('/api/exam-attempts')
    ]);

    if(Array.isArray(comps)) {
      state.competitions = comps.map(c => {
        const duration = c.durationMinutes || 60;
        const durText = duration < 60 ? `${duration} min` : (Math.floor(duration/60) + 'h' + (duration%60 ? ' ' + (duration%60) + 'm' : ''));
        const statusVal = (c.competitionStatus || 'ACTIVE').toUpperCase();
        return {
          id: c.competitionId,
          title: c.competitionName,
          category: c.competitionType || 'Coding',
          desc: c.description || c.shortDescription || 'Collegiate assessment examination.',
          shortDescription: c.shortDescription || c.description || '',
          detailedDescription: c.detailedDescription || c.rulesAndGuidelines || c.instructions || '',
          bannerUrl: c.bannerUrl || '',
          registrationStartTime: c.registrationStartTime,
          registrationEndTime: c.registrationEndTime,
          teamSizeLimit: c.teamSizeLimit || 1,
          maxParticipants: c.maxParticipants || 100,
          eligibilityCriteria: c.eligibilityCriteria || '',
          rulesAndGuidelines: c.rulesAndGuidelines || c.instructions || '',
          organizerDepartment: c.organizerDepartment || 'Department of Computer Science',
          competitionStatus: c.competitionStatus || 'ACTIVE',
          publicationStatus: c.publicationStatus || 'PUBLISHED',
          createdAt: c.createdAt,
          updatedAt: c.updatedAt || c.createdAt,
          icon: c.competitionType === 'Design' ? '🎨' : c.competitionType === 'AI / ML' ? '🤖' : '💻',
          tone: c.competitionType === 'Design' ? 'tint-pink' : c.competitionType === 'AI / ML' ? 'tint-cyan' : 'tint-purple',
          status: statusVal === 'ACTIVE' || statusVal === 'LIVE' ? 'Available' : statusVal === 'UPCOMING' ? 'Scheduled' : statusVal === 'DRAFT' ? 'Draft' : 'Closed',
          tag: statusVal === 'ACTIVE' || statusVal === 'LIVE' ? 'tag-green' : statusVal === 'UPCOMING' ? 'tag-orange' : statusVal === 'DRAFT' ? 'tag-gray' : 'tag-pink',
          date: c.startTime ? new Date(c.startTime).toLocaleDateString('en-US', {month:'short',day:'2-digit',year:'numeric'}) : 'Active Now',
          startTime: c.startTime,
          endTime: c.endTime,
          durationMinutes: duration,
          durationText: durText,
          negativeMarking: c.negativeMarking != null ? c.negativeMarking : 0.0,
          totalMarks: c.totalMarks || 100,
          instructions: c.instructions || '1. Read questions carefully.\n2. Maintain full-screen mode.\n3. Automatic submission at deadline.',
          maxAttempts: c.maxAttempts || 1,
          showResultsImmediately: c.showResultsImmediately != null ? c.showResultsImmediately : true,
          participants: c.participantCount || 0,
          points: c.totalMarks || 100,
          progress: 0,
          raw: c
        };
      });
    }

    if(Array.isArray(chals)) {
      state.challenges = chals.map(ch => {
        const isCoding = (ch.questionType || '').toUpperCase() === 'CODING';
        const comp = Array.isArray(comps) ? comps.find(x => x.competitionId === ch.competitionId) : null;
        return {
          id: ch.challengeId,
          competitionId: ch.competitionId,
          competitionName: ch.competitionName || (comp ? comp.competitionName : ('Test #' + ch.competitionId)),
          title: ch.challengeTitle,
          shortDescription: ch.shortDescription || (ch.questionDescription ? (ch.questionDescription.length > 90 ? ch.questionDescription.slice(0, 87) + '...' : ch.questionDescription) : ''),
          category: ch.category || (isCoding ? 'Algorithms' : 'Computer Science'),
          questionType: isCoding ? 'CODING' : 'MCQ',
          difficulty: ch.difficulty || (ch.points >= 150 ? 'Hard' : ch.points >= 50 ? 'Medium' : 'Easy'),
          level: ch.difficulty || (ch.points >= 150 ? 'Hard' : ch.points >= 50 ? 'Medium' : 'Easy'),
          points: ch.points || (isCoding ? 100 : 20),
          negativeMarking: ch.negativeMarking != null ? ch.negativeMarking : 0.0,
          desc: ch.questionDescription || 'Solve this challenge to earn points.',
          questionDescription: ch.questionDescription || '',
          correctAnswer: ch.correctAnswer || '',
          starterCode: ch.starterCode || '',
          testCases: ch.testCases || '',
          supportedLanguages: ch.supportedLanguages || 'JavaScript, Python, Java, C++',
          inputFormat: ch.inputFormat || '',
          outputFormat: ch.outputFormat || '',
          constraints: ch.constraints || '',
          sampleInput: ch.sampleInput || '',
          sampleOutput: ch.sampleOutput || '',
          explanation: ch.explanation || '',
          timeLimitSeconds: ch.timeLimitSeconds != null ? ch.timeLimitSeconds : 2.0,
          memoryLimitMb: ch.memoryLimitMb != null ? ch.memoryLimitMb : 256,
          publicationStatus: ch.publicationStatus || 'PUBLISHED',
          startTime: ch.startTime,
          endTime: ch.endTime,
          createdAt: ch.createdAt,
          updatedAt: ch.updatedAt || ch.createdAt,
          options: Array.isArray(ch.options) ? ch.options : [],
          icon: isCoding ? '💻' : '📝',
          tone: isCoding ? 'tint-orange' : 'tint-purple',
          time: isCoding ? '45 min' : '15 min',
          raw: ch
        };
      });
    }

    if(Array.isArray(subs)) {
      state.submissions = subs.map(s => ({
        id: 'SUB-' + s.submissionId,
        rawId: s.submissionId,
        challengeId: s.challengeId,
        challenge: s.challengeTitle || ('Challenge #' + s.challengeId),
        studentId: s.studentId,
        student: s.studentName || ('Student #' + s.studentId),
        type: s.questionType || 'Coding',
        date: s.submissionTime ? new Date(s.submissionTime).toLocaleDateString('en-US', {month:'short',day:'2-digit'}) : 'Recent',
        status: s.evaluationStatus === 'EVALUATED' ? 'Evaluated' : s.evaluationStatus === 'REJECTED' ? 'Rejected' : 'Under review',
        score: s.score > 0 ? `${s.score} / 100` : '—',
        answer: s.submittedAnswer
      }));
    }

    if(Array.isArray(studs)) {
      state.studentsList = studs.map(st => {
        const initials = st.studentName ? st.studentName.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase() : 'ST';
        return {
          id: 'STU-' + st.studentId,
          rawId: st.studentId,
          name: st.studentName,
          email: st.email,
          dept: st.department || 'Computer Science',
          year: (st.yearOfStudy || 1) + (st.yearOfStudy === 1 ? 'st year' : st.yearOfStudy === 2 ? 'nd year' : st.yearOfStudy === 3 ? 'rd year' : 'th year'),
          status: 'Active',
          avatar: initials
        };
      });
    }

    if(Array.isArray(regs)) {
      state.enrolled = state.currentUser?.rawId
        ? regs.filter(r => r.studentId === state.currentUser.rawId).map(r => r.competitionId)
        : regs.map(r => r.competitionId);
    }

    let studentEarned = 0;
    if(Array.isArray(subs) && state.currentUser?.rawId) {
      state.solved = subs.filter(s => s.studentId === state.currentUser.rawId).map(s => s.challengeId);
      studentEarned += subs.filter(s => s.studentId === state.currentUser.rawId).reduce((acc, s) => acc + (s.score || 0), 0);
    }

    if(Array.isArray(attempts)) {
      state.examAttempts = attempts;
      if(state.currentUser?.rawId) {
        const studentAttempts = attempts.filter(a => a.studentId === state.currentUser.rawId);
        const examScore = studentAttempts.filter(a => a.status === 'SUBMITTED').reduce((acc, a) => acc + (a.score || 0), 0);
        studentEarned += examScore;
        const nowMs = Date.now();
        state.activeOngoingAttempt = studentAttempts.find(a => 
          a.status === 'IN_PROGRESS' && new Date(a.deadline).getTime() > nowMs
        ) || null;
      }
    }

    if(state.currentUser && studentEarned > 0) {
      state.currentUser.points = Math.round(100 + studentEarned);
    }

    render();
  } catch(e){
    console.error('Error loading data from MySQL:', e);
  }
}

function saveState(){
  try{
    localStorage.setItem('cca-demo-state', JSON.stringify({
      activeRole: state.activeRole,
      currentUser: state.currentUser,
      adminUser: state.adminUser,
      enrolled: state.enrolled,
      solved: state.solved,
      history: state.history
    }));
  } catch(e){}
}

function loadState(){
  try{
    const saved = JSON.parse(localStorage.getItem('cca-demo-state'));
    if(saved) {
      if(saved.activeRole) state.activeRole = saved.activeRole;
      if(saved.currentUser && saved.currentUser.name !== 'Guest Student') state.currentUser = saved.currentUser;
      if(saved.adminUser && saved.adminUser.name !== 'Administrator') state.adminUser = saved.adminUser;
      if(Array.isArray(saved.enrolled)) state.enrolled = saved.enrolled;
      if(Array.isArray(saved.solved)) state.solved = saved.solved;
      if(Array.isArray(saved.history)) state.history = saved.history;
    }
  } catch(e){}
}

function getActiveUser(){
  return state.activeRole === 'admin' ? state.adminUser : state.currentUser;
}

function switchRole(role){
  state.activeRole = role;
  updateUserUI();
  saveState();
  toast(`Switched to ${role === 'admin' ? 'Administrator' : 'Student'} profile.`);
}

function updateUserUI(){
  const user = getActiveUser();
  const isAdmin = state.activeRole === 'admin';

  // Update sidebar profile
  const sbAvatar = $('#sidebarAvatar');
  const sbName = $('#sidebarName');
  const sbRole = $('#sidebarRole');
  if(sbAvatar) {
    sbAvatar.textContent = user.avatar;
    sbAvatar.className = `avatar ${isAdmin ? 'avatar-orange' : 'avatar-purple'}`;
  }
  if(sbName) sbName.textContent = user.name;
  if(sbRole) sbRole.textContent = isAdmin ? 'Faculty Admin' : `${user.department} · Student`;

  // Update topbar profile
  const topAvatar = $('#topAvatar');
  const topName = $('#topName');
  const topRole = $('#topRole');
  if(topAvatar) {
    topAvatar.textContent = user.avatar;
    topAvatar.className = `avatar ${isAdmin ? 'avatar-orange' : 'avatar-purple'}`;
  }
  if(topName) topName.textContent = user.name;
  if(topRole) topRole.textContent = isAdmin ? 'Administrator' : 'Student';

  // Update role badge in topbar
  const roleTag = $('#roleTag');
  if(roleTag){
    roleTag.textContent = isAdmin ? 'Admin' : 'Student';
    roleTag.className = `role-badge-tag ${isAdmin ? 'role-badge-admin' : 'role-badge-student'}`;
  }
}

function pageHeading(title, subtitle, actions=''){
  return `<div class="page-heading"><div><p class="eyebrow">CAMPUS CHALLENGE ARENA</p><h1>${title}</h1><p>${subtitle}</p></div><div class="heading-actions">${actions}</div></div>`;
}

function statCard(icon, tone, value, label, change, foot='Compared with last month'){
  return `<article class="stat-card"><div class="stat-top"><div class="stat-icon ${tone}">${icon}</div><span class="stat-change">${change}</span></div><div class="stat-value">${value}</div><div class="stat-label">${label}</div><div class="stat-foot">${foot}</div></article>`;
}

function eventRow(c){
  return `<div class="competition-row"><div class="event-icon ${c.tone}">${c.icon}</div><div class="event-main"><strong>${escapeHTML(c.title)}</strong><small>${escapeHTML(c.category)} · ${c.participants} participants</small></div><div class="event-meta"><strong>${c.date}</strong><small><span class="tag ${c.tag}">${c.status}</span></small></div><button class="icon-btn" data-action="competition-details" data-id="${c.id}" aria-label="View ${escapeHTML(c.title)}">↗</button></div>`;
}

function activityRows(){
  return state.history.slice(0,5).map(a=>`<div class="activity-item"><div class="activity-dot tint-purple">${a[0]}</div><div><strong>${escapeHTML(a[1])}</strong><p>${escapeHTML(a[2])}</p><time>Recent activity</time></div></div>`).join('');
}

function progressPanel(){
  return `<section class="panel"><div class="panel-header"><div><h3>Skill progress</h3><p>Your learning journey at a glance</p></div><span class="tag tag-purple">Level 4</span></div><div class="panel-body">${[['Problem solving',78,'#795bf1'],['Frontend development',64,'#f16aa4'],['Data & AI',46,'#41c2d2'],['Creative thinking',86,'#ffa957']].map(x=>`<div class="skill-row"><div class="skill-row-head"><span>${x[0]}</span><span>${x[1]}%</span></div><div class="progress-wrap"><div class="progress-bar" style="width:${x[1]}%;background:${x[2]}"></div></div></div>`).join('')}<button class="btn btn-soft" data-page="challenges" style="width:100%;margin-top:7px">Improve your skills ↗</button></div></section>`;}

// ==========================================
// 1. LANDING PAGE VIEW
// ==========================================
function landing(){
  return `
    <section class="landing-hero">
      <div class="landing-hero-content">
        <div class="hero-badge-pill">✨ ALL-IN-ONE CAMPUS COMPETITION ARENA</div>
        <h1>Compete. Code. Conquer.<br>The Arena Built for Collegiate Builders.</h1>
        <p>Step into department-wide hackathons, solve real algorithmic challenges, climb live college leaderboards, and launch your software engineering journey with verified accolades.</p>
        <div class="hero-btn-group">
          <button class="btn btn-primary btn-large" data-page="auth" data-auth-tab="register" data-auth-role="student">🚀 Register as Student</button>
          <button class="btn btn-outline btn-large" data-page="auth" data-auth-tab="register" data-auth-role="admin">🛡️ Register as Faculty Admin</button>
          <button class="btn btn-soft btn-large" data-page="auth" data-auth-tab="login">🔑 Sign In to Arena</button>
        </div>
      </div>
      <div class="metrics-strip">
        <div class="metric-item"><strong>${state.studentsList.length}</strong><span>Registered Students</span></div>
        <div class="metric-item"><strong>${state.competitions.length}</strong><span>Active Hackathons</span></div>
        <div class="metric-item"><strong>${state.challenges.length}</strong><span>Live Challenges</span></div>
        <div class="metric-item"><strong>${state.submissions.length}</strong><span>Submissions</span></div>
      </div>
    </section>

    <div class="portal-switch-banner">
      <div>
        <strong>⚡ Instant Demo Access</strong>
        <p>Explore the two tailored dashboards directly without signing in:</p>
      </div>
      <div style="display:flex;gap:9px">
        <button class="btn btn-primary btn-small" data-action="go-student-dashboard">🎓 Open Student Dashboard</button>
        <button class="btn btn-outline btn-small" data-action="go-admin-dashboard">🛡️ Open Admin Dashboard</button>
      </div>
    </div>

    <div class="section-head" id="capabilities">
      <p class="eyebrow">ARENA CAPABILITIES</p>
      <h2>Built for Students. Commanded by Faculty.</h2>
      <p>Discover why collegiate programming clubs and academic departments trust Campus Challenge Arena to organize their technical symposiums.</p>
    </div>

    <div class="feature-quad-grid">
      <div class="feature-box">
        <div class="event-icon tint-purple">🏆</div>
        <h3>Collegiate Competitions</h3>
        <p>Timed coding sprints, algorithmic hackathons, and design showdowns with concurrency-safe registration caps.</p>
      </div>
      <div class="feature-box">
        <div class="event-icon tint-pink">⚡</div>
        <h3>Interactive Challenges</h3>
        <p>Practice objective assessments, algorithmic puzzles, and real-world system design questions with instant evaluation.</p>
      </div>
      <div class="feature-box">
        <div class="event-icon tint-cyan">♛</div>
        <h3>Live Leaderboards</h3>
        <p>Transparent deterministic scoring with top 3 podium honors, department trends, and one-click CSV rankings export.</p>
      </div>
      <div class="feature-box">
        <div class="event-icon tint-orange">🛡️</div>
        <h3>Faculty Command Center</h3>
        <p>Dedicated administration suite to schedule events, manage student rosters, and grade subjective solutions.</p>
      </div>
      <div class="feature-box">
        <div class="event-icon tint-green">✓</div>
        <h3>Automated Evaluations</h3>
        <p>Instant scoring on objective challenges with normalized string matching, ensuring immediate feedback for students.</p>
      </div>
      <div class="feature-box">
        <div class="event-icon tint-purple">📊</div>
        <h3>Department Analytics</h3>
        <p>Interactive participation charts and downloadable CSV reports for academic accreditation and audits.</p>
      </div>
    </div>

    <div class="section-head" id="competitions">
      <p class="eyebrow">FEATURED EVENTS</p>
      <h2>Live Competitions in the Arena</h2>
      <p>Join an active competition now or prepare for upcoming campus hackathons.</p>
    </div>
    <div class="cards-grid" style="margin-bottom:35px">
      ${state.competitions.length ? state.competitions.slice(0,3).map(competitionCard).join('') : `
        <div class="empty-state" style="grid-column:1/-1;padding:40px;background:white;border-radius:18px;border:1px dashed var(--border)">
          <div style="font-size:32px;margin-bottom:8px">🏆</div>
          <strong style="font-size:16px;color:var(--ink)">No Active Competitions Yet</strong>
          <p style="color:var(--muted);margin-top:6px">The arena database is clean and ready. Faculty administrators can schedule contests anytime.</p>
          <div style="margin-top:14px;display:flex;gap:10px;justify-content:center">
            <button class="btn btn-primary btn-small" data-page="auth" data-auth-tab="register" data-auth-role="admin">Register Faculty Admin</button>
            <button class="btn btn-soft btn-small" data-action="go-admin-dashboard">Open Admin Dashboard ↗</button>
          </div>
        </div>
      `}
    </div>

    <div class="section-head" id="how-it-works">
      <p class="eyebrow">WORKFLOW</p>
      <h2>How Campus Challenge Arena Works</h2>
      <p>Three simple steps from enrollment to conquering the campus leaderboard.</p>
    </div>
    <div class="workflow-row">
      <div class="step-card">
        <div class="step-num">01</div>
        <h4>Create Your Account</h4>
        <p>Register as a student with your academic department or sign up as faculty with your staff verification key.</p>
      </div>
      <div class="step-card">
        <div class="step-num">02</div>
        <h4>Compete & Code</h4>
        <p>Register for live hackathons, solve curated challenges, submit answers, and receive automated or faculty feedback.</p>
      </div>
      <div class="step-card">
        <div class="step-num">03</div>
        <h4>Climb the Standings</h4>
        <p>Earn points, conquer the campus leaderboard, earn podium honors, and export your verified audit records.</p>
      </div>
    </div>

    <div class="cta-banner-full">
      <div>
        <h3>Ready to level up your campus coding journey?</h3>
        <p>Join over 1,200 students competing in algorithms, AI, and design this semester.</p>
      </div>
      <div style="display:flex;gap:10px">
        <button class="btn btn-primary" data-page="auth" data-auth-tab="register" data-auth-role="student">Get Started Free →</button>
        <button class="btn btn-outline" style="background:#ffffff1f;color:white;border-color:#ffffff3d" data-page="auth" data-auth-tab="register" data-auth-role="admin">Faculty Registration</button>
      </div>
    </div>
  `;
}

// ==========================================
// 2. AUTHENTICATION (LOGIN & REGISTRATION) VIEW
// ==========================================
function authView(){
  const isLogin = state.authTab === 'login';
  const isStudent = state.authRole === 'student';

  return `
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <span class="brand-mark" style="margin:0 auto 12px;font-size:20px;width:44px;height:44px">✦</span>
          <h2>${isLogin ? 'Sign in to Campus Arena' : 'Create an Arena Account'}</h2>
          <p>${isLogin ? 'Welcome back! Choose your role and enter your credentials.' : 'Join the arena community as a Student or Faculty Administrator.'}</p>
        </div>

        <div class="auth-tab-pill-group">
          <button class="auth-tab-btn ${isLogin ? 'active' : ''}" data-action="set-auth-tab" data-tab="login">🔑 Sign In</button>
          <button class="auth-tab-btn ${!isLogin ? 'active' : ''}" data-action="set-auth-tab" data-tab="register">✨ Register New Account</button>
        </div>

        <div class="role-select-strip">
          <div class="role-chip ${isStudent ? 'selected' : ''}" data-action="set-auth-role" data-role="student">
            <span>🎓</span> Student Account
          </div>
          <div class="role-chip ${!isStudent ? 'selected' : ''}" data-action="set-auth-role" data-role="admin">
            <span>🛡️</span> Administrator
          </div>
        </div>

        <div class="demo-fill-box">
          <small>⚡ 1-Click Test Accounts (Demo Fillers)</small>
          <div class="demo-buttons-row">
            <button class="demo-quick-btn" data-action="fill-demo" data-target="student">Fill Student (Arul Raj - CS)</button>
            <button class="demo-quick-btn" data-action="fill-demo" data-target="admin">Fill Admin (Dr. Elena Sharma)</button>
          </div>
        </div>

        <form id="authForm" data-mode="${isLogin ? 'login' : 'register'}" data-role="${state.authRole}">
          ${!isLogin ? `
            <div class="field">
              <label for="authName">${isStudent ? 'FULL STUDENT NAME' : 'FACULTY / ADMIN NAME'}</label>
              <input id="authName" required placeholder="${isStudent ? 'e.g. Arul Raj' : 'e.g. Dr. Elena Sharma'}">
            </div>
          ` : ''}

          <div class="field">
            <label for="authEmail">${isStudent ? 'CAMPUS EMAIL ADDRESS' : 'FACULTY / INSTITUTIONAL EMAIL'}</label>
            <input id="authEmail" type="email" required placeholder="${isStudent ? 'student@campus.edu' : 'admin@campus.edu'}">
          </div>

          ${!isLogin ? `
            <div class="form-grid">
              <div class="field">
                <label for="authDept">ACADEMIC DEPARTMENT</label>
                <select id="authDept">
                  <option>Computer Science</option>
                  <option>Information Technology</option>
                  <option>AI & Data Science</option>
                  <option>Electronics</option>
                  ${!isStudent ? '<option>Dean of Computing / Faculty Administration</option>' : ''}
                </select>
              </div>
              <div class="field">
                <label for="authExtra">${isStudent ? 'ACADEMIC YEAR' : 'STAFF DESIGNATION'}</label>
                ${isStudent ? `
                  <select id="authExtra">
                    <option>1st year</option>
                    <option selected>2nd year</option>
                    <option>3rd year</option>
                    <option>4th year</option>
                  </select>
                ` : `
                  <input id="authExtra" value="Faculty Coordinator" placeholder="e.g. Professor / Coordinator">
                `}
              </div>
            </div>

            ${!isStudent ? `
              <div class="field">
                <label for="adminKey">ADMIN SECURITY ACCESS CODE</label>
                <input id="adminKey" value="ARENA2026" required placeholder="Security code (Demo: ARENA2026)">
                <small style="color:var(--muted);font-size:10px">Default institutional passkey is <b>ARENA2026</b> for verified staff.</small>
              </div>
            ` : ''}
          ` : ''}

          <div class="field">
            <label for="authPassword">PASSWORD</label>
            <input id="authPassword" type="password" required placeholder="Enter your password">
          </div>

          ${!isLogin ? `
            <div class="field">
              <label for="authConfirmPassword">CONFIRM PASSWORD</label>
              <input id="authConfirmPassword" type="password" required placeholder="Confirm your password">
            </div>
          ` : ''}

          <button class="btn btn-primary" type="submit" style="width:100%;margin-top:10px;padding:12px">
            ${isLogin ? `Sign In as ${isStudent ? 'Student' : 'Administrator'} →` : `Register New ${isStudent ? 'Student' : 'Admin'} Account 🚀`}
          </button>
        </form>

        <div style="margin-top:20px;text-align:center;font-size:11px;color:var(--muted)">
          ${isLogin ? `
            <span>Don't have an account? <button class="link-button" data-action="set-auth-tab" data-tab="register">Register here</button></span>
          ` : `
            <span>Already have an account? <button class="link-button" data-action="set-auth-tab" data-tab="login">Sign in here</button></span>
          `}
        </div>
      </div>
    </div>
  `;
}

// ==========================================
// 3. STUDENT DASHBOARD VIEW
// ==========================================
function testCard(c){
  const studentId = state.currentUser?.rawId;
  const compChallenges = state.challenges.filter(ch => ch.competitionId === c.id);
  const qCount = compChallenges.length;
  const totalMarks = compChallenges.length > 0 ? compChallenges.reduce((acc, ch) => acc + (ch.points || 0), 0) : (c.totalMarks || 0);
  
  // Find student attempt
  const studentAttempts = state.examAttempts.filter(a => a.competitionId === c.id && (!studentId || a.studentId === studentId));
  const activeAttempt = studentAttempts.find(a => a.status === 'IN_PROGRESS' && new Date(a.deadline).getTime() > Date.now());
  const completedAttempt = studentAttempts.find(a => a.status === 'SUBMITTED' || a.status === 'EXPIRED');

  const joined = state.enrolled.includes(c.id);
  let statusBadge = joined ? `<span class="tag tag-green">✓ Registered</span>` : `<span class="tag tag-gray">○ Not Joined</span>`;
  let actionButtons = '';

  if (!joined) {
    actionButtons = `
      <button class="btn btn-outline btn-small" data-action="view-test-instructions" data-id="${c.id}">📋 Instructions</button>
      <button class="btn btn-primary btn-small" data-action="join-competition" data-id="${c.id}">Join to Attend +</button>
    `;
  } else if (compChallenges.length === 0) {
    actionButtons = `
      <button class="btn btn-outline btn-small" data-action="view-test-instructions" data-id="${c.id}">📋 Rules</button>
      <button class="btn btn-soft btn-small" disabled style="opacity:0.6;cursor:not-allowed">No Questions Yet</button>
    `;
  } else if (activeAttempt) {
    statusBadge = `<span class="tag tag-orange">⏳ In Progress</span>`;
    actionButtons = `
      <button class="btn btn-outline btn-small" data-action="view-test-instructions" data-id="${c.id}">📋 Rules</button>
      <button class="btn btn-primary btn-small" style="background:linear-gradient(135deg,#f59e0b,#d97706);box-shadow:0 4px 14px rgba(245,158,11,0.35)" data-action="continue-test" data-id="${c.id}">Continue Test ↗</button>
    `;
  } else if (completedAttempt) {
    statusBadge = `<span class="tag tag-purple">✓ Score: ${completedAttempt.score}/${completedAttempt.maxScore}</span>`;
    actionButtons = `
      <button class="btn btn-soft btn-small" data-action="view-test-instructions" data-id="${c.id}">📋 Rules</button>
      <button class="btn btn-success btn-small" data-action="view-results" data-attempt-id="${completedAttempt.attemptId}">View Results 📊</button>
      <button class="btn btn-outline btn-small" data-action="prompt-start-test" data-id="${c.id}">Retake ↻</button>
    `;
  } else {
    actionButtons = `
      <button class="btn btn-outline btn-small" data-action="view-test-instructions" data-id="${c.id}">📋 Rules</button>
      <button class="btn btn-primary btn-small btn-attend" data-action="prompt-start-test" data-id="${c.id}">Start Test 🚀</button>
    `;
  }

  const negText = c.negativeMarking > 0 ? `-${c.negativeMarking} Neg Marking` : 'No Negative';

  return `
    <article class="challenge-card" style="border:1px solid #e2e8f0;transition:all 0.2s">
      <div class="challenge-card-top">
        <div class="event-icon ${c.tone || 'tint-purple'}">${c.icon || '📝'}</div>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
          <span class="tag tag-purple">⏱️ ${c.durationMinutes || 60} Mins</span>
          ${statusBadge}
        </div>
      </div>
      <h3 style="margin:0 0 6px">${escapeHTML(c.title)}</h3>
      <p style="margin:0 0 14px;color:var(--muted);font-size:12px;line-height:1.6">${escapeHTML(c.desc)}</p>
      
      <div class="card-tags" style="margin-bottom:16px">
        <span class="tag tag-gray">🏷️ ${escapeHTML(c.category || 'Online Assessment')}</span>
        <span class="tag tag-purple">📋 ${qCount} Questions</span>
        <span class="tag tag-green">🎯 ${totalMarks} Marks</span>
        <span class="tag ${c.negativeMarking > 0 ? 'tag-orange' : 'tag-gray'}">⚖️ ${negText}</span>
      </div>

      <div class="card-bottom">
        <small style="color:var(--muted)">📅 ${c.date || 'Available'}</small>
        <div style="display:flex;gap:8px">
          ${actionButtons}
        </div>
      </div>
    </article>
  `;
}

function dashboard(){
  const user = state.currentUser;
  const studentId = user.rawId;

  // Active ongoing attempt banner
  const studentAttempts = state.examAttempts.filter(a => !studentId || a.studentId === studentId);
  const nowMs = Date.now();
  const ongoing = studentAttempts.find(a => a.status === 'IN_PROGRESS' && new Date(a.deadline).getTime() > nowMs);
  const ongoingComp = ongoing ? state.competitions.find(c => c.id === ongoing.competitionId) : null;

  // Completed tests metrics
  const completed = studentAttempts.filter(a => a.status === 'SUBMITTED' || a.status === 'EXPIRED');
  const avgScore = completed.length > 0 
    ? Math.round(completed.reduce((acc, a) => acc + ((a.score / (a.maxScore || 1)) * 100), 0) / completed.length) + '%'
    : '—';

  return `
    <section class="welcome-banner" style="background:linear-gradient(112deg, #1e1b4b 0%, #312e81 45%, #4338ca 100%);box-shadow:0 15px 35px rgba(67,56,202,0.22)">
      <div>
        <p class="eyebrow" style="color:#c7d2fe">COLLEGIATE EXAMINATION & CODING ARENA</p>
        <h2>Welcome back, ${escapeHTML(user.name.split(' ')[0])} ✦</h2>
        <p>${escapeHTML(user.department || 'Computer Science')} · ${escapeHTML(user.year || '2nd year')} · Candidate ID: <strong style="color:#a5b4fc">STU-${studentId || '101'}</strong>. Real-time timer exams, algorithmic challenges, and certified assessments.</p>
        <div class="banner-actions">
          <button class="btn btn-primary" data-page="competitions" style="background:#fff;color:#4338ca;box-shadow:none">Explore Competitions 🏆</button>
          <button class="btn btn-glass" data-page="challenges" style="color:#fff;background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.25)">Practice Question Bank ⚡</button>
          <button class="btn btn-glass" data-page="results" style="color:#fff;background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.25)">View Past Results 📊</button>
        </div>
      </div>
      <div class="banner-art" aria-hidden="true" style="font-size:72px">🎓</div>
    </section>

    ${ongoing && ongoingComp ? `
      <div class="ongoing-exam-banner">
        <div class="ongoing-banner-left">
          <div class="ongoing-banner-icon">⚡</div>
          <div class="ongoing-banner-text">
            <h3>Examination in Progress: ${escapeHTML(ongoingComp.title)}</h3>
            <p>You have an active timed assessment session underway. The authoritative server timer is ticking.</p>
          </div>
        </div>
        <div>
          <button class="btn btn-primary btn-large" style="background:#f59e0b;color:#18181b;font-weight:800;border:0;box-shadow:0 4px 14px rgba(245,158,11,0.4)" data-action="continue-test" data-id="${ongoingComp.id}">
            Continue Test Now ↗
          </button>
        </div>
      </div>
    ` : ''}

    <div class="stats-grid">
      ${statCard('📝','tint-purple', state.competitions.length, 'Available Tests', 'Live Scheduled')}
      ${statCard('🏆','tint-pink', state.enrolled.length, 'Competitions Joined', 'Active Tracks')}
      ${statCard('🎯','tint-cyan', completed.length, 'Completed Tests', 'Evaluated')}
      ${statCard('📊','tint-orange', avgScore, 'Average Score', 'Campus Standing')}
    </div>

    <!-- Available & Upcoming Tests Section -->
    <section class="panel" style="margin-bottom:24px">
      <div class="panel-header">
        <div>
          <h3 style="font-size:16px">Available & Scheduled Examinations</h3>
          <p>Online assessments with authoritative countdown timers, question palettes, and instant evaluations.</p>
        </div>
        <button class="link-button" data-page="competitions">View All Competitions (${state.competitions.length}) ↗</button>
      </div>
      <div class="panel-body">
        <div class="cards-grid">
          ${state.competitions.length ? state.competitions.map(testCard).join('') : '<div class="empty-state" style="padding:28px">No examinations scheduled yet. Check back soon!</div>'}
        </div>
      </div>
    </section>

    <!-- Competitions & Recent Activity Split -->
    <div class="grid-2">
      <section class="panel">
        <div class="panel-header">
          <div><h3>Live Coding Competitions</h3><p>Compete with collegiate peers in hackathons</p></div>
          <button class="link-button" data-page="competitions">View all ↗</button>
        </div>
        <div class="panel-body">
          <div class="competition-list">
            ${state.competitions.length ? state.competitions.slice(0,3).map(eventRow).join('') : '<div class="empty-state">No competitions currently open.</div>'}
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-header">
          <div><h3>Recent Activity Feed</h3><p>Your latest submissions and test completions</p></div>
          <button class="link-button" data-page="results">Results History ↗</button>
        </div>
        <div class="panel-body">
          <div class="activity-list">${state.history.length ? activityRows() : '<div class="empty-state" style="padding:20px">No activity recorded yet. Start a test to see your history!</div>'}</div>
        </div>
      </section>
    </div>
  `;
}

function myTests(){
  const user = state.currentUser;
  const studentId = user.rawId;
  const filter = state.testTabFilter || 'all';

  const studentAttempts = state.examAttempts.filter(a => !studentId || a.studentId === studentId);
  const nowMs = Date.now();

  const filtered = state.competitions.filter(c => {
    const active = studentAttempts.find(a => a.competitionId === c.id && a.status === 'IN_PROGRESS' && new Date(a.deadline).getTime() > nowMs);
    const completed = studentAttempts.find(a => a.competitionId === c.id && (a.status === 'SUBMITTED' || a.status === 'EXPIRED'));

    if (filter === 'ongoing') return !!active;
    if (filter === 'completed') return !!completed;
    if (filter === 'available') return !active && !completed;
    return true;
  });

  return `
    ${pageHeading('My Examinations & Assessments', 'Official college test portal. Complete your scheduled tests, resume ongoing sessions, and review evaluation reports.', `
      <div style="display:flex;gap:8px">
        <span class="tag tag-green">● ${state.competitions.length} Tests in System</span>
        <button class="btn btn-outline btn-small" data-page="results">Past Results 📊</button>
      </div>
    `)}

    <div class="auth-tab-pill-group" style="max-width:520px;margin-bottom:20px">
      <button class="auth-tab-btn ${filter==='all'?'active':''}" data-action="set-test-filter" data-tab="all">All Tests (${state.competitions.length})</button>
      <button class="auth-tab-btn ${filter==='available'?'active':''}" data-action="set-test-filter" data-tab="available">Available Now</button>
      <button class="auth-tab-btn ${filter==='ongoing'?'active':''}" data-action="set-test-filter" data-tab="ongoing">In Progress</button>
      <button class="auth-tab-btn ${filter==='completed'?'active':''}" data-action="set-test-filter" data-tab="completed">Completed</button>
    </div>

    <div class="cards-grid">
      ${filtered.length ? filtered.map(testCard).join('') : `
        <div class="empty-state" style="grid-column:1/-1;padding:45px;background:#fff;border-radius:18px;border:1px dashed #cbd5e1">
          <div style="font-size:36px;margin-bottom:10px">📝</div>
          <strong style="font-size:16px;color:var(--ink)">No Tests Found in this Category</strong>
          <p style="color:var(--muted)">Check 'All Tests' or return to the overview dashboard.</p>
        </div>
      `}
    </div>
  `;
}

function resultsPage(){
  if (state.latestResult) {
    return renderScorecard(state.latestResult);
  }

  const studentId = state.currentUser?.rawId;
  const completedAttempts = state.examAttempts.filter(a => 
    (!studentId || a.studentId === studentId) && 
    (a.status === 'SUBMITTED' || a.status === 'EXPIRED')
  ).sort((a,b) => new Date(b.submittedTime || b.startTime) - new Date(a.submittedTime || a.startTime));

  return `
    ${pageHeading('Exam Results & Analytics', 'Comprehensive scorecards, performance metrics, and question-by-question answer reviews.', `
      <button class="btn btn-primary" data-page="competitions">Explore Competitions ↗</button>
    `)}

    <div class="panel">
      <div class="panel-header">
        <div>
          <h3>Your Completed Examinations</h3>
          <p>Verified scores evaluated authoritative server-side</p>
        </div>
        <span class="tag tag-purple">${completedAttempts.length} Assessments Completed</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ATTEMPT ID</th>
              <th>TEST NAME</th>
              <th>SUBMITTED DATE</th>
              <th>SCORE</th>
              <th>PERCENTAGE</th>
              <th>TIME TAKEN</th>
              <th>PROCTORING</th>
              <th>ACTION</th>
            </tr>
          </thead>
          <tbody>
            ${completedAttempts.length ? completedAttempts.map(a => {
              const comp = state.competitions.find(c => c.id === a.competitionId);
              const pct = a.maxScore > 0 ? Math.round((a.score / a.maxScore) * 100) : 0;
              const mins = Math.floor((a.timeTakenSeconds || 0) / 60);
              const secs = (a.timeTakenSeconds || 0) % 60;
              const timeStr = `${mins}m ${secs}s`;
              return `
                <tr>
                  <td><strong style="color:var(--purple)">ATM-${a.attemptId}</strong></td>
                  <td><b>${escapeHTML(a.competitionName || comp?.title || ('Test #' + a.competitionId))}</b></td>
                  <td>${a.submittedTime ? new Date(a.submittedTime).toLocaleString('en-US', {month:'short',day:'2-digit',hour:'2-digit',minute:'2-digit'}) : 'Recent'}</td>
                  <td><strong style="color:#059669">${a.score} / ${a.maxScore}</strong></td>
                  <td><span class="tag ${pct >= 75 ? 'tag-green' : pct >= 50 ? 'tag-orange' : 'tag-pink'}">${pct}%</span></td>
                  <td>${timeStr}</td>
                  <td><span class="tag ${a.violationsCount === 0 ? 'tag-green' : 'tag-orange'}">${a.violationsCount === 0 ? 'Clean' : (a.violationsCount + ' warning(s)')}</span></td>
                  <td>
                    <button class="btn btn-soft btn-small" data-action="view-results" data-id="${a.attemptId}" data-attempt-id="${a.attemptId}">
                      View Scorecard 📊
                    </button>
                  </td>
                </tr>
              `;
            }).join('') : `
              <tr><td colspan="8"><div class="empty-state" style="padding:30px"><div>📊</div><strong>No Exam Results Yet</strong><p style="color:var(--muted)">Complete an online examination to see your detailed scorecard and answers review here.</p></div></td></tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderScorecard(r){
  const comp = state.competitions.find(c => c.id === r.competitionId);
  const percentage = r.percentage != null ? r.percentage : (r.maxScore > 0 ? Math.round((r.score / r.maxScore) * 100) : 0);
  const grade = percentage >= 85 ? 'Distinction' : percentage >= 60 ? 'First Class' : percentage >= 40 ? 'Passed' : 'Needs Review';
  const mins = Math.floor((r.timeTakenSeconds || 0) / 60);
  const secs = (r.timeTakenSeconds || 0) % 60;
  const timeTakenStr = `${mins}m ${secs}s`;

  return `
    <div style="margin-bottom:18px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px">
      <button class="btn btn-outline btn-small" data-action="close-scorecard">← Back to Overview</button>
      <div style="display:flex;gap:8px">
        <button class="btn btn-outline btn-small" data-page="leaderboard">View Leaderboard ♛</button>
        <button class="btn btn-primary btn-small" data-action="print-scorecard">Print / Save PDF 🖨️</button>
      </div>
    </div>

    <section class="results-hero-panel">
      <div class="results-hero-top">
        <div class="results-hero-left">
          <p class="eyebrow" style="color:#a5b4fc">CAMPUS CHALLENGE ARENA — OFFICIAL EXAMINATION SCORECARD</p>
          <h1>${escapeHTML(r.competitionName || comp?.title || 'Examination Results')}</h1>
          <p>Candidate: <strong>${escapeHTML(r.studentName || state.currentUser.name)}</strong> · ID: STU-${r.studentId || state.currentUser.rawId || '101'} · Submitted: ${r.submittedTime ? new Date(r.submittedTime).toLocaleString() : 'Just now'}</p>
        </div>
        <div class="results-hero-score-badge">
          <div class="results-score-big">${r.score} <span style="font-size:22px;color:#94a3b8">/ ${r.maxScore}</span></div>
          <div class="results-score-sub">${percentage}% · Grade: ${grade}</div>
          <div style="margin-top:6px"><span class="tag tag-green">Rank #${r.rank || 1} of ${r.totalCandidates || 1} Candidates</span></div>
        </div>
      </div>

      <div class="results-stats-row">
        <div class="results-stat-box">
          <strong>${r.score} / ${r.maxScore}</strong>
          <small>Total Marks</small>
        </div>
        <div class="results-stat-box">
          <strong>${percentage}%</strong>
          <small>Accuracy Rate</small>
        </div>
        <div class="results-stat-box">
          <strong style="color:#34d399">${r.correctCount || 0}</strong>
          <small>Correct</small>
        </div>
        <div class="results-stat-box">
          <strong style="color:#f87171">${r.incorrectCount || 0}</strong>
          <small>Incorrect</small>
        </div>
        <div class="results-stat-box">
          <strong style="color:#cbd5e1">${r.unansweredCount || 0}</strong>
          <small>Unanswered</small>
        </div>
        <div class="results-stat-box">
          <strong>${timeTakenStr}</strong>
          <small>Time Taken</small>
        </div>
        <div class="results-stat-box">
          <strong style="color:${(r.violationsCount || 0) === 0 ? '#34d399' : '#fbbf24'}">${r.violationsCount || 0}</strong>
          <small>Violations Logged</small>
        </div>
      </div>
    </section>

    <!-- Detailed Question-by-Question Review -->
    <section class="panel">
      <div class="panel-header">
        <div>
          <h3>Detailed Question & Solution Review</h3>
          <p>Compare your submitted answers with verified correct options and scoring breakdown</p>
        </div>
        <span class="tag tag-purple">${(r.questionsReview || []).length} Total Questions</span>
      </div>
      <div class="panel-body" style="padding-top:16px">
        ${Array.isArray(r.questionsReview) && r.questionsReview.length ? r.questionsReview.map((q, idx) => {
          const isCorrect = q.isCorrect;
          const isUnanswered = q.isUnanswered;
          const statusClass = isUnanswered ? 'review-status-unanswered' : (isCorrect ? 'review-status-correct' : 'review-status-incorrect');
          const statusText = isUnanswered ? '— Unattempted (0 pts)' : (isCorrect ? `✓ Correct (+${q.pointsAwarded || q.points} pts)` : '✗ Incorrect (0 pts)');

          return `
            <div class="review-card-item">
              <div class="review-card-top">
                <div>
                  <span class="tag tag-gray" style="margin-right:6px">Question ${idx + 1}</span>
                  <span class="tag tag-purple">${q.questionType || 'MCQ'}</span>
                  <span class="tag tag-gray">✦ ${q.points} Marks</span>
                </div>
                <span class="review-status-tag ${statusClass}">${statusText}</span>
              </div>
              <h4 style="margin:0 0 10px;font-size:14px;line-height:1.6;color:var(--ink)">${escapeHTML(q.title || '')}</h4>
              <p style="margin:0 0 14px;color:#475569;font-size:13px;line-height:1.6">${escapeHTML(q.description || '')}</p>

              ${Array.isArray(q.options) && q.options.length ? `
                <div style="display:grid;gap:8px;margin-bottom:14px">
                  ${q.options.map(opt => {
                    const isSelected = q.submittedAnswer === opt.optionLabel;
                    const isCorrectOpt = q.correctAnswer === opt.optionLabel;
                    let optBg = '#f8fafc';
                    let optBorder = '#e2e8f0';
                    let tagHtml = '';

                    if (isCorrectOpt) {
                      optBg = '#f0fdf4';
                      optBorder = '#86efac';
                      tagHtml = '<span class="tag tag-green" style="margin-left:auto">Correct Answer ✓</span>';
                    }
                    if (isSelected && !isCorrectOpt) {
                      optBg = '#fef2f2';
                      optBorder = '#fca5a5';
                      tagHtml = '<span class="tag tag-pink" style="margin-left:auto">Your Choice ✗</span>';
                    } else if (isSelected && isCorrectOpt) {
                      tagHtml = '<span class="tag tag-green" style="margin-left:auto">Your Choice (Correct) ✓</span>';
                    }

                    return `
                      <div style="display:flex;align-items:center;gap:12px;padding:10px 14px;border:1.5px solid ${optBorder};background:${optBg};border-radius:10px;font-size:13px">
                        <strong style="width:24px;height:24px;border-radius:6px;background:rgba(0,0,0,0.06);display:grid;place-items:center">${opt.optionLabel}</strong>
                        <span>${escapeHTML(opt.optionText)}</span>
                        ${tagHtml}
                      </div>
                    `;
                  }).join('')}
                </div>
              ` : `
                <div style="background:#f8fafc;padding:12px;border-radius:10px;font-family:monospace;font-size:12px;margin-bottom:12px">
                  <strong>Your Submitted Answer:</strong>
                  <pre style="margin:6px 0 0;white-space:pre-wrap;color:#334155">${escapeHTML(q.submittedAnswer || 'None')}</pre>
                </div>
              `}

              ${q.correctAnswer ? `
                <div style="background:#f8fafc;padding:8px 12px;border-radius:8px;font-size:11px;color:var(--muted)">
                  <strong>Verified Correct Solution:</strong> Option ${escapeHTML(q.correctAnswer)}
                </div>
              ` : ''}
            </div>
          `;
        }).join('') : `
          <div class="empty-state" style="padding:20px">No question breakdown available.</div>
        `}
      </div>
    </section>
  `;
}

function adminTests(){
  return `
    ${pageHeading('Test & Assessment Management', 'Create, configure, and manage institutional examinations, durations, and marking schemes.', `
      <button class="btn btn-primary" data-action="create-competition">＋ Create New Test</button>
    `)}

    <div class="panel">
      <div class="panel-header">
        <div>
          <h3>All Configured Examinations</h3>
          <p>Authoritative test durations, negative marking parameters, and questions count</p>
        </div>
        <span class="tag tag-purple">${state.competitions.length} Tests in Database</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>TEST TITLE</th>
              <th>CATEGORY</th>
              <th>DURATION</th>
              <th>TOTAL MARKS</th>
              <th>NEGATIVE MARKING</th>
              <th>QUESTIONS</th>
              <th>STATUS</th>
              <th>ACTION</th>
            </tr>
          </thead>
          <tbody>
            ${state.competitions.length ? state.competitions.map(c => {
              const compQuestions = state.challenges.filter(ch => ch.competitionId === c.id);
              return `
                <tr>
                  <td><strong style="color:var(--purple)">#${c.id}</strong></td>
                  <td><b>${escapeHTML(c.title)}</b></td>
                  <td><span class="tag tag-gray">${escapeHTML(c.category)}</span></td>
                  <td>⏱️ ${c.durationMinutes || 60} min</td>
                  <td>🎯 ${c.totalMarks || 100}</td>
                  <td><span class="tag ${c.negativeMarking > 0 ? 'tag-orange' : 'tag-gray'}">${c.negativeMarking > 0 ? ('-' + c.negativeMarking) : '0'}</span></td>
                  <td><b>${compQuestions.length}</b> questions</td>
                  <td><span class="tag ${c.status === 'Available' ? 'tag-green' : 'tag-orange'}">${c.status}</span></td>
                  <td>
                    <div style="display:flex;gap:6px">
                      <button class="btn btn-soft btn-small" data-action="add-test-question" data-id="${c.id}">+ Add Q</button>
                      <button class="btn btn-outline btn-small" data-action="prompt-start-test" data-id="${c.id}">Preview ↗</button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('') : `
              <tr><td colspan="9"><div class="empty-state" style="padding:30px"><div>📝</div><strong>No tests configured yet</strong></div></td></tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function adminAttempts(){
  return `
    ${pageHeading('Student Exam Attempts & Audit Logs', 'Monitor student examination attempts, authoritative deadlines, live submission statuses, and proctoring violations.', `
      <span class="tag tag-green">● Live Proctoring Audit</span>
    `)}

    <div class="panel">
      <div class="panel-header">
        <div>
          <h3>All Candidate Attempts & Submissions</h3>
          <p>Real-time database records of exam sessions and proctoring logs</p>
        </div>
        <span class="tag tag-purple">${state.examAttempts.length} Total Attempts</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ATTEMPT ID</th>
              <th>CANDIDATE</th>
              <th>TEST TITLE</th>
              <th>START TIME</th>
              <th>STATUS</th>
              <th>SCORE</th>
              <th>TIME TAKEN</th>
              <th>VIOLATIONS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            ${state.examAttempts.length ? state.examAttempts.map(a => {
              const pct = a.maxScore > 0 ? Math.round((a.score / a.maxScore) * 100) : 0;
              const mins = Math.floor((a.timeTakenSeconds || 0) / 60);
              const secs = (a.timeTakenSeconds || 0) % 60;
              return `
                <tr>
                  <td><strong style="color:var(--purple)">ATM-${a.attemptId}</strong></td>
                  <td>
                    <div class="table-person">
                      <span class="avatar avatar-purple" style="width:24px;height:24px;font-size:9px">${(a.studentName || 'ST').slice(0,2).toUpperCase()}</span>
                      <div><strong>${escapeHTML(a.studentName || ('Student #' + a.studentId))}</strong><small>${escapeHTML(a.studentEmail || '')}</small></div>
                    </div>
                  </td>
                  <td><b>${escapeHTML(a.competitionName || ('Test #' + a.competitionId))}</b></td>
                  <td>${a.startTime ? new Date(a.startTime).toLocaleString('en-US', {month:'short',day:'2-digit',hour:'2-digit',minute:'2-digit'}) : '—'}</td>
                  <td>
                    <span class="tag ${a.status === 'SUBMITTED' ? 'tag-green' : a.status === 'IN_PROGRESS' ? 'tag-orange' : 'tag-gray'}">
                      ${a.status}
                    </span>
                  </td>
                  <td><b>${a.score} / ${a.maxScore}</b> (${pct}%)</td>
                  <td>${mins}m ${secs}s</td>
                  <td>
                    <span class="tag ${(a.violationsCount || 0) === 0 ? 'tag-green' : 'tag-pink'}">
                      ${(a.violationsCount || 0) === 0 ? 'Clean (0)' : `${a.violationsCount} warning(s)`}
                    </span>
                  </td>
                  <td>
                    <button class="btn btn-soft btn-small" data-action="view-results" data-attempt-id="${a.attemptId}">
                      Review Scorecard 📊
                    </button>
                  </td>
                </tr>
              `;
            }).join('') : `
              <tr><td colspan="9"><div class="empty-state" style="padding:30px"><div>🎯</div><strong>No exam attempts recorded yet</strong></div></td></tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// ==========================================
// 4. ADMINISTRATOR DASHBOARD & MANAGEMENT CRUD
// ==========================================
function admin(){
  const admin = state.adminUser;

  // Live counts calculated from database state
  const totalComps = state.competitions.length;
  const upcomingComps = state.competitions.filter(c => {
    const s = (c.competitionStatus || '').toUpperCase();
    return s === 'UPCOMING' || (c.startTime && new Date(c.startTime).getTime() > Date.now());
  }).length;
  const liveComps = state.competitions.filter(c => {
    const s = (c.competitionStatus || '').toUpperCase();
    return s === 'ACTIVE' || s === 'LIVE';
  }).length;
  const completedComps = state.competitions.filter(c => {
    const s = (c.competitionStatus || '').toUpperCase();
    return s === 'COMPLETED';
  }).length;

  const totalChallenges = state.challenges.length;
  const draftChallenges = state.challenges.filter(ch => (ch.publicationStatus || '').toUpperCase() === 'DRAFT').length;
  const publishedChallenges = totalChallenges - draftChallenges;
  const totalStudents = state.studentsList.length;

  // Recent competitions (top 5)
  const recentComps = [...state.competitions].sort((a,b) => new Date(b.createdAt || b.startTime || 0) - new Date(a.createdAt || a.startTime || 0)).slice(0, 5);

  // Recent challenges (top 5)
  const recentChallenges = [...state.challenges].sort((a,b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 5);

  return `
    <section class="admin-banner">
      <div>
        <p class="eyebrow">FACULTY & ARENA ADMINISTRATION</p>
        <h2>Campus Arena Command Center</h2>
        <p>Real-time assessment governance, competition scheduling, question bank management, and grading evaluation.</p>
      </div>
      <div class="heading-actions">
        <button class="btn btn-primary" data-action="open-create-competition">＋ Add Competition</button>
        <button class="btn btn-glass" style="background:#ffffff1c;color:white" data-action="open-create-challenge">＋ Add Challenge</button>
      </div>
    </section>

    <!-- 8 Live Clickable Statistic Cards -->
    <div class="stats-grid" style="grid-template-columns:repeat(auto-fit, minmax(220px, 1fr));gap:16px;margin-bottom:24px">
      <div class="stat-card clickable" data-page="admin-competitions" style="cursor:pointer" title="Click to view all competitions">
        <div class="stat-top"><div class="stat-icon tint-purple">🏆</div><span class="tag tag-purple">Live MySQL</span></div>
        <div class="stat-val">${totalComps}</div>
        <div class="stat-label">Total Competitions ↗</div>
      </div>
      <div class="stat-card clickable" data-action="filter-admin-competitions" data-status="UPCOMING" style="cursor:pointer" title="Filter upcoming competitions">
        <div class="stat-top"><div class="stat-icon tint-cyan">⏳</div><span class="tag tag-cyan">Scheduled</span></div>
        <div class="stat-val">${upcomingComps}</div>
        <div class="stat-label">Upcoming Competitions ↗</div>
      </div>
      <div class="stat-card clickable" data-action="filter-admin-competitions" data-status="LIVE" style="cursor:pointer" title="Filter live competitions">
        <div class="stat-top"><div class="stat-icon tint-green">●</div><span class="tag tag-green">Live Active</span></div>
        <div class="stat-val">${liveComps}</div>
        <div class="stat-label">Live Competitions ↗</div>
      </div>
      <div class="stat-card clickable" data-action="filter-admin-competitions" data-status="COMPLETED" style="cursor:pointer" title="Filter completed competitions">
        <div class="stat-top"><div class="stat-icon tint-orange">✓</div><span class="tag tag-orange">Archived</span></div>
        <div class="stat-val">${completedComps}</div>
        <div class="stat-label">Completed Competitions ↗</div>
      </div>
      <div class="stat-card clickable" data-page="admin-challenges" style="cursor:pointer" title="Click to view all challenges">
        <div class="stat-top"><div class="stat-icon tint-purple">🧩</div><span class="tag tag-purple">Question Bank</span></div>
        <div class="stat-val">${totalChallenges}</div>
        <div class="stat-label">Total Challenges ↗</div>
      </div>
      <div class="stat-card clickable" data-action="filter-admin-challenges" data-pub="PUBLISHED" style="cursor:pointer" title="Filter published challenges">
        <div class="stat-top"><div class="stat-icon tint-green">🚀</div><span class="tag tag-green">Student Visible</span></div>
        <div class="stat-val">${publishedChallenges}</div>
        <div class="stat-label">Published Challenges ↗</div>
      </div>
      <div class="stat-card clickable" data-action="filter-admin-challenges" data-pub="DRAFT" style="cursor:pointer" title="Filter draft challenges">
        <div class="stat-top"><div class="stat-icon tint-pink">📝</div><span class="tag tag-gray">Hidden / Draft</span></div>
        <div class="stat-val">${draftChallenges}</div>
        <div class="stat-label">Draft Challenges ↗</div>
      </div>
      <div class="stat-card clickable" data-page="students" style="cursor:pointer" title="Click to view student directory">
        <div class="stat-top"><div class="stat-icon tint-purple">♙</div><span class="tag tag-purple">Enrolled</span></div>
        <div class="stat-val">${totalStudents}</div>
        <div class="stat-label">Registered Students ↗</div>
      </div>
    </div>

    <!-- Recent Competitions & Recent Challenges Split Panels -->
    <div class="grid-2" style="margin-bottom:24px">
      <!-- Recent Competitions Panel -->
      <section class="panel">
        <div class="panel-header">
          <div>
            <h3>Recent Competitions</h3>
            <p>Latest configured contests and exams in database</p>
          </div>
          <div style="display:flex;gap:6px">
            <button class="btn btn-outline btn-small" data-page="admin-competitions">Manage All (${totalComps}) ↗</button>
            <button class="btn btn-primary btn-small" data-action="open-create-competition">＋ Add</button>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Competition</th>
                <th>Category</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${recentComps.length ? recentComps.map(c => `
                <tr>
                  <td><strong style="color:var(--purple)">#${c.id}</strong></td>
                  <td><b>${escapeHTML(c.title)}</b></td>
                  <td><span class="tag tag-gray">${escapeHTML(c.category)}</span></td>
                  <td><span class="tag ${c.tag}">${c.status}</span></td>
                  <td>
                    <div style="display:flex;gap:4px">
                      <button class="btn-table-action" data-action="view-competition-details" data-id="${c.id}" title="View Details">👁️</button>
                      <button class="btn-table-action" data-action="edit-competition" data-id="${c.id}" title="Edit Competition">✏️</button>
                    </div>
                  </td>
                </tr>
              `).join('') : `
                <tr><td colspan="5"><div class="empty-state" style="padding:24px">No competitions configured.</div></td></tr>
              `}
            </tbody>
          </table>
        </div>
      </section>

      <!-- Recent Challenges Panel -->
      <section class="panel">
        <div class="panel-header">
          <div>
            <h3>Recently Added Challenges</h3>
            <p>Question bank items and algorithmic challenges</p>
          </div>
          <div style="display:flex;gap:6px">
            <button class="btn btn-outline btn-small" data-page="admin-challenges">Manage All (${totalChallenges}) ↗</button>
            <button class="btn btn-primary btn-small" data-action="open-create-challenge">＋ Add</button>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Challenge Title</th>
                <th>Type</th>
                <th>Marks</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${recentChallenges.length ? recentChallenges.map(ch => `
                <tr>
                  <td><strong style="color:var(--purple)">#${ch.id}</strong></td>
                  <td><b>${escapeHTML(ch.title)}</b></td>
                  <td><span class="tag ${ch.questionType === 'CODING' ? 'tag-orange' : 'tag-purple'}">${ch.questionType}</span></td>
                  <td>+${ch.points} pts</td>
                  <td>
                    <div style="display:flex;gap:4px">
                      <button class="btn-table-action" data-action="view-challenge-details" data-id="${ch.id}" title="View Details">👁️</button>
                      <button class="btn-table-action" data-action="edit-challenge" data-id="${ch.id}" title="Edit Challenge">✏️</button>
                    </div>
                  </td>
                </tr>
              `).join('') : `
                <tr><td colspan="5"><div class="empty-state" style="padding:24px">No challenges added yet.</div></td></tr>
              `}
            </tbody>
          </table>
        </div>
      </section>
    </div>

    <!-- Submission Evaluation Queue (preserved) -->
    <section class="panel" style="margin-bottom:24px">
      <div class="panel-header">
        <div>
          <h3>Submission Evaluation Queue</h3>
          <p>Review and grade student solutions submitted across active challenges</p>
        </div>
        <span class="tag tag-orange">${state.submissions.filter(s=>s.status==='Under review').length} awaiting grading</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Submission ID</th>
              <th>Challenge</th>
              <th>Student</th>
              <th>Date</th>
              <th>Status</th>
              <th>Current Score</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${state.submissions.length ? state.submissions.map(s=>`
              <tr>
                <td><strong style="color:var(--purple)">${s.id}</strong></td>
                <td><strong>${escapeHTML(s.challenge)}</strong></td>
                <td><div class="table-person"><span class="avatar avatar-purple" style="width:24px;height:24px;font-size:9px">${s.student ? s.student.slice(0,2).toUpperCase() : 'ST'}</span>${escapeHTML(s.student || 'Student')}</div></td>
                <td>${s.date}</td>
                <td>${statusTag(s.status)}</td>
                <td><b>${s.score}</b></td>
                <td>
                  <button class="btn btn-soft btn-small" data-action="grade-submission" data-id="${s.id}">
                    ${s.status === 'Under review' ? 'Evaluate & Grade ✏️' : 'Review ↗'}
                  </button>
                </td>
              </tr>
            `).join('') : `
              <tr><td colspan="7"><div class="empty-state" style="padding:30px"><div>✓</div><strong>Evaluation Queue is Empty</strong><p style="color:var(--muted)">No student submissions awaiting grading in MySQL.</p></div></td></tr>
            `}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function adminCompetitions(){
  const q = (state.adminCompSearch || '').toLowerCase().trim();
  const statusFilter = state.adminCompStatus || 'all';
  const typeFilter = state.adminCompType || 'all';
  const sort = state.adminCompSort || 'newest';

  // Filter competitions
  let list = state.competitions.filter(c => {
    const textMatch = !q || (c.title + ' ' + (c.shortDescription || '') + ' ' + (c.desc || '') + ' ' + (c.category || '') + ' ' + (c.organizerDepartment || '')).toLowerCase().includes(q);
    
    let statusMatch = true;
    if(statusFilter !== 'all'){
      const s = (c.competitionStatus || '').toUpperCase();
      if(statusFilter === 'DRAFT') statusMatch = s === 'DRAFT' || (c.publicationStatus || '').toUpperCase() === 'DRAFT';
      else if(statusFilter === 'UPCOMING') statusMatch = s === 'UPCOMING';
      else if(statusFilter === 'LIVE' || statusFilter === 'ACTIVE') statusMatch = s === 'ACTIVE' || s === 'LIVE';
      else if(statusFilter === 'COMPLETED') statusMatch = s === 'COMPLETED';
      else if(statusFilter === 'CANCELLED') statusMatch = s === 'CANCELLED';
    }

    let typeMatch = true;
    if(typeFilter !== 'all'){
      typeMatch = (c.category || '').toLowerCase() === typeFilter.toLowerCase();
    }

    return textMatch && statusMatch && typeMatch;
  });

  // Sort competitions
  list.sort((a,b) => {
    if(sort === 'newest') return new Date(b.createdAt || b.startTime || 0) - new Date(a.createdAt || a.startTime || 0);
    if(sort === 'oldest') return new Date(a.createdAt || a.startTime || 0) - new Date(b.createdAt || b.startTime || 0);
    if(sort === 'name') return (a.title || '').localeCompare(b.title || '');
    if(sort === 'start') return new Date(a.startTime || 0) - new Date(b.startTime || 0);
    return 0;
  });

  return `
    ${pageHeading('Competition Management', 'Create, organize, and manage campus competitions, tests, and algorithmic tournaments.', `
      <button class="btn btn-primary" data-action="open-create-competition">＋ Add Competition</button>
    `)}

    <!-- Filter & Search Toolbar -->
    <div class="filter-toolbar">
      <div class="filter-search-box">
        <span>🔍</span>
        <input id="adminCompSearchInput" placeholder="Search by name, category, department..." value="${escapeHTML(state.adminCompSearch)}">
      </div>
      <div class="filter-controls-group">
        <select class="filter-select" id="adminCompStatusSelect">
          <option value="all" ${statusFilter==='all'?'selected':''}>All Statuses</option>
          <option value="DRAFT" ${statusFilter==='DRAFT'?'selected':''}>Draft</option>
          <option value="UPCOMING" ${statusFilter==='UPCOMING'?'selected':''}>Upcoming</option>
          <option value="LIVE" ${statusFilter==='LIVE'||statusFilter==='ACTIVE'?'selected':''}>Live / Active</option>
          <option value="COMPLETED" ${statusFilter==='COMPLETED'?'selected':''}>Completed</option>
          <option value="CANCELLED" ${statusFilter==='CANCELLED'?'selected':''}>Cancelled</option>
        </select>

        <select class="filter-select" id="adminCompTypeSelect">
          <option value="all" ${typeFilter==='all'?'selected':''}>All Categories</option>
          <option value="Coding" ${typeFilter==='Coding'?'selected':''}>Coding</option>
          <option value="Algorithms" ${typeFilter==='Algorithms'?'selected':''}>Algorithms</option>
          <option value="Data Structures" ${typeFilter==='Data Structures'?'selected':''}>Data Structures</option>
          <option value="AI / ML" ${typeFilter==='AI / ML'?'selected':''}>AI / ML</option>
          <option value="Web Development" ${typeFilter==='Web Development'?'selected':''}>Web Development</option>
          <option value="Cybersecurity" ${typeFilter==='Cybersecurity'?'selected':''}>Cybersecurity</option>
        </select>

        <select class="filter-select" id="adminCompSortSelect">
          <option value="newest" ${sort==='newest'?'selected':''}>Newest First</option>
          <option value="oldest" ${sort==='oldest'?'selected':''}>Oldest First</option>
          <option value="name" ${sort==='name'?'selected':''}>Name (A-Z)</option>
          <option value="start" ${sort==='start'?'selected':''}>Start Date</option>
        </select>

        <span class="tag tag-purple" id="adminCompCountBadge">${list.length} of ${state.competitions.length} Competitions</span>
      </div>
    </div>

    <!-- Competitions Table -->
    <div class="panel">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>COMPETITION & TRACK</th>
              <th>SCHEDULE (START - END)</th>
              <th>REGISTRATION</th>
              <th>DURATION & MARKS</th>
              <th>STATUS</th>
              <th>VISIBILITY</th>
              <th>LAST UPDATED</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody id="adminCompTableBody">
            ${list.length ? list.map(renderAdminCompRow).join('') : `
              <tr>
                <td colspan="9">
                  <div class="empty-state" style="padding:40px">
                    <div style="font-size:36px;margin-bottom:8px">🏆</div>
                    <strong>No Competitions Found</strong>
                    <p style="color:var(--muted);margin-top:6px">No competitions match your search query or active filter settings.</p>
                    <button class="btn btn-primary btn-small" data-action="open-create-competition" style="margin-top:14px">＋ Add Competition</button>
                  </div>
                </td>
              </tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAdminCompRow(c){
  const startStr = c.startTime ? new Date(c.startTime).toLocaleString('en-US', {month:'short',day:'2-digit',hour:'2-digit',minute:'2-digit'}) : '—';
  const endStr = c.endTime ? new Date(c.endTime).toLocaleString('en-US', {month:'short',day:'2-digit',hour:'2-digit',minute:'2-digit'}) : '—';
  const updatedStr = c.updatedAt ? new Date(c.updatedAt).toLocaleDateString('en-US', {month:'short',day:'2-digit',year:'numeric'}) : (c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-US', {month:'short',day:'2-digit',year:'numeric'}) : '—');
  const statusBadge = (c.competitionStatus || '').toUpperCase() === 'DRAFT' ? '<span class="tag tag-draft">Draft</span>' :
                      (c.competitionStatus || '').toUpperCase() === 'UPCOMING' ? '<span class="tag tag-upcoming">Upcoming</span>' :
                      (c.competitionStatus || '').toUpperCase() === 'ACTIVE' || (c.competitionStatus || '').toUpperCase() === 'LIVE' ? '<span class="tag tag-live">● Live</span>' :
                      (c.competitionStatus || '').toUpperCase() === 'COMPLETED' ? '<span class="tag tag-completed">Completed</span>' :
                      '<span class="tag tag-cancelled">Cancelled</span>';
  const isDraft = (c.publicationStatus || '').toUpperCase() === 'DRAFT';

  return `
    <tr>
      <td><strong style="color:var(--purple)">#${c.id}</strong></td>
      <td>
        <div>
          <strong>${escapeHTML(c.title)}</strong>
          <div style="display:flex;gap:6px;align-items:center;margin-top:4px">
            <span class="tag tag-gray">${escapeHTML(c.category)}</span>
            ${c.organizerDepartment ? `<small style="color:var(--muted)">${escapeHTML(c.organizerDepartment)}</small>` : ''}
          </div>
        </div>
      </td>
      <td>
        <div style="font-size:11px;line-height:1.5">
          <div><b>Start:</b> ${startStr}</div>
          <div><b>End:</b> ${endStr}</div>
        </div>
      </td>
      <td>
        <div style="font-size:11px;line-height:1.5">
          <b>Enrolled:</b> ${c.participants || 0} / ${c.maxParticipants || 100}
          <div style="color:var(--muted)">Team max: ${c.teamSizeLimit || 1}</div>
        </div>
      </td>
      <td>
        <div style="font-size:11px;line-height:1.5">
          <div>⏱️ ${c.durationMinutes || 60}m</div>
          <div>🎯 ${c.totalMarks || 100} marks ${c.negativeMarking > 0 ? `(-${c.negativeMarking})` : ''}</div>
        </div>
      </td>
      <td>${statusBadge}</td>
      <td><span class="tag ${isDraft ? 'tag-draft' : 'tag-green'}">${isDraft ? 'Draft' : 'Published'}</span></td>
      <td><small style="color:var(--muted)">${updatedStr}</small></td>
      <td>
        <div style="display:flex;gap:4px">
          <button class="btn-table-action" data-action="view-competition-details" data-id="${c.id}" title="View Competition Details">👁️ View</button>
          <button class="btn-table-action" data-action="edit-competition" data-id="${c.id}" title="Edit Competition">✏️ Edit</button>
          <button class="btn-table-action danger" data-action="delete-competition" data-id="${c.id}" title="Delete or Archive">🗑️ Delete</button>
        </div>
      </td>
    </tr>
  `;
}

function filterAdminCompetitionsTable(){
  const tbody = $('#adminCompTableBody');
  if(!tbody) return;
  const q = (state.adminCompSearch || '').toLowerCase().trim();
  const statusFilter = state.adminCompStatus || 'all';
  const typeFilter = state.adminCompType || 'all';
  const sort = state.adminCompSort || 'newest';

  let list = state.competitions.filter(c => {
    const textMatch = !q || (c.title + ' ' + (c.shortDescription || '') + ' ' + (c.desc || '') + ' ' + (c.category || '') + ' ' + (c.organizerDepartment || '')).toLowerCase().includes(q);
    let statusMatch = true;
    if(statusFilter !== 'all'){
      const s = (c.competitionStatus || '').toUpperCase();
      if(statusFilter === 'DRAFT') statusMatch = s === 'DRAFT' || (c.publicationStatus || '').toUpperCase() === 'DRAFT';
      else if(statusFilter === 'UPCOMING') statusMatch = s === 'UPCOMING';
      else if(statusFilter === 'LIVE' || statusFilter === 'ACTIVE') statusMatch = s === 'ACTIVE' || s === 'LIVE';
      else if(statusFilter === 'COMPLETED') statusMatch = s === 'COMPLETED';
      else if(statusFilter === 'CANCELLED') statusMatch = s === 'CANCELLED';
    }
    let typeMatch = true;
    if(typeFilter !== 'all'){
      typeMatch = (c.category || '').toLowerCase() === typeFilter.toLowerCase();
    }
    return textMatch && statusMatch && typeMatch;
  });

  list.sort((a,b) => {
    if(sort === 'newest') return new Date(b.createdAt || b.startTime || 0) - new Date(a.createdAt || a.startTime || 0);
    if(sort === 'oldest') return new Date(a.createdAt || a.startTime || 0) - new Date(b.createdAt || b.startTime || 0);
    if(sort === 'name') return (a.title || '').localeCompare(b.title || '');
    if(sort === 'start') return new Date(a.startTime || 0) - new Date(b.startTime || 0);
    return 0;
  });

  tbody.innerHTML = list.length ? list.map(renderAdminCompRow).join('') : `
    <tr>
      <td colspan="9">
        <div class="empty-state" style="padding:40px">
          <div style="font-size:36px;margin-bottom:8px">🏆</div>
          <strong>No Competitions Found</strong>
          <p style="color:var(--muted);margin-top:6px">No competitions match your search query or active filter settings.</p>
          <button class="btn btn-primary btn-small" data-action="open-create-competition" style="margin-top:14px">＋ Add Competition</button>
        </div>
      </td>
    </tr>
  `;

  const badge = $('#adminCompCountBadge');
  if(badge) badge.textContent = `${list.length} of ${state.competitions.length} Competitions`;
}

function adminChallenges(){
  const q = (state.adminChallengeSearch || '').toLowerCase().trim();
  const compFilter = state.adminChallengeComp || 'all';
  const diffFilter = state.adminChallengeDiff || 'all';
  const catFilter = state.adminChallengeCat || 'all';
  const pubFilter = state.adminChallengePub || 'all';
  const sort = state.adminChallengeSort || 'newest';

  let list = state.challenges.filter(ch => {
    const textMatch = !q || (ch.title + ' ' + (ch.shortDescription || '') + ' ' + (ch.questionDescription || '') + ' ' + (ch.category || '')).toLowerCase().includes(q);
    const compMatch = compFilter === 'all' || String(ch.competitionId) === String(compFilter);
    const diffMatch = diffFilter === 'all' || (ch.difficulty || ch.level || '').toLowerCase() === diffFilter.toLowerCase();
    const catMatch = catFilter === 'all' || (ch.category || '').toLowerCase() === catFilter.toLowerCase();
    let pubMatch = true;
    if(pubFilter !== 'all'){
      const p = (ch.publicationStatus || 'PUBLISHED').toUpperCase();
      pubMatch = p === pubFilter.toUpperCase();
    }
    return textMatch && compMatch && diffMatch && catMatch && pubMatch;
  });

  list.sort((a,b) => {
    if(sort === 'newest') return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    if(sort === 'oldest') return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
    if(sort === 'title') return (a.title || '').localeCompare(b.title || '');
    if(sort === 'difficulty'){
      const weights = { Hard: 3, Medium: 2, Easy: 1 };
      return (weights[b.difficulty] || 2) - (weights[a.difficulty] || 2);
    }
    return 0;
  });

  return `
    ${pageHeading('Challenge Management', 'Create, configure, and maintain assessment problems, algorithmic test cases, and multiple-choice question banks.', `
      <button class="btn btn-primary" data-action="open-create-challenge">＋ Add Challenge</button>
    `)}

    <!-- Filter & Search Toolbar -->
    <div class="filter-toolbar">
      <div class="filter-search-box">
        <span>🔍</span>
        <input id="adminChallengeSearchInput" placeholder="Search by title, prompt, category..." value="${escapeHTML(state.adminChallengeSearch)}">
      </div>
      <div class="filter-controls-group">
        <select class="filter-select" id="adminChallengeCompSelect">
          <option value="all" ${compFilter==='all'?'selected':''}>All Competitions</option>
          ${state.competitions.map(c => `
            <option value="${c.id}" ${String(compFilter)===String(c.id)?'selected':''}>${escapeHTML(c.title)}</option>
          `).join('')}
        </select>

        <select class="filter-select" id="adminChallengeDiffSelect">
          <option value="all" ${diffFilter==='all'?'selected':''}>All Difficulties</option>
          <option value="Easy" ${diffFilter==='Easy'?'selected':''}>Easy</option>
          <option value="Medium" ${diffFilter==='Medium'?'selected':''}>Medium</option>
          <option value="Hard" ${diffFilter==='Hard'?'selected':''}>Hard</option>
        </select>

        <select class="filter-select" id="adminChallengeCatSelect">
          <option value="all" ${catFilter==='all'?'selected':''}>All Categories</option>
          <option value="Algorithms" ${catFilter==='Algorithms'?'selected':''}>Algorithms</option>
          <option value="Data Structures" ${catFilter==='Data Structures'?'selected':''}>Data Structures</option>
          <option value="AI / ML" ${catFilter==='AI / ML'?'selected':''}>AI / ML</option>
          <option value="Web Development" ${catFilter==='Web Development'?'selected':''}>Web Development</option>
          <option value="Cybersecurity" ${catFilter==='Cybersecurity'?'selected':''}>Cybersecurity</option>
          <option value="Database Systems" ${catFilter==='Database Systems'?'selected':''}>Database Systems</option>
        </select>

        <select class="filter-select" id="adminChallengePubSelect">
          <option value="all" ${pubFilter==='all'?'selected':''}>All Statuses</option>
          <option value="PUBLISHED" ${pubFilter==='PUBLISHED'?'selected':''}>Published</option>
          <option value="DRAFT" ${pubFilter==='DRAFT'?'selected':''}>Draft</option>
        </select>

        <select class="filter-select" id="adminChallengeSortSelect">
          <option value="newest" ${sort==='newest'?'selected':''}>Newest First</option>
          <option value="oldest" ${sort==='oldest'?'selected':''}>Oldest First</option>
          <option value="title" ${sort==='title'?'selected':''}>Title (A-Z)</option>
          <option value="difficulty" ${sort==='difficulty'?'selected':''}>Difficulty (Hard-Easy)</option>
        </select>

        <span class="tag tag-purple" id="adminChalCountBadge">${list.length} of ${state.challenges.length} Challenges</span>
      </div>
    </div>

    <!-- Challenges Table -->
    <div class="panel">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>CHALLENGE TITLE</th>
              <th>ASSOCIATED COMPETITION</th>
              <th>TYPE</th>
              <th>DIFFICULTY</th>
              <th>MARKS</th>
              <th>VISIBILITY</th>
              <th>LAST UPDATED</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody id="adminChalTableBody">
            ${list.length ? list.map(renderAdminChalRow).join('') : `
              <tr>
                <td colspan="9">
                  <div class="empty-state" style="padding:40px">
                    <div style="font-size:36px;margin-bottom:8px">🧩</div>
                    <strong>No Challenges Found</strong>
                    <p style="color:var(--muted);margin-top:6px">No challenge questions match the current filters.</p>
                    <button class="btn btn-primary btn-small" data-action="open-create-challenge" style="margin-top:14px">＋ Add Challenge</button>
                  </div>
                </td>
              </tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAdminChalRow(ch){
  const comp = state.competitions.find(c => c.id === ch.competitionId);
  const compTitle = comp ? comp.title : (ch.competitionName || ('Competition #' + ch.competitionId));
  const isCoding = ch.questionType === 'CODING';
  const diffBadge = ch.difficulty === 'Easy' ? '<span class="tag tag-easy">Easy</span>' :
                    ch.difficulty === 'Hard' ? '<span class="tag tag-hard">Hard</span>' :
                    '<span class="tag tag-medium">Medium</span>';
  const isDraft = (ch.publicationStatus || '').toUpperCase() === 'DRAFT';
  const updatedStr = ch.updatedAt ? new Date(ch.updatedAt).toLocaleDateString('en-US', {month:'short',day:'2-digit',year:'numeric'}) : (ch.createdAt ? new Date(ch.createdAt).toLocaleDateString('en-US', {month:'short',day:'2-digit',year:'numeric'}) : '—');

  return `
    <tr>
      <td><strong style="color:var(--purple)">#${ch.id}</strong></td>
      <td>
        <div>
          <strong>${escapeHTML(ch.title)}</strong>
          <div style="font-size:11px;color:var(--muted);margin-top:2px">${escapeHTML(ch.shortDescription || (ch.desc && ch.desc.slice(0,70)) || '')}</div>
        </div>
      </td>
      <td><span class="tag tag-purple">🏆 ${escapeHTML(compTitle)}</span></td>
      <td><span class="tag ${isCoding ? 'tag-orange' : 'tag-purple'}">${isCoding ? '💻 CODING' : '📝 MCQ'}</span></td>
      <td>${diffBadge}</td>
      <td><b>+${ch.points || 20} pts</b>${ch.negativeMarking > 0 ? `<br><small style="color:#ef4444">-${ch.negativeMarking} neg</small>` : ''}</td>
      <td><span class="tag ${isDraft ? 'tag-draft' : 'tag-green'}">${isDraft ? 'Draft' : 'Published'}</span></td>
      <td><small style="color:var(--muted)">${updatedStr}</small></td>
      <td>
        <div style="display:flex;gap:4px">
          <button class="btn-table-action" data-action="view-challenge-details" data-id="${ch.id}" title="View Problem Statement">👁️ View</button>
          <button class="btn-table-action" data-action="edit-challenge" data-id="${ch.id}" title="Edit Challenge">✏️ Edit</button>
          <button class="btn-table-action danger" data-action="delete-challenge" data-id="${ch.id}" title="Delete or Set to Draft">🗑️ Delete</button>
        </div>
      </td>
    </tr>
  `;
}

function filterAdminChallengesTable(){
  const tbody = $('#adminChalTableBody');
  if(!tbody) return;
  const q = (state.adminChallengeSearch || '').toLowerCase().trim();
  const compFilter = state.adminChallengeComp || 'all';
  const diffFilter = state.adminChallengeDiff || 'all';
  const catFilter = state.adminChallengeCat || 'all';
  const pubFilter = state.adminChallengePub || 'all';
  const sort = state.adminChallengeSort || 'newest';

  let list = state.challenges.filter(ch => {
    const textMatch = !q || (ch.title + ' ' + (ch.shortDescription || '') + ' ' + (ch.questionDescription || '') + ' ' + (ch.category || '')).toLowerCase().includes(q);
    const compMatch = compFilter === 'all' || String(ch.competitionId) === String(compFilter);
    const diffMatch = diffFilter === 'all' || (ch.difficulty || ch.level || '').toLowerCase() === diffFilter.toLowerCase();
    const catMatch = catFilter === 'all' || (ch.category || '').toLowerCase() === catFilter.toLowerCase();
    let pubMatch = true;
    if(pubFilter !== 'all'){
      const p = (ch.publicationStatus || 'PUBLISHED').toUpperCase();
      pubMatch = p === pubFilter.toUpperCase();
    }
    return textMatch && compMatch && diffMatch && catMatch && pubMatch;
  });

  list.sort((a,b) => {
    if(sort === 'newest') return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    if(sort === 'oldest') return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
    if(sort === 'title') return (a.title || '').localeCompare(b.title || '');
    if(sort === 'difficulty'){
      const weights = { Hard: 3, Medium: 2, Easy: 1 };
      return (weights[b.difficulty] || 2) - (weights[a.difficulty] || 2);
    }
    return 0;
  });

  tbody.innerHTML = list.length ? list.map(renderAdminChalRow).join('') : `
    <tr>
      <td colspan="9">
        <div class="empty-state" style="padding:40px">
          <div style="font-size:36px;margin-bottom:8px">🧩</div>
          <strong>No Challenges Found</strong>
          <p style="color:var(--muted);margin-top:6px">No challenge questions match the current filters.</p>
          <button class="btn btn-primary btn-small" data-action="open-create-challenge" style="margin-top:14px">＋ Add Challenge</button>
        </div>
      </td>
    </tr>
  `;

  const badge = $('#adminChalCountBadge');
  if(badge) badge.textContent = `${list.length} of ${state.challenges.length} Challenges`;
}

// ==========================================
// CRUD MODALS: COMPETITIONS & CHALLENGES
// ==========================================
function openCreateOrEditCompetitionModal(comp = null){
  const isEdit = !!comp;
  const c = comp || {
    id: null,
    title: '',
    category: 'Coding',
    shortDescription: '',
    detailedDescription: '',
    organizerDepartment: 'Department of Computer Science',
    bannerUrl: '',
    startTime: new Date().toISOString().slice(0, 16),
    endTime: new Date(Date.now() + 7*24*3600*1000).toISOString().slice(0, 16),
    registrationStartTime: new Date().toISOString().slice(0, 16),
    registrationEndTime: new Date(Date.now() + 3*24*3600*1000).toISOString().slice(0, 16),
    durationMinutes: 60,
    maxParticipants: 100,
    teamSizeLimit: 1,
    eligibilityCriteria: 'All enrolled undergraduate & postgraduate students with valid institutional email.',
    rulesAndGuidelines: '1. Individual participation.\n2. Full-screen browser examination rules apply.\n3. Plagiarism leads to disqualification.',
    totalMarks: 100,
    negativeMarking: 0.0,
    competitionStatus: 'ACTIVE',
    publicationStatus: 'PUBLISHED'
  };

  const toInputDate = d => {
    if(!d) return '';
    try {
      const date = new Date(d);
      if(isNaN(date.getTime())) return '';
      return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    } catch(e) { return ''; }
  };

  const title = isEdit ? `Edit Competition #${c.id}` : 'Create New Competition';

  openModal(title, `
    <form id="compCrudForm" data-id="${isEdit ? c.id : ''}" onsubmit="return false;" style="font-size:13px">
      <!-- Section 1: Basic Information -->
      <div style="font-weight:700;color:var(--purple);margin-bottom:10px;text-transform:uppercase;font-size:11px;letter-spacing:0.5px">1. Basic Information</div>
      <div class="form-grid" style="margin-bottom:16px">
        <div class="field" style="grid-column:1/-1">
          <label for="compFormName">COMPETITION / ASSESSMENT TITLE *</label>
          <input id="compFormName" required placeholder="e.g. National Collegiate Coding Arena 2026" value="${escapeHTML(c.title || '')}">
        </div>
        <div class="field">
          <label for="compFormType">TRACK / CATEGORY *</label>
          <select id="compFormType">
            <option ${c.category==='Coding'?'selected':''}>Coding</option>
            <option ${c.category==='Algorithms'?'selected':''}>Algorithms</option>
            <option ${c.category==='Data Structures'?'selected':''}>Data Structures</option>
            <option ${c.category==='AI / ML'?'selected':''}>AI / ML</option>
            <option ${c.category==='Web Development'?'selected':''}>Web Development</option>
            <option ${c.category==='Cybersecurity'?'selected':''}>Cybersecurity</option>
          </select>
        </div>
        <div class="field">
          <label for="compFormDept">ORGANIZER / DEPARTMENT</label>
          <input id="compFormDept" placeholder="e.g. Dept. of CSE & IEEE Chapter" value="${escapeHTML(c.organizerDepartment || '')}">
        </div>
        <div class="field" style="grid-column:1/-1">
          <label for="compFormShortDesc">SHORT DESCRIPTION</label>
          <input id="compFormShortDesc" placeholder="Brief 1-line overview for cards and listings" value="${escapeHTML(c.shortDescription || c.desc || '')}">
        </div>
        <div class="field" style="grid-column:1/-1">
          <label for="compFormDetailedDesc">DETAILED DESCRIPTION & OBJECTIVE</label>
          <textarea id="compFormDetailedDesc" rows="3" placeholder="Comprehensive assessment overview, syllabus, target outcomes...">${escapeHTML(c.detailedDescription || c.rulesAndGuidelines || '')}</textarea>
        </div>
        <div class="field" style="grid-column:1/-1">
          <label for="compFormBanner">BANNER IMAGE URL (OPTIONAL)</label>
          <input id="compFormBanner" placeholder="https://example.com/banner.png" value="${escapeHTML(c.bannerUrl || '')}">
        </div>
      </div>

      <!-- Section 2: Schedule & Timings -->
      <div style="font-weight:700;color:var(--purple);margin-bottom:10px;text-transform:uppercase;font-size:11px;letter-spacing:0.5px">2. Schedule & Duration</div>
      <div class="form-grid" style="margin-bottom:16px">
        <div class="field">
          <label for="compFormStartTime">START DATE & TIME *</label>
          <input type="datetime-local" id="compFormStartTime" required value="${toInputDate(c.startTime)}">
        </div>
        <div class="field">
          <label for="compFormEndTime">END DATE & TIME *</label>
          <input type="datetime-local" id="compFormEndTime" required value="${toInputDate(c.endTime)}">
        </div>
        <div class="field">
          <label for="compFormRegStart">REGISTRATION OPENS</label>
          <input type="datetime-local" id="compFormRegStart" value="${toInputDate(c.registrationStartTime)}">
        </div>
        <div class="field">
          <label for="compFormRegEnd">REGISTRATION CLOSES</label>
          <input type="datetime-local" id="compFormRegEnd" value="${toInputDate(c.registrationEndTime)}">
        </div>
        <div class="field">
          <label for="compFormDuration">CONTEST DURATION (MINUTES) *</label>
          <input type="number" id="compFormDuration" min="5" max="720" required value="${c.durationMinutes || 60}">
        </div>
        <div class="field">
          <label for="compFormMaxParticipants">MAX PARTICIPANTS *</label>
          <input type="number" id="compFormMaxParticipants" min="1" max="10000" required value="${c.maxParticipants || 100}">
        </div>
      </div>

      <!-- Section 3: Eligibility & Marking -->
      <div style="font-weight:700;color:var(--purple);margin-bottom:10px;text-transform:uppercase;font-size:11px;letter-spacing:0.5px">3. Eligibility, Rules & Marking</div>
      <div class="form-grid" style="margin-bottom:16px">
        <div class="field">
          <label for="compFormTeamLimit">TEAM SIZE LIMIT (1 = Solo)</label>
          <input type="number" id="compFormTeamLimit" min="1" max="10" value="${c.teamSizeLimit || 1}">
        </div>
        <div class="field">
          <label for="compFormTotalMarks">TOTAL MARKS</label>
          <input type="number" id="compFormTotalMarks" min="10" max="1000" value="${c.totalMarks || 100}">
        </div>
        <div class="field">
          <label for="compFormNegMarking">NEGATIVE MARKING PER WRONG MCQ</label>
          <input type="number" step="0.25" min="0" max="10" id="compFormNegMarking" value="${c.negativeMarking || 0}">
        </div>
        <div class="field">
          <label for="compFormStatus">COMPETITION STATUS *</label>
          <select id="compFormStatus">
            <option value="ACTIVE" ${c.competitionStatus==='ACTIVE'||c.competitionStatus==='LIVE'?'selected':''}>Active / Live</option>
            <option value="UPCOMING" ${c.competitionStatus==='UPCOMING'?'selected':''}>Upcoming</option>
            <option value="DRAFT" ${c.competitionStatus==='DRAFT'?'selected':''}>Draft (Hidden)</option>
            <option value="COMPLETED" ${c.competitionStatus==='COMPLETED'?'selected':''}>Completed</option>
            <option value="CANCELLED" ${c.competitionStatus==='CANCELLED'?'selected':''}>Cancelled</option>
          </select>
        </div>
        <div class="field" style="grid-column:1/-1">
          <label for="compFormPublication">PUBLICATION VISIBILITY</label>
          <select id="compFormPublication">
            <option value="PUBLISHED" ${c.publicationStatus==='PUBLISHED'?'selected':''}>Published (Visible to eligible students)</option>
            <option value="DRAFT" ${c.publicationStatus==='DRAFT'?'selected':''}>Draft (Admin only)</option>
          </select>
        </div>
        <div class="field" style="grid-column:1/-1">
          <label for="compFormEligibility">ELIGIBILITY CRITERIA</label>
          <textarea id="compFormEligibility" rows="2" placeholder="e.g. Open to all 1st and 2nd year B.Tech CSE / IT students">${escapeHTML(c.eligibilityCriteria || '')}</textarea>
        </div>
        <div class="field" style="grid-column:1/-1">
          <label for="compFormRules">RULES & PROCTORING GUIDELINES</label>
          <textarea id="compFormRules" rows="3" placeholder="Proctoring policies, code execution limits, negative marking details...">${escapeHTML(c.rulesAndGuidelines || c.instructions || '')}</textarea>
        </div>
      </div>

      <div class="modal-actions">
        <button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>
        <button type="button" class="btn btn-primary" data-action="submit-competition-form" data-id="${isEdit ? c.id : ''}">
          ${isEdit ? 'Save Changes 💾' : 'Create Competition ↗'}
        </button>
      </div>
    </form>
  `, true);
}

function viewCompetitionDetails(id){
  const c = state.competitions.find(x => x.id === id);
  if(!c) return;

  const associatedChallenges = state.challenges.filter(ch => ch.competitionId === id);
  const startStr = c.startTime ? new Date(c.startTime).toLocaleString('en-US', {month:'short',day:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}) : '—';
  const endStr = c.endTime ? new Date(c.endTime).toLocaleString('en-US', {month:'short',day:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}) : '—';
  const regStartStr = c.registrationStartTime ? new Date(c.registrationStartTime).toLocaleDateString('en-US', {month:'short',day:'2-digit'}) : 'Open';
  const regEndStr = c.registrationEndTime ? new Date(c.registrationEndTime).toLocaleDateString('en-US', {month:'short',day:'2-digit'}) : 'Open';

  openModal(`🏆 ${c.title}`, `
    <div style="font-size:13px;line-height:1.6;color:var(--ink)">
      <!-- Meta Grid -->
      <div class="detail-meta-grid">
        <div class="detail-meta-item">
          <small>CATEGORY / TRACK</small>
          <strong>${escapeHTML(c.category)}</strong>
        </div>
        <div class="detail-meta-item">
          <small>STATUS / VISIBILITY</small>
          <strong>${escapeHTML(c.competitionStatus || 'ACTIVE')} (${escapeHTML(c.publicationStatus || 'PUBLISHED')})</strong>
        </div>
        <div class="detail-meta-item">
          <small>START TIME</small>
          <strong>${startStr}</strong>
        </div>
        <div class="detail-meta-item">
          <small>END TIME</small>
          <strong>${endStr}</strong>
        </div>
        <div class="detail-meta-item">
          <small>CONTEST DURATION</small>
          <strong>⏱️ ${c.durationMinutes || 60} Minutes</strong>
        </div>
        <div class="detail-meta-item">
          <small>PARTICIPATION CAPACITY</small>
          <strong>${c.participants || 0} enrolled / ${c.maxParticipants || 100} max (Teams: ${c.teamSizeLimit || 1})</strong>
        </div>
        <div class="detail-meta-item">
          <small>TOTAL MARKS</small>
          <strong>🎯 ${c.totalMarks || 100} Marks</strong>
        </div>
        <div class="detail-meta-item">
          <small>NEGATIVE MARKING</small>
          <strong>${c.negativeMarking > 0 ? ('-' + c.negativeMarking) : 'None'}</strong>
        </div>
      </div>

      <!-- Description Section -->
      <div class="detail-section-block">
        <h4>Overview & Description</h4>
        <p>${escapeHTML(c.detailedDescription || c.desc || 'No detailed description provided.')}</p>
        ${c.organizerDepartment ? `<div style="margin-top:8px;font-size:12px;color:var(--muted)"><b>Department:</b> ${escapeHTML(c.organizerDepartment)}</div>` : ''}
      </div>

      <!-- Rules & Eligibility -->
      <div class="detail-section-block">
        <h4>Eligibility & Regulations</h4>
        <p><b>Eligibility:</b> ${escapeHTML(c.eligibilityCriteria || 'Open to campus students.')}</p>
        <p style="margin-top:6px"><b>Rules:</b> ${escapeHTML(c.rulesAndGuidelines || c.instructions || 'Standard campus arena assessment rules apply.')}</p>
      </div>

      <!-- Associated Challenges Section -->
      <div class="detail-section-block">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <h4 style="margin:0">Associated Challenges (${associatedChallenges.length})</h4>
          <button class="btn btn-soft btn-small" data-action="open-create-challenge" data-competition-id="${c.id}">
            ＋ Add Challenge to this Competition
          </button>
        </div>
        ${associatedChallenges.length ? `
          <div class="table-wrap">
            <table style="font-size:12px">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Difficulty</th>
                  <th>Marks</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${associatedChallenges.map(ch => `
                  <tr>
                    <td>#${ch.id}</td>
                    <td><b>${escapeHTML(ch.title)}</b></td>
                    <td><span class="tag ${ch.questionType === 'CODING' ? 'tag-orange' : 'tag-purple'}">${ch.questionType}</span></td>
                    <td><span class="tag tag-gray">${escapeHTML(ch.difficulty || 'Medium')}</span></td>
                    <td>+${ch.points} pts</td>
                    <td>
                      <div style="display:flex;gap:4px">
                        <button class="btn-table-action" data-action="view-challenge-details" data-id="${ch.id}">👁️</button>
                        <button class="btn-table-action" data-action="edit-challenge" data-id="${ch.id}">✏️</button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : `
          <div class="empty-state" style="padding:16px">No challenges linked to this competition yet.</div>
        `}
      </div>
    </div>

    <div class="modal-actions">
      <button class="btn btn-outline" data-action="close-modal">Close</button>
      <button class="btn btn-primary" data-action="edit-competition" data-id="${c.id}">Edit Competition ✏️</button>
    </div>
  `, true);
}

function confirmDeleteCompetition(id){
  const c = state.competitions.find(x => x.id === id);
  if(!c) return;

  const associatedChallenges = state.challenges.filter(ch => ch.competitionId === id);

  openModal(`Delete Competition: ${c.title}`, `
    <div style="font-size:13px;line-height:1.6;color:var(--ink)">
      <p style="margin:0 0 12px">Are you sure you want to delete <b>"${escapeHTML(c.title)}"</b> (ID #${c.id})?</p>

      <div style="background:#fff1f2;border:1px solid #fecdd3;border-radius:12px;padding:14px;margin-bottom:16px;color:#9f1239">
        ⚠️ <strong>Database Safety Notice:</strong>
        <ul style="margin:6px 0 0;padding-left:18px;font-size:12px">
          <li>This competition has <b>${c.participants || 0} enrolled student registration(s)</b>.</li>
          <li>It contains <b>${associatedChallenges.length} associated challenge(s)</b>.</li>
          <li>If exam attempts or student submissions exist, MySQL constraints will preserve them and offer you the option to <b>Archive</b> rather than corrupt historical grading.</li>
        </ul>
      </div>
    </div>

    <div class="modal-actions">
      <button class="btn btn-outline" data-action="close-modal">Cancel</button>
      <button class="btn btn-danger" data-action="execute-delete-competition" data-id="${c.id}">Yes, Delete Competition 🗑️</button>
    </div>
  `);
}

function openCreateOrEditChallengeModal(challenge = null, preselectedCompId = null){
  const isEdit = !!challenge;
  const ch = challenge || {
    id: null,
    competitionId: preselectedCompId || (state.competitions[0]?.id || 1),
    title: '',
    shortDescription: '',
    questionDescription: '',
    category: 'Algorithms',
    questionType: 'MCQ',
    difficulty: 'Medium',
    points: 20,
    negativeMarking: 0.0,
    correctAnswer: 'A',
    supportedLanguages: 'JavaScript, Python, Java, C++',
    starterCode: '// Write your algorithmic solution here\nfunction solve(input) {\n  return input;\n}',
    testCases: 'Input: 5 -> Output: 10\nInput: 0 -> Output: 0',
    inputFormat: 'First line contains integer N',
    outputFormat: 'Print the computed answer',
    constraints: '1 <= N <= 10^5',
    sampleInput: '5',
    sampleOutput: '10',
    explanation: 'Explanation for the test case.',
    timeLimitSeconds: 2.0,
    memoryLimitMb: 256,
    publicationStatus: 'PUBLISHED',
    options: [
      { optionLabel: 'A', optionText: 'Option A' },
      { optionLabel: 'B', optionText: 'Option B' },
      { optionLabel: 'C', optionText: 'Option C' },
      { optionLabel: 'D', optionText: 'Option D' }
    ]
  };

  const isCoding = ch.questionType === 'CODING';
  const title = isEdit ? `Edit Challenge #${ch.id}` : 'Create New Challenge';

  openModal(title, `
    <form id="chalCrudForm" data-id="${isEdit ? ch.id : ''}" onsubmit="return false;" style="font-size:13px">
      <!-- Top Grid: Target Competition & Question Type -->
      <div class="form-grid" style="margin-bottom:16px">
        <div class="field">
          <label for="chalFormComp">ASSOCIATED COMPETITION *</label>
          <select id="chalFormComp" required>
            ${state.competitions.map(c => `
              <option value="${c.id}" ${String(ch.competitionId) === String(c.id) ? 'selected' : ''}>
                ${escapeHTML(c.title)} (ID #${c.id})
              </option>
            `).join('')}
          </select>
        </div>

        <div class="field">
          <label>CHALLENGE TYPE *</label>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn btn-small ${!isCoding ? 'btn-primary' : 'btn-outline'}" id="qTypeBtnMcq" onclick="
              document.getElementById('chalFormType').value = 'MCQ';
              document.getElementById('chalMcqSection').style.display = 'block';
              document.getElementById('chalCodingSection').style.display = 'none';
              this.className = 'btn btn-small btn-primary';
              document.getElementById('qTypeBtnCoding').className = 'btn btn-small btn-outline';
              if(Number(document.getElementById('chalFormPoints').value) === 100) document.getElementById('chalFormPoints').value = '20';
            ">📝 Multiple Choice (MCQ)</button>
            <button type="button" class="btn btn-small ${isCoding ? 'btn-primary' : 'btn-outline'}" id="qTypeBtnCoding" onclick="
              document.getElementById('chalFormType').value = 'CODING';
              document.getElementById('chalMcqSection').style.display = 'none';
              document.getElementById('chalCodingSection').style.display = 'block';
              this.className = 'btn btn-small btn-primary';
              document.getElementById('qTypeBtnMcq').className = 'btn btn-small btn-outline';
              if(Number(document.getElementById('chalFormPoints').value) === 20) document.getElementById('chalFormPoints').value = '100';
            ">💻 Coding Challenge</button>
          </div>
          <input type="hidden" id="chalFormType" value="${ch.questionType || 'MCQ'}">
        </div>

        <div class="field" style="grid-column:1/-1">
          <label for="chalFormTitle">CHALLENGE TITLE *</label>
          <input id="chalFormTitle" required placeholder="e.g. Reverse Linked List or Cache Invalidation" value="${escapeHTML(ch.title || '')}">
        </div>

        <div class="field">
          <label for="chalFormCategory">CATEGORY</label>
          <select id="chalFormCategory">
            <option ${ch.category==='Algorithms'?'selected':''}>Algorithms</option>
            <option ${ch.category==='Data Structures'?'selected':''}>Data Structures</option>
            <option ${ch.category==='AI / ML'?'selected':''}>AI / ML</option>
            <option ${ch.category==='Web Development'?'selected':''}>Web Development</option>
            <option ${ch.category==='Cybersecurity'?'selected':''}>Cybersecurity</option>
            <option ${ch.category==='Database Systems'?'selected':''}>Database Systems</option>
          </select>
        </div>

        <div class="field">
          <label for="chalFormDifficulty">DIFFICULTY LEVEL</label>
          <select id="chalFormDifficulty">
            <option ${ch.difficulty==='Easy'?'selected':''}>Easy</option>
            <option ${ch.difficulty==='Medium'?'selected':''}>Medium</option>
            <option ${ch.difficulty==='Hard'?'selected':''}>Hard</option>
          </select>
        </div>

        <div class="field">
          <label for="chalFormPoints">POINTS / MARKS *</label>
          <input type="number" id="chalFormPoints" min="1" max="500" value="${ch.points || (isCoding ? 100 : 20)}" required>
        </div>

        <div class="field">
          <label for="chalFormNegMarking">NEGATIVE MARKING</label>
          <input type="number" step="0.25" min="0" max="10" id="chalFormNegMarking" value="${ch.negativeMarking || 0}">
        </div>

        <div class="field" style="grid-column:1/-1">
          <label for="chalFormShortDesc">SHORT SUMMARY (1 LINE)</label>
          <input id="chalFormShortDesc" placeholder="Brief hint or teaser" value="${escapeHTML(ch.shortDescription || '')}">
        </div>

        <div class="field" style="grid-column:1/-1">
          <label for="chalFormProblemDesc">FULL PROBLEM STATEMENT / PROMPT *</label>
          <textarea id="chalFormProblemDesc" rows="4" required placeholder="Enter the complete question prompt, background context, and requirements...">${escapeHTML(ch.questionDescription || ch.desc || '')}</textarea>
        </div>
      </div>

      <!-- MCQ Specific Fields -->
      <div id="chalMcqSection" style="display:${!isCoding ? 'block' : 'none'};background:#f8f7ff;border:1px solid #eeecf7;border-radius:14px;padding:16px;margin-bottom:16px">
        <label style="font-weight:700;color:var(--purple);display:block;margin-bottom:10px">MCQ OPTIONS & CORRECT ANSWER</label>
        
        <div style="display:grid;gap:10px">
          ${['A','B','C','D'].map(label => {
            const opt = (ch.options || []).find(o => o.optionLabel === label) || { optionText: '' };
            const isCorrect = (ch.correctAnswer || 'A') === label;
            return `
              <div class="mcq-option-row" style="display:flex;align-items:center;gap:10px;background:#fff;padding:8px 12px;border-radius:10px;border:1px solid #e2e8f0">
                <input type="radio" name="chalCorrectOptRadio" value="${label}" ${isCorrect ? 'checked' : ''} style="accent-color:var(--primary);width:16px;height:16px">
                <strong style="width:20px;color:var(--primary)">${label}</strong>
                <input id="chalOptText${label}" style="flex:1;border:none;background:transparent;outline:none;font-size:13px" placeholder="Option ${label} text..." value="${escapeHTML(opt.optionText || '')}">
                <small style="color:var(--muted)">Correct Choice</small>
              </div>
            `;
          }).join('')}
        </div>

        <div class="field" style="margin-top:12px">
          <label for="chalMcqExplanation">EXPLANATION / SOLUTION RATIONALE (OPTIONAL)</label>
          <textarea id="chalMcqExplanation" rows="2" placeholder="Why is this option correct?">${escapeHTML(ch.explanation || '')}</textarea>
        </div>
      </div>

      <!-- Coding Challenge Specific Fields -->
      <div id="chalCodingSection" style="display:${isCoding ? 'block' : 'none'};background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:16px">
        <label style="font-weight:700;color:#0369a1;display:block;margin-bottom:10px">CODING PROBLEM PARAMETERS & EXECUTION LIMITS</label>

        <div class="form-grid">
          <div class="field">
            <label for="chalFormTimeLimit">TIME LIMIT (SECONDS)</label>
            <input type="number" step="0.5" id="chalFormTimeLimit" value="${ch.timeLimitSeconds != null ? ch.timeLimitSeconds : 2.0}">
          </div>
          <div class="field">
            <label for="chalFormMemoryLimit">MEMORY LIMIT (MB)</label>
            <input type="number" id="chalFormMemoryLimit" value="${ch.memoryLimitMb != null ? ch.memoryLimitMb : 256}">
          </div>
          <div class="field" style="grid-column:1/-1">
            <label for="chalFormLanguages">SUPPORTED PROGRAMMING LANGUAGES</label>
            <input id="chalFormLanguages" value="${escapeHTML(ch.supportedLanguages || 'JavaScript, Python, Java, C++')}">
          </div>
          <div class="field">
            <label for="chalFormInputFormat">INPUT FORMAT</label>
            <textarea id="chalFormInputFormat" rows="2" placeholder="e.g. An array of integers...">${escapeHTML(ch.inputFormat || '')}</textarea>
          </div>
          <div class="field">
            <label for="chalFormOutputFormat">OUTPUT FORMAT</label>
            <textarea id="chalFormOutputFormat" rows="2" placeholder="e.g. Return the target index...">${escapeHTML(ch.outputFormat || '')}</textarea>
          </div>
          <div class="field" style="grid-column:1/-1">
            <label for="chalFormConstraints">CONSTRAINTS</label>
            <textarea id="chalFormConstraints" rows="2" placeholder="1 <= nums.length <= 10^4">${escapeHTML(ch.constraints || '')}</textarea>
          </div>
          <div class="field">
            <label for="chalFormSampleInput">SAMPLE INPUT</label>
            <textarea id="chalFormSampleInput" rows="2" placeholder="[2, 7, 11, 15]">${escapeHTML(ch.sampleInput || '')}</textarea>
          </div>
          <div class="field">
            <label for="chalFormSampleOutput">SAMPLE OUTPUT</label>
            <textarea id="chalFormSampleOutput" rows="2" placeholder="[0, 1]">${escapeHTML(ch.sampleOutput || '')}</textarea>
          </div>
          <div class="field" style="grid-column:1/-1">
            <label for="chalFormStarterCode">STARTER CODE IMPLEMENTATION</label>
            <textarea id="chalFormStarterCode" class="code-textarea" rows="4" placeholder="// Write starter function...">${escapeHTML(ch.starterCode || '')}</textarea>
          </div>
          <div class="field" style="grid-column:1/-1">
            <label for="chalFormTestCases">SAMPLE TEST CASES (FOR STUDENTS)</label>
            <textarea id="chalFormTestCases" rows="3" placeholder="Input: ... -> Output: ...">${escapeHTML(ch.testCases || '')}</textarea>
          </div>
        </div>
      </div>

      <div class="modal-actions">
        <button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>
        <button type="button" class="btn btn-soft" data-action="submit-challenge-form" data-pub="DRAFT" data-id="${isEdit ? ch.id : ''}">
          Save as Draft 💾
        </button>
        <button type="button" class="btn btn-primary" data-action="submit-challenge-form" data-pub="PUBLISHED" data-id="${isEdit ? ch.id : ''}">
          ${isEdit ? 'Save & Publish 🚀' : 'Create & Publish 🚀'}
        </button>
      </div>
    </form>
  `, true);
}

function viewChallengeDetails(id){
  const ch = state.challenges.find(x => x.id === id);
  if(!ch) return;

  const comp = state.competitions.find(c => c.id === ch.competitionId);
  const isCoding = ch.questionType === 'CODING';

  openModal(`🧩 ${ch.title}`, `
    <div style="font-size:13px;line-height:1.6;color:var(--ink)">
      <div class="detail-meta-grid">
        <div class="detail-meta-item">
          <small>ASSOCIATED COMPETITION</small>
          <strong>🏆 ${escapeHTML(comp ? comp.title : ('Competition #' + ch.competitionId))}</strong>
        </div>
        <div class="detail-meta-item">
          <small>TYPE & DIFFICULTY</small>
          <strong>${isCoding ? '💻 CODING' : '📝 MCQ'} · ${escapeHTML(ch.difficulty || 'Medium')}</strong>
        </div>
        <div class="detail-meta-item">
          <small>POINTS / MARKS</small>
          <strong>🎯 +${ch.points} pts ${ch.negativeMarking > 0 ? `(-${ch.negativeMarking} neg)` : ''}</strong>
        </div>
        <div class="detail-meta-item">
          <small>PUBLICATION VISIBILITY</small>
          <strong>${escapeHTML(ch.publicationStatus || 'PUBLISHED')}</strong>
        </div>
      </div>

      <div class="detail-section-block">
        <h4>Problem Statement</h4>
        <p style="white-space:pre-wrap">${escapeHTML(ch.questionDescription || ch.desc || '')}</p>
      </div>

      ${!isCoding ? `
        <div class="detail-section-block">
          <h4>Multiple Choice Options</h4>
          <div style="display:grid;gap:8px">
            ${(ch.options && ch.options.length ? ch.options : [
              {optionLabel:'A',optionText:'Option A'},
              {optionLabel:'B',optionText:'Option B'},
              {optionLabel:'C',optionText:'Option C'},
              {optionLabel:'D',optionText:'Option D'}
            ]).map(o => {
              const isCorrect = (ch.correctAnswer || '').trim().toUpperCase() === o.optionLabel;
              return `
                <div style="display:flex;align-items:center;gap:10px;background:${isCorrect ? '#ecfdf5' : '#f8fafc'};border:1px solid ${isCorrect ? '#a7f3d0' : '#e2e8f0'};padding:8px 12px;border-radius:10px">
                  <strong style="color:${isCorrect ? '#059669' : 'var(--primary)'}">${o.optionLabel}</strong>
                  <span style="flex:1">${escapeHTML(o.optionText)}</span>
                  ${isCorrect ? '<span class="tag tag-green">✓ Correct Answer</span>' : ''}
                </div>
              `;
            }).join('')}
          </div>
          ${ch.explanation ? `<p style="margin-top:10px;font-size:12px;color:var(--muted)"><b>Explanation:</b> ${escapeHTML(ch.explanation)}</p>` : ''}
        </div>
      ` : `
        <div class="detail-section-block">
          <h4>Coding Requirements & Limits</h4>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:10px;font-size:12px">
            <div><b>Time Limit:</b> ${ch.timeLimitSeconds != null ? ch.timeLimitSeconds : 2.0}s</div>
            <div><b>Memory Limit:</b> ${ch.memoryLimitMb != null ? ch.memoryLimitMb : 256} MB</div>
            <div><b>Languages:</b> ${escapeHTML(ch.supportedLanguages || 'All')}</div>
            <div><b>Category:</b> ${escapeHTML(ch.category || 'Algorithms')}</div>
          </div>
          ${ch.inputFormat ? `<p><b>Input Format:</b> ${escapeHTML(ch.inputFormat)}</p>` : ''}
          ${ch.outputFormat ? `<p><b>Output Format:</b> ${escapeHTML(ch.outputFormat)}</p>` : ''}
          ${ch.constraints ? `<p><b>Constraints:</b> ${escapeHTML(ch.constraints)}</p>` : ''}
          ${ch.starterCode ? `
            <div style="margin-top:10px">
              <b>Starter Code:</b>
              <pre class="code-editor-box" style="margin:4px 0 0;padding:10px;font-size:11px">${escapeHTML(ch.starterCode)}</pre>
            </div>
          ` : ''}
          ${ch.testCases ? `
            <div style="margin-top:10px">
              <b>Sample Test Cases:</b>
              <pre style="background:#f1f5f9;padding:8px 12px;border-radius:8px;font-size:11px;margin:4px 0 0">${escapeHTML(ch.testCases)}</pre>
            </div>
          ` : ''}
        </div>
      `}
    </div>

    <div class="modal-actions">
      <button class="btn btn-outline" data-action="close-modal">Close</button>
      <button class="btn btn-primary" data-action="edit-challenge" data-id="${ch.id}">Edit Challenge ✏️</button>
    </div>
  `, true);
}

function confirmDeleteChallenge(id){
  const ch = state.challenges.find(x => x.id === id);
  if(!ch) return;

  openModal(`Delete Challenge: ${ch.title}`, `
    <div style="font-size:13px;line-height:1.6;color:var(--ink)">
      <p style="margin:0 0 12px">Are you sure you want to delete challenge <b>"${escapeHTML(ch.title)}"</b> (ID #${ch.id})?</p>

      <div style="background:#fff1f2;border:1px solid #fecdd3;border-radius:12px;padding:14px;margin-bottom:16px;color:#9f1239">
        ⚠️ <strong>Database Safety:</strong>
        <p style="margin:4px 0 0;font-size:12px">If students have submitted solutions for this challenge, the system will block permanent deletion to preserve candidate grading history and allow you to set it to <b>Draft</b> instead.</p>
      </div>
    </div>

    <div class="modal-actions">
      <button class="btn btn-outline" data-action="close-modal">Cancel</button>
      <button class="btn btn-danger" data-action="execute-delete-challenge" data-id="${ch.id}">Yes, Delete Challenge 🗑️</button>
    </div>
  `);
}


// ==========================================
// 5. REMAINING VIEWS (COMPETITIONS, CHALLENGES, ETC.)
// ==========================================
function competitionCard(c){
  const joined = state.enrolled.includes(c.id);
  const compChallenges = state.challenges.filter(ch => ch.competitionId === c.id);
  const mcqCount = compChallenges.filter(ch => ch.questionType === 'MCQ').length;
  const codingCount = compChallenges.filter(ch => ch.questionType === 'CODING').length;
  const totalPts = compChallenges.length > 0 ? compChallenges.reduce((acc, ch) => acc + (ch.points || 0), 0) : c.points;

  const studentId = state.currentUser?.rawId;
  const studentAttempts = state.examAttempts.filter(a => a.competitionId === c.id && (!studentId || a.studentId === studentId));
  const activeAttempt = studentAttempts.find(a => a.status === 'IN_PROGRESS' && new Date(a.deadline).getTime() > Date.now());
  const completedAttempt = studentAttempts.find(a => a.status === 'SUBMITTED' || a.status === 'EXPIRED');

  let actionBtn = '';
  if(state.activeRole === 'admin'){
    actionBtn = `<button class="btn btn-outline btn-small" data-action="competition-details" data-id="${c.id}">Manage / Details ⚙️</button>`;
  } else if(!joined){
    actionBtn = `
      <button class="btn btn-primary btn-small" data-action="join-competition" data-id="${c.id}">
        Join +
      </button>
    `;
  } else if(activeAttempt){
    actionBtn = `
      <button class="btn btn-primary btn-small" style="background:linear-gradient(135deg,#f59e0b,#d97706);box-shadow:0 4px 14px rgba(245,158,11,0.35);color:#fff" data-action="continue-test" data-id="${c.id}">
        Continue Test ⏳
      </button>
    `;
  } else if(completedAttempt){
    actionBtn = `
      <button class="btn btn-success btn-small" data-action="view-results" data-attempt-id="${completedAttempt.attemptId}">
        Results 📊 (${completedAttempt.score}/${completedAttempt.maxScore})
      </button>
    `;
  } else {
    actionBtn = `
      <button class="btn btn-primary btn-small btn-attend" data-action="prompt-start-test" data-id="${c.id}">
        Attend Test 🚀
      </button>
    `;
  }

  return `
    <article class="challenge-card">
      <div class="challenge-card-top">
        <div class="event-icon ${c.tone}">${c.icon}</div>
        <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap">
          <span class="tag tag-purple" title="Allotted contest time">⏱️ ${c.durationText || '60 min'}</span>
          ${joined ? `<span class="tag tag-green">✓ Joined</span>` : `<span class="tag tag-gray">Registration Open</span>`}
          <span class="tag ${c.tag}">${c.status}</span>
        </div>
      </div>
      <h3>${escapeHTML(c.title)}</h3>
      <p>${escapeHTML(c.desc)}</p>
      <div class="card-tags">
        <span class="tag tag-gray">${escapeHTML(c.category)}</span>
        <span class="tag tag-gray">🏅 ${totalPts} pts</span>
        ${compChallenges.length ? `
          <span class="tag tag-purple">📝 ${mcqCount} MCQ${mcqCount !== 1 ? 's' : ''}</span>
          <span class="tag tag-orange">💻 ${codingCount} Coding</span>
        ` : ''}
      </div>
      <div class="skill-row">
        <div class="skill-row-head">
          <span>Registrations</span>
          <span>${c.participants} people</span>
        </div>
        <div class="progress-wrap"><div class="progress-bar" style="width:${Math.max(c.progress,8)}%"></div></div>
      </div>
      <div class="card-bottom">
        <small>📅 ${c.date}</small>
        <div style="display:flex;gap:6px">
          <button class="btn btn-soft btn-small" data-action="competition-details" data-id="${c.id}">
            View Arena ↗
          </button>
          ${actionBtn}
        </div>
      </div>
    </article>
  `;
}

function competitions(){
  const isAdmin = state.activeRole === 'admin';
  return `
    ${pageHeading('Competitions', 'Discover events, join a team, and compete with your campus community.', 
      isAdmin ? `<button class="btn btn-primary" data-action="create-competition">＋ Create competition</button>` : ''
    )}
    <div class="filter-bar">
      <label class="filter-search">⌕ <input id="competitionSearch" placeholder="Search competitions..."></label>
      <select class="filter-select" id="competitionCategory">
        <option value="all">All categories</option>
        <option>Coding</option>
        <option>Design</option>
        <option>AI / ML</option>
        <option>Sustainability</option>
        <option>Data Science</option>
        <option>Business</option>
      </select>
      <select class="filter-select" id="competitionStatus">
        <option value="all">All status</option>
        <option>Live now</option>
        <option>Registration open</option>
        <option>Coming soon</option>
      </select>
      <span class="tag tag-purple">${state.competitions.length} events</span>
    </div>
    <div class="cards-grid" id="competitionCards">
      ${state.competitions.length ? state.competitions.map(competitionCard).join('') : `
        <div class="empty-state" style="grid-column:1/-1;padding:40px;background:white;border-radius:18px;border:1px dashed var(--border)">
          <div style="font-size:32px;margin-bottom:8px">🏆</div>
          <strong style="font-size:16px;color:var(--ink)">No Competitions Found</strong>
          <p style="color:var(--muted);margin-top:6px">${isAdmin ? 'Schedule the first campus competition or symposium to save it in MySQL.' : 'No competitions scheduled yet. Check back soon!'}</p>
          ${isAdmin ? `<button class="btn btn-primary btn-small" data-action="create-competition" style="margin-top:14px">＋ Create First Competition</button>` : ''}
        </div>
      `}
    </div>
  `;
}

function challengeCard(c){
  const done = state.solved.includes(c.id);
  const level = c.level === 'Easy' ? 'tag-green' : c.level === 'Medium' ? 'tag-orange' : 'tag-pink';
  const isCoding = c.questionType === 'CODING';
  const comp = state.competitions.find(x => x.id === c.competitionId);
  return `
    <article class="challenge-card">
      <div class="challenge-card-top">
        <div class="event-icon ${c.tone}">${c.icon}</div>
        <div style="display:flex;gap:5px">
          <span class="tag ${isCoding ? 'tag-orange' : 'tag-purple'}">${isCoding ? '💻 Coding' : '📝 MCQ'}</span>
          <span class="tag ${level}">${c.level}</span>
        </div>
      </div>
      <h3>${escapeHTML(c.title)}</h3>
      <p>${escapeHTML(c.desc)}</p>
      <div class="card-tags">
        <span class="tag tag-gray">${escapeHTML(c.category)}</span>
        <span class="tag tag-purple">✦ ${c.points} points</span>
        ${comp ? `<span class="tag tag-gray">🏆 ${escapeHTML(comp.title)}</span>` : ''}
      </div>
      <div class="card-bottom">
        <small>◷ ${c.time || '30 min'}</small>
        <button class="btn ${done ? 'btn-success' : 'btn-primary'} btn-small" data-action="solve-challenge" data-id="${c.id}">
          ${done ? '✓ Completed' : 'Solve question →'}
        </button>
      </div>
    </article>
  `;
}

function challenges(){
  const isAdmin = state.activeRole === 'admin';
  return `
    ${pageHeading('Challenge library', 'Small steps, big skills. Pick a challenge and start building.', `
      <div style="display:flex;gap:8px">
        <span class="tag tag-green">● ${state.solved.length} completed</span>
        ${isAdmin ? `<button class="btn btn-primary btn-small" data-action="create-challenge">＋ Add Challenge</button>` : ''}
      </div>
    `)}
    <div class="filter-bar">
      <label class="filter-search">⌕ <input id="challengeSearch" placeholder="Search challenges..."></label>
      <select class="filter-select" id="challengeCategory">
        <option value="all">All categories</option>
        <option>Algorithms</option>
        <option>Coding</option>
        <option>Data Science</option>
        <option>Frontend</option>
        <option>AI / ML</option>
      </select>
      <select class="filter-select" id="challengeLevel">
        <option value="all">All difficulty</option>
        <option>Easy</option>
        <option>Medium</option>
        <option>Hard</option>
      </select>
      <span class="tag tag-purple">${state.challenges.length} challenges</span>
    </div>
    <div class="cards-grid" id="challengeCards">
      ${state.challenges.length ? state.challenges.map(challengeCard).join('') : `
        <div class="empty-state" style="grid-column:1/-1;padding:40px;background:white;border-radius:18px;border:1px dashed var(--border)">
          <div style="font-size:32px;margin-bottom:8px">⚡</div>
          <strong style="font-size:16px;color:var(--ink)">No Challenges Available Yet</strong>
          <p style="color:var(--muted);margin-top:6px">${isAdmin ? 'Add coding, algorithm, or AI challenges to build out the arena repository.' : 'No challenges available right now. Check back soon!'}</p>
          ${isAdmin ? `<button class="btn btn-primary btn-small" data-action="create-challenge" style="margin-top:14px">＋ Create First Challenge</button>` : ''}
        </div>
      `}
    </div>
  `;
}

function statusTag(s){
  let cls = s==='Evaluated'?'tag-green':s==='Under review'?'tag-orange':s==='Needs revision'?'tag-pink':'tag-gray';
  return `<span class="tag ${cls}">${escapeHTML(s)}</span>`;
}

function submissions(){
  return `
    ${pageHeading('My submissions', 'Track your solutions, feedback, and scores in one place.', `
      <button class="btn btn-primary" data-page="challenges">＋ New submission</button>
    `)}
    <div class="stats-grid">
      ${statCard('▤','tint-purple',state.submissions.length,'Total submissions','Live MySQL')}
      ${statCard('✓','tint-green',state.submissions.filter(s=>s.status==='Evaluated').length,'Evaluated','Completed')}
      ${statCard('◷','tint-orange',state.submissions.filter(s=>s.status==='Under review').length,'Under review','Being checked')}
      ${statCard('★','tint-pink', state.submissions.length > 0 ? (Math.round(state.submissions.reduce((acc, s) => acc + (parseInt(s.score) || 0), 0) / state.submissions.length) + '%') : '—', 'Average score','Accredited')}
    </div>
    <section class="panel">
      <div class="panel-header">
        <div><h3>Submission history</h3><p>Latest work submitted to the arena</p></div>
        <label class="filter-search" style="max-width:210px;min-width:150px">⌕ <input id="submissionSearch" placeholder="Search submissions..."></label>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Submission ID</th><th>Challenge</th><th>Category</th><th>Date submitted</th><th>Status</th><th>Score</th><th>Action</th></tr>
          </thead>
          <tbody id="submissionRows">
            ${state.submissions.length ? state.submissions.map(submissionRow).join('') : `
              <tr><td colspan="7"><div class="empty-state" style="padding:30px"><div>📋</div><strong>No Submissions Yet</strong><p style="color:var(--muted)">Explore challenges and submit your solutions to start earning points!</p></div></td></tr>
            `}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function submissionRow(s){
  return `<tr><td><strong style="color:var(--purple)">${s.id}</strong></td><td><strong style="color:var(--ink)">${escapeHTML(s.challenge)}</strong></td><td>${escapeHTML(s.type)}</td><td>${s.date}</td><td>${statusTag(s.status)}</td><td><strong style="color:var(--ink)">${s.score}</strong></td><td><button class="btn btn-soft btn-small" data-action="submission-details" data-id="${s.id}">View</button></td></tr>`;
}

function getLeaders(){
  if(!state.studentsList || !state.studentsList.length) return [];
  
  const studentScores = {};
  (state.submissions || []).forEach(s => {
    if(s.studentId){
      const pts = parseInt(s.score) || (s.status === 'Evaluated' ? 95 : 50);
      studentScores[s.studentId] = (studentScores[s.studentId] || 0) + pts;
    }
  });

  const list = state.studentsList.map(st => {
    const rawId = st.rawId || parseInt(String(st.id).replace('STU-', '')) || 0;
    const pts = (studentScores[rawId] || 0) + 100;
    const solvedCount = (state.submissions || []).filter(s => s.studentId === rawId).length;
    return {
      id: rawId,
      name: st.name,
      dept: st.dept,
      points: pts,
      solvedCount,
      avatar: st.avatar || 'ST'
    };
  });

  list.sort((a,b) => b.points - a.points);

  return list.map((st, i) => [
    String(i + 1).padStart(2, '0'),
    st.name,
    st.dept,
    st.points,
    i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '',
    st.avatar,
    st.id,
    st.solvedCount
  ]);
}

function leaderboard(){
  const leadersList = getLeaders();
  const hasLeaders = leadersList.length > 0;

  return `
    ${pageHeading('Campus Leaderboard', 'Celebrate the collegiate builders pushing the limits of what they can do.', `
      <button class="btn btn-outline" data-action="export-leaderboard">⇩ Export CSV</button>
    `)}
    <section class="leaderboard-hero">
      <div>
        <p class="eyebrow">THIS MONTH'S TOP PERFORMERS</p>
        <h2>Every challenge counts. 🏆</h2>
        <p>Earn points in MySQL, solve challenges, and climb the campus rankings.</p>
      </div>
      <div class="podium">
        ${hasLeaders ? leadersList.slice(0,3).map((l,i)=>`
          <div class="podium-item ${i===0?'first':i===1?'second':'third'}">
            <div class="podium-avatar">${l[5]}</div>
            <strong>${escapeHTML(l[1].split(' ')[0])}</strong>
            <small>${l[3].toLocaleString()} pts</small>
            <div class="podium-base"></div>
          </div>
        `).join('') : `
          <div style="grid-column:1/-1;text-align:center;padding:24px;color:rgba(255,255,255,0.9);font-size:13px">
            ✦ Arena leaderboard is ready! Register students & submit solutions to see live podium honors.
          </div>
        `}
      </div>
    </section>
    <section class="panel">
      <div class="panel-header">
        <div><h3>Campus rankings</h3><p>Live MySQL deterministic points leaderboard</p></div>
        <span class="tag tag-purple">Real-Time Standings</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Rank</th><th>Student</th><th>Department</th><th>Challenges</th><th>Points</th><th>Status</th></tr>
          </thead>
          <tbody>
            ${hasLeaders ? leadersList.map((l,i)=>`
              <tr>
                <td><span class="rank-number ${l[4]}">${l[0]}</span></td>
                <td><div class="table-person"><span class="avatar ${l[6]===state.currentUser.rawId?'avatar-orange':'avatar-purple'}">${l[5]}</span><strong>${escapeHTML(l[1])} ${l[6]===state.currentUser.rawId?'<span class="tag tag-purple">You</span>':''}</strong></div></td>
                <td>${escapeHTML(l[2])}</td>
                <td>${l[7] || 0}</td>
                <td><strong style="color:var(--ink)">${l[3].toLocaleString()}</strong></td>
                <td><span class="tag ${i===0?'tag-green':'tag-purple'}">${i===0?'Leader':'Active'}</span></td>
              </tr>
            `).join('') : `
              <tr><td colspan="6"><div class="empty-state" style="padding:30px"><div>🏆</div><strong>No Ranked Students in Database Yet</strong><p style="color:var(--muted)">Register a new student account to claim the #1 spot on the leaderboard!</p></div></td></tr>
            `}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function historyPage(){
  return `
    ${pageHeading('Activity history', 'A timeline of your progress, submissions, and achievements.')}
    <section class="panel">
      <div class="panel-header">
        <div><h3>Your activity timeline</h3><p>Recent updates from across the arena</p></div>
        <span class="tag tag-green">Live updates</span>
      </div>
      <div class="panel-body">
        <div class="activity-list">${state.history.length ? activityRows() : '<div class="empty-state" style="padding:24px">No activity recorded yet. Join a contest or solve a challenge!</div>'}</div>
      </div>
    </section>
  `;
}

function students(){
  return `
    ${pageHeading('Student directory', 'View and manage student participation across the campus.', `
      <button class="btn btn-primary" data-action="add-student">＋ Add student</button>
    `)}
    <div class="filter-bar">
      <label class="filter-search">⌕ <input id="studentSearch" placeholder="Search students..."></label>
      <select class="filter-select" id="studentStatus">
        <option value="all">All statuses</option>
        <option>Active</option>
        <option>Pending</option>
      </select>
      <span class="tag tag-purple">${state.studentsList.length} students</span>
    </div>
    <section class="panel">
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Student</th><th>Email</th><th>Department</th><th>Year</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody id="studentRows">
            ${state.studentsList.length ? state.studentsList.map((s,i)=>`
              <tr>
                <td><div class="table-person"><span class="avatar ${i%2?'avatar-purple':'avatar-orange'}">${s.avatar}</span><strong>${escapeHTML(s.name)}</strong></div></td>
                <td>${escapeHTML(s.email)}</td>
                <td>${escapeHTML(s.dept)}</td>
                <td>${escapeHTML(s.year)}</td>
                <td><span class="tag ${s.status==='Active'?'tag-green':'tag-orange'}">${s.status}</span></td>
                <td><button class="btn btn-soft btn-small" data-action="student-details" data-id="${s.id}">View</button></td>
              </tr>
            `).join('') : `
              <tr><td colspan="6"><div class="empty-state" style="padding:30px"><div>👥</div><strong>Student Directory is Empty</strong><p style="color:var(--muted)">No student accounts have been created yet. Click "＋ Add student" above or register on the login page.</p></div></td></tr>
            `}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function reports(){
  return `
    ${pageHeading('Reports & analytics', 'Understand engagement and celebrate progress across your campus.', `
      <button class="btn btn-primary" data-action="export-report">⇩ Export report</button>
    `)}
    <div class="stats-grid">
      ${statCard('♙','tint-purple',state.studentsList.length,'Active students','Live MySQL')}
      ${statCard('⚡','tint-cyan',state.competitions.length,'Total Competitions','In Database')}
      ${statCard('✓','tint-green',state.challenges.length,'Available Challenges','In Database')}
      ${statCard('🏆','tint-orange',state.submissions.length,'Submissions Logged','In Database')}
    </div>
    <div class="grid-2">
      <section class="panel">
        <div class="panel-header">
          <div><h3>Participation overview</h3><p>Competition activity across the last 7 months</p></div>
          <select class="filter-select"><option>Last 7 months</option><option>Last 30 days</option></select>
        </div>
        <div class="panel-body">
          <div class="chart-box">${chartSVG()}</div>
          <div class="chart-legend">
            <span><i class="legend-dot" style="background:#7b5cf5"></i>Participants</span>
            <span><i class="legend-dot" style="background:#f56caa"></i>Submissions</span>
          </div>
        </div>
      </section>
      <section class="panel">
        <div class="panel-header"><div><h3>Challenge categories</h3><p>Share of completed challenges</p></div></div>
        <div class="panel-body">
          ${[['Coding',38,'#7b5cf5'],['Design',24,'#f56caa'],['Data & AI',21,'#49c7d9'],['Other',17,'#ffad5a']].map(x=>`
            <div class="skill-row">
              <div class="skill-row-head"><span>${x[0]}</span><span>${x[1]}%</span></div>
              <div class="progress-wrap"><div class="progress-bar" style="width:${x[1]}%;background:${x[2]}"></div></div>
            </div>
          `).join('')}
        </div>
      </section>
    </div>
  `;
}

function chartSVG(){
  return `<svg viewBox="0 0 500 210" role="img" aria-label="Monthly participation chart"><defs><linearGradient id="fillA" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8c72ff" stop-opacity=".25"/><stop offset="1" stop-color="#8c72ff" stop-opacity="0"/></linearGradient></defs>${[30,70,110,150,190].map(y=>`<line x1="32" y1="${y}" x2="490" y2="${y}" stroke="#efeff7" stroke-dasharray="3 5"/>`).join('')}<path d="M35 155 L105 126 L175 137 L245 86 L315 103 L385 54 L455 33 L455 190 L35 190Z" fill="url(#fillA)"/><polyline points="35,155 105,126 175,137 245,86 315,103 385,54 455,33" fill="none" stroke="#7b5cf5" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${[[35,155],[105,126],[175,137],[245,86],[315,103],[385,54],[455,33]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#fff" stroke="#7b5cf5" stroke-width="2"/>`).join('')}${['Apr','May','Jun','Jul','Aug','Sep','Oct'].map((m,i)=>`<text x="${35+i*70}" y="207" text-anchor="middle" font-size="10" fill="#9a9bb2">${m}</text>`).join('')}</svg>`;
}

function profile(){
  const user = getActiveUser();
  const isAdmin = state.activeRole === 'admin';

  return `
    ${pageHeading('My profile', 'Manage your profile details and personalize your arena experience.', `
      <button class="btn btn-primary" data-action="save-profile">Save changes</button>
    `)}
    <div class="profile-layout">
      <section class="panel profile-card">
        <div class="avatar ${isAdmin ? 'avatar-orange' : 'avatar-purple'} profile-big">${user.avatar}</div>
        <h2>${user.name}</h2>
        <p>${user.department} · ${isAdmin ? 'Faculty Lead' : user.year}</p>
        <span class="tag ${isAdmin ? 'tag-purple' : 'tag-green'}">✦ ${isAdmin ? 'Administrator' : 'Level 4 competitor'}</span>
        <div class="profile-stat-row">
          <div><strong>${isAdmin ? '6' : user.points.toLocaleString()}</strong><small>${isAdmin ? 'Contests' : 'Points'}</small></div>
          <div><strong>${isAdmin ? '18' : state.solved.length}</strong><small>${isAdmin ? 'Graded' : 'Solved'}</small></div>
          <div><strong>${isAdmin ? 'Lead' : user.rank}</strong><small>Status</small></div>
        </div>
        <button class="btn btn-soft" data-action="change-avatar" style="margin-top:20px;width:100%">Change avatar</button>
      </section>

      <section class="panel">
        <div class="panel-header"><div><h3>Personal information</h3><p>Keep your details up to date</p></div></div>
        <div class="panel-body">
          <form id="profileForm">
            <div class="form-grid">
              <div class="field">
                <label for="profileName">Full name</label>
                <input id="profileName" value="${escapeHTML(user.name)}" required>
              </div>
              <div class="field">
                <label for="profileEmail">Email address</label>
                <input id="profileEmail" type="email" value="${escapeHTML(user.email)}" required>
              </div>
              <div class="field">
                <label for="profileDept">Department</label>
                <select id="profileDept">
                  <option ${user.department.includes('Computer Science')?'selected':''}>Computer Science</option>
                  <option ${user.department.includes('Information Technology')?'selected':''}>Information Technology</option>
                  <option ${user.department.includes('AI')?'selected':''}>AI & Data Science</option>
                  <option ${user.department.includes('Electronics')?'selected':''}>Electronics</option>
                  ${isAdmin ? `<option selected>${escapeHTML(user.department)}</option>` : ''}
                </select>
              </div>
              <div class="field">
                <label for="profileYear">${isAdmin ? 'Designation' : 'Academic year'}</label>
                <input id="profileYear" value="${escapeHTML(user.year || '2nd year')}" required>
              </div>
            </div>
            <div class="field">
              <label for="profileBio">About me</label>
              <textarea id="profileBio">${escapeHTML(user.bio || '')}</textarea>
            </div>
            <button class="btn btn-primary" type="submit">Save profile ↗</button>
          </form>
        </div>
      </section>
    </div>
  `;
}

// ==========================================
// RENDER & ROUTING
// ==========================================
function render(){
  const views = {
    landing,
    auth: authView,
    dashboard,
    'my-tests': myTests,
    admin,
    'admin-tests': adminTests,
    'admin-attempts': adminAttempts,
    'admin-competitions': adminCompetitions,
    'admin-challenges': adminChallenges,
    competitions: () => state.activeRole === 'admin' ? adminCompetitions() : competitions(),
    challenges: () => state.activeRole === 'admin' ? adminChallenges() : challenges(),
    submissions,
    leaderboard,
    results: resultsPage,
    history: historyPage,
    students,
    reports,
    profile
  };

  const renderer = views[state.page] || landing;
  const contentEl = $('#pageContent');
  if(contentEl) contentEl.innerHTML = renderer();
  const crumbEl = $('#pageCrumb');
  if(crumbEl) crumbEl.textContent = pageNames[state.page] || 'Overview';

  $$('.nav-item[data-page]').forEach(b => {
    b.classList.toggle('active', b.dataset.page === state.page);
  });

  updateUserUI();
  $('#sidebar')?.classList.remove('open');
  window.scrollTo({top:0, behavior:'smooth'});
}

function go(page, opts={}){
  if(opts.tab) state.authTab = opts.tab;
  if(opts.role) state.authRole = opts.role;

  const currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();

  // If navigating to landing and not currently on landing/index
  if(page === 'landing' && currentFile !== 'landing.html' && currentFile !== 'index.html' && currentFile !== ''){
    saveState();
    window.location.href = 'landing.html';
    return;
  }

  // If navigating to auth and not currently on login.html
  if(page === 'auth' && currentFile !== 'login.html'){
    saveState();
    const q = [];
    if(opts.tab) q.push(`tab=${encodeURIComponent(opts.tab)}`);
    if(opts.role) q.push(`role=${encodeURIComponent(opts.role)}`);
    window.location.href = 'login.html' + (q.length ? '?' + q.join('&') : '');
    return;
  }

  // If navigating to student dashboard and not currently on student.html
  if((page === 'dashboard' || ['my-tests','submissions','leaderboard','history','results'].includes(page)) && currentFile !== 'student.html'){
    state.page = page;
    state.activeRole = 'student';
    saveState();
    window.location.href = 'student.html';
    return;
  }

  // If navigating to admin dashboard and not currently on admin.html
  if((page === 'admin' || ['students','reports','admin-tests','admin-competitions','admin-challenges','admin-attempts'].includes(page)) && currentFile !== 'admin.html'){
    state.page = page;
    state.activeRole = 'admin';
    saveState();
    window.location.href = 'admin.html';
    return;
  }

  state.page = page;
  saveState();
  render();
}

function formatDuration(mins){
  const m = parseInt(mins) || 60;
  if(m < 60) return `${m} min`;
  const hrs = Math.floor(m / 60);
  const rem = m % 60;
  return rem > 0 ? `${hrs} hr ${rem} min` : `${hrs} hr${hrs > 1 ? 's' : ''}`;
}

window.competitionBuilder = {
  step: 1,
  title: '',
  category: 'Coding',
  desc: '',
  startDate: new Date().toISOString().split('T')[0],
  endDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
  durationMinutes: 60,
  maxParticipants: 100,
  activeQType: 'MCQ',
  questions: []
};

function initCompetitionBuilder(){
  const today = new Date().toISOString().split('T')[0];
  const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
  window.competitionBuilder = {
    step: 1,
    title: '',
    category: 'Coding',
    desc: '',
    startDate: today,
    endDate: nextWeek,
    durationMinutes: 60,
    maxParticipants: 100,
    activeQType: 'MCQ',
    questions: []
  };
}

function syncBuilderInputs(){
  const b = window.competitionBuilder;
  if(!b) return;
  if($('#builderTitle')) b.title = $('#builderTitle').value.trim();
  if($('#builderCategory')) b.category = $('#builderCategory').value;
  if($('#builderMaxParticipants')) b.maxParticipants = parseInt($('#builderMaxParticipants').value) || 100;
  if($('#builderStartDate')) b.startDate = $('#builderStartDate').value;
  if($('#builderEndDate')) b.endDate = $('#builderEndDate').value;
  if($('#builderDesc')) b.desc = $('#builderDesc').value.trim();
  if($('#builderCustomTime')) b.durationMinutes = parseInt($('#builderCustomTime').value) || b.durationMinutes || 60;
}

function renderCompetitionBuilderModal(){
  const b = window.competitionBuilder;
  const durFormatted = formatDuration(b.durationMinutes);
  const mcqCount = b.questions.filter(q => q.type === 'MCQ').length;
  const codingCount = b.questions.filter(q => q.type === 'CODING').length;
  const totalPoints = b.questions.reduce((acc, q) => acc + (parseInt(q.points) || 0), 0);

  const html = `
    <div class="builder-stepper">
      <button type="button" class="builder-step-btn ${b.step === 1 ? 'active' : ''}" data-action="builder-nav-step" data-step="1">
        <span>🏆</span> 1. Contest & Allotted Time
      </button>
      <button type="button" class="builder-step-btn ${b.step === 2 ? 'active' : ''}" data-action="builder-nav-step" data-step="2">
        <span>✍️</span> 2. Create Questions (MCQ & Coding)
      </button>
      <button type="button" class="builder-step-btn ${b.step === 3 ? 'active' : ''}" data-action="builder-nav-step" data-step="3">
        <span>📋</span> 3. Review & Staged Questions <span class="step-count-badge">${b.questions.length}</span>
      </button>
    </div>

    ${b.step === 1 ? `
      <!-- STEP 1: EVENT DETAILS & ALLOTTED TIME -->
      <div class="form-grid">
        <div class="field" style="grid-column:1/-1">
          <label for="builderTitle">COMPETITION TITLE *</label>
          <input id="builderTitle" value="${escapeHTML(b.title)}" placeholder="e.g. National Campus Coding Hackathon 2026" required>
        </div>
        <div class="field">
          <label for="builderCategory">TRACK / CATEGORY</label>
          <select id="builderCategory">
            <option ${b.category === 'Coding' ? 'selected' : ''}>Coding</option>
            <option ${b.category === 'Algorithms' ? 'selected' : ''}>Algorithms</option>
            <option ${b.category === 'Data Structures' ? 'selected' : ''}>Data Structures</option>
            <option ${b.category === 'AI / ML' ? 'selected' : ''}>AI / ML</option>
            <option ${b.category === 'Web Development' ? 'selected' : ''}>Web Development</option>
            <option ${b.category === 'Cybersecurity' ? 'selected' : ''}>Cybersecurity</option>
          </select>
        </div>
        <div class="field">
          <label for="builderMaxParticipants">MAX PARTICIPANTS</label>
          <input id="builderMaxParticipants" type="number" min="1" max="5000" value="${b.maxParticipants}">
        </div>
      </div>

      <!-- ALLOTTED TIME CARD -->
      <div class="allotted-time-card">
        <div class="allotted-time-header">
          <strong>⏱️ ALLOTTED TIME (CONTEST DURATION) *</strong>
          <span class="time-badge-pill" id="builderTimePill">⏱️ ${b.durationMinutes} Minutes (${durFormatted})</span>
        </div>
        <p style="font-size:11px;color:var(--muted);margin:0 0 10px">
          Select or customize the total allotted time. Once students start their contest attempt, this countdown governs their MCQ and coding submissions.
        </p>
        <div class="duration-chips-row">
          ${[30, 45, 60, 90, 120, 180].map(mins => `
            <button type="button" class="duration-chip ${b.durationMinutes === mins ? 'selected' : ''}" data-action="builder-set-time" data-mins="${mins}">
              ⏱️ ${mins} min${mins >= 60 ? ` (${formatDuration(mins)})` : ''}
            </button>
          `).join('')}
        </div>
        <div style="display:flex;align-items:center;gap:12px;margin-top:6px">
          <label style="font-size:11px;font-weight:700;color:#6f718f;white-space:nowrap">Custom Minutes:</label>
          <input id="builderCustomTime" type="number" min="5" max="720" value="${b.durationMinutes}" style="width:110px;padding:8px 10px;border:1px solid #dcd4ff;border-radius:9px;font-weight:700;font-size:12px" oninput="if(window.competitionBuilder){ window.competitionBuilder.durationMinutes = parseInt(this.value)||60; const p = document.getElementById('builderTimePill'); if(p) p.innerHTML = '⏱️ ' + this.value + ' Minutes (' + formatDuration(this.value) + ')'; document.querySelectorAll('.duration-chip').forEach(c => c.classList.toggle('selected', Number(c.dataset.mins) === parseInt(this.value))); }">
          <span style="font-size:11px;color:var(--muted)">Range: 5 to 720 minutes</span>
        </div>
      </div>

      <div class="form-grid">
        <div class="field">
          <label for="builderStartDate">START DATE</label>
          <input id="builderStartDate" type="date" value="${b.startDate}">
        </div>
        <div class="field">
          <label for="builderEndDate">END DATE</label>
          <input id="builderEndDate" type="date" value="${b.endDate}">
        </div>
        <div class="field" style="grid-column:1/-1">
          <label for="builderDesc">DESCRIPTION & RULES *</label>
          <textarea id="builderDesc" placeholder="Describe the challenges, scoring structure, guidelines, and target audience...">${escapeHTML(b.desc)}</textarea>
        </div>
      </div>

      <div class="modal-actions">
        <button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>
        <button type="button" class="btn btn-primary" data-action="builder-save-step-1">Next: Create Questions (MCQ & Coding) →</button>
      </div>
    ` : b.step === 2 ? `
      <!-- STEP 2: CREATE QUESTIONS (MCQ & CODING) -->
      <div style="display:flex;align-items:center;justify-content:space-between;background:#f8f7ff;padding:10px 14px;border-radius:12px;margin-bottom:16px;border:1px solid #eee8ff">
        <div>
          <strong style="font-size:12px;color:var(--ink)">Competition: ${escapeHTML(b.title || 'Untitled Competition')}</strong>
          <span style="font-size:11px;color:var(--muted);display:block;margin-top:2px">Allotted Time: <b>${b.durationMinutes} mins (${durFormatted})</b> · Track: <b>${escapeHTML(b.category)}</b></span>
        </div>
        <span class="tag tag-purple">Staged Questions: ${b.questions.length}</span>
      </div>

      <!-- Toggle question type -->
      <div class="question-type-toggle">
        <div class="q-type-card ${b.activeQType === 'MCQ' ? 'selected' : ''}" data-action="builder-set-qtype" data-type="MCQ">
          <div class="q-type-icon tint-purple">📝</div>
          <div>
            <strong>Multiple Choice Question (MCQ)</strong>
            <small>4 options, 1 correct choice, auto-graded</small>
          </div>
        </div>
        <div class="q-type-card ${b.activeQType === 'CODING' ? 'selected' : ''}" data-action="builder-set-qtype" data-type="CODING">
          <div class="q-type-icon tint-orange">💻</div>
          <div>
            <strong>Coding Challenge</strong>
            <small>Problem statement, starter code & test cases</small>
          </div>
        </div>
      </div>

      ${b.activeQType === 'MCQ' ? `
        <!-- MCQ FORM -->
        <div style="background:#fff;border:1px solid #eeecf7;border-radius:14px;padding:16px;margin-bottom:16px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <strong style="font-size:12px;color:var(--purple);display:flex;align-items:center;gap:6px">📝 ADD MULTIPLE CHOICE QUESTION</strong>
            <div style="display:flex;align-items:center;gap:6px">
              <label style="font-size:10px;font-weight:700;color:var(--muted)">POINTS:</label>
              <input id="qMcqPoints" type="number" min="5" max="100" value="20" style="width:70px;padding:5px 8px;border:1px solid #ded5ff;border-radius:8px;font-weight:700">
            </div>
          </div>

          <div class="field">
            <label for="qMcqTitle">QUESTION TITLE / SUMMARY *</label>
            <input id="qMcqTitle" placeholder="e.g. Binary Search Tree Search Complexity" required>
          </div>

          <div class="field">
            <label for="qMcqDesc">QUESTION STATEMENT / PROMPT *</label>
            <textarea id="qMcqDesc" style="min-height:75px" placeholder="e.g. What is the average time complexity of searching for an element in a balanced Binary Search Tree (AVL / Red-Black Tree)?"></textarea>
          </div>

          <label style="font-size:10px;font-weight:700;color:#6f718f;display:block;margin:10px 0 6px">OPTIONS & CORRECT ANSWER (Select the radio of the correct choice) *</label>
          <div class="mcq-options-container">
            <div class="mcq-option-row is-correct" id="optRowA">
              <span class="opt-label-badge">A</span>
              <input class="mcq-option-input" id="qOptA" placeholder="Option A text" value="O(log n)">
              <label class="correct-radio-label">
                <input type="radio" name="builderCorrectOpt" value="A" checked data-action="builder-radio-change"> Correct ✓
              </label>
            </div>
            <div class="mcq-option-row" id="optRowB">
              <span class="opt-label-badge">B</span>
              <input class="mcq-option-input" id="qOptB" placeholder="Option B text" value="O(n)">
              <label class="correct-radio-label">
                <input type="radio" name="builderCorrectOpt" value="B" data-action="builder-radio-change"> Correct ✓
              </label>
            </div>
            <div class="mcq-option-row" id="optRowC">
              <span class="opt-label-badge">C</span>
              <input class="mcq-option-input" id="qOptC" placeholder="Option C text" value="O(n log n)">
              <label class="correct-radio-label">
                <input type="radio" name="builderCorrectOpt" value="C" data-action="builder-radio-change"> Correct ✓
              </label>
            </div>
            <div class="mcq-option-row" id="optRowD">
              <span class="opt-label-badge">D</span>
              <input class="mcq-option-input" id="qOptD" placeholder="Option D text" value="O(1)">
              <label class="correct-radio-label">
                <input type="radio" name="builderCorrectOpt" value="D" data-action="builder-radio-change"> Correct ✓
              </label>
            </div>
          </div>

          <div style="display:flex;justify-content:flex-end">
            <button type="button" class="btn btn-primary" data-action="builder-add-mcq">＋ Add MCQ Question to Staging Queue</button>
          </div>
        </div>
      ` : `
        <!-- CODING FORM -->
        <div style="background:#fff;border:1px solid #eeecf7;border-radius:14px;padding:16px;margin-bottom:16px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <strong style="font-size:12px;color:var(--orange);display:flex;align-items:center;gap:6px">💻 ADD CODING CHALLENGE</strong>
            <div style="display:flex;align-items:center;gap:10px">
              <select id="qCodingLang" style="padding:5px 8px;border:1px solid #ded5ff;border-radius:8px;font-size:11px;font-weight:700">
                <option>Java</option>
                <option>Python</option>
                <option>C++</option>
                <option>JavaScript</option>
              </select>
              <div style="display:flex;align-items:center;gap:4px">
                <label style="font-size:10px;font-weight:700;color:var(--muted)">POINTS:</label>
                <input id="qCodingPoints" type="number" min="10" max="500" value="100" style="width:70px;padding:5px 8px;border:1px solid #ded5ff;border-radius:8px;font-weight:700">
              </div>
            </div>
          </div>

          <div class="field">
            <label for="qCodingTitle">CHALLENGE TITLE *</label>
            <input id="qCodingTitle" placeholder="e.g. Reverse Linked List in Groups of K" required>
          </div>

          <div class="field">
            <label for="qCodingDesc">PROBLEM STATEMENT & CONSTRAINTS *</label>
            <textarea id="qCodingDesc" style="min-height:85px" placeholder="Describe the problem, input format, output format, and constraints..."></textarea>
          </div>

          <div class="field">
            <label for="qCodingStarter">STARTER CODE TEMPLATE</label>
            <div class="code-editor-box">
              <div class="code-editor-top">
                <span>BOILERPLATE TEMPLATE</span>
                <span>Language Syntax</span>
              </div>
              <textarea id="qCodingStarter" class="code-textarea" placeholder="// Write starter function signature or class here\nclass Solution {\n    public int solve(int[] nums) {\n        return 0;\n    }\n}"></textarea>
            </div>
          </div>

          <div class="form-grid">
            <div class="field">
              <label for="qCodingTestCases">SAMPLE TEST CASES / INPUT-OUTPUT</label>
              <textarea id="qCodingTestCases" style="min-height:70px" placeholder="Input: nums = [2,7,11,15], target = 9\nOutput: [0,1]"></textarea>
            </div>
            <div class="field">
              <label for="qCodingSolution">REFERENCE SOLUTION / ALGORITHM APPROACH</label>
              <textarea id="qCodingSolution" style="min-height:70px" placeholder="e.g. Use HashMap to store complement values in O(N) time and O(N) space."></textarea>
            </div>
          </div>

          <div style="display:flex;justify-content:flex-end">
            <button type="button" class="btn btn-primary" data-action="builder-add-coding">＋ Add Coding Challenge to Staging Queue</button>
          </div>
        </div>
      `}

      <!-- STAGED QUESTIONS QUEUE -->
      <div class="staged-questions-panel">
        <div class="staged-questions-header">
          <strong>📋 Staged Questions in this Competition (${b.questions.length})</strong>
          <span style="font-size:11px;font-weight:700;color:var(--purple)">Total Points: ${totalPoints} pts</span>
        </div>
        ${b.questions.length ? `
          <div class="staged-q-list">
            ${b.questions.map((q, idx) => `
              <div class="staged-q-item">
                <div class="staged-q-left">
                  <span class="tag ${q.type === 'CODING' ? 'tag-orange' : 'tag-purple'}">${q.type === 'CODING' ? '💻 Coding' : '📝 MCQ'}</span>
                  <div>
                    <strong>Q${idx+1}. ${escapeHTML(q.title)}</strong>
                    <small>${q.type === 'MCQ' ? `Options: ${q.options.length} · Correct: Option ${q.correctAnswer}` : `Language: ${q.language || 'Code'} · Starter code ready`}</small>
                  </div>
                </div>
                <div style="display:flex;align-items:center;gap:10px">
                  <span class="tag tag-gray">${q.points} pts</span>
                  <button type="button" class="delete-q-btn" data-action="builder-remove-q" data-idx="${idx}" title="Remove question">×</button>
                </div>
              </div>
            `).join('')}
          </div>
        ` : `
          <div style="text-align:center;padding:20px;color:var(--muted);font-size:11px">
            No questions added yet. Use the form above to add MCQ or Coding challenges to this competition.
          </div>
        `}
      </div>

      <div class="modal-actions" style="margin-top:20px">
        <button type="button" class="btn btn-outline" data-action="builder-nav-step" data-step="1">← Back to Details</button>
        <button type="button" class="btn btn-primary" data-action="builder-nav-step" data-step="3">Proceed to Review & Publish →</button>
      </div>
    ` : `
      <!-- STEP 3: REVIEW & PUBLISH -->
      <div style="background:#fff;border:1px solid #eeecf7;border-radius:16px;padding:20px;margin-bottom:18px">
        <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px">
          <div class="event-icon tint-purple" style="width:48px;height:48px;font-size:24px">🏆</div>
          <div>
            <h3 style="margin:0 0 4px;font-family:'Space Grotesk',sans-serif;font-size:18px">${escapeHTML(b.title || 'Untitled Competition')}</h3>
            <span style="font-size:11px;color:var(--muted)">Track: <b>${escapeHTML(b.category)}</b> · Schedule: <b>${b.startDate} to ${b.endDate}</b></span>
          </div>
        </div>
        <p style="color:var(--muted);font-size:12px;line-height:1.7;margin:0 0 16px">${escapeHTML(b.desc || 'No description provided.')}</p>

        <div class="stats-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:16px">
          <div style="background:#f8f7ff;padding:12px;border-radius:12px;text-align:center">
            <span style="display:block;font-size:9px;color:var(--muted);font-weight:700">ALLOTTED TIME</span>
            <strong style="display:block;font-size:16px;color:var(--purple);margin-top:3px">⏱️ ${b.durationMinutes}m</strong>
            <small style="font-size:9px;color:var(--muted)">${durFormatted}</small>
          </div>
          <div style="background:#f8f7ff;padding:12px;border-radius:12px;text-align:center">
            <span style="display:block;font-size:9px;color:var(--muted);font-weight:700">TOTAL QUESTIONS</span>
            <strong style="display:block;font-size:16px;color:var(--ink);margin-top:3px">${b.questions.length}</strong>
            <small style="font-size:9px;color:var(--muted)">${mcqCount} MCQs, ${codingCount} Coding</small>
          </div>
          <div style="background:#f8f7ff;padding:12px;border-radius:12px;text-align:center">
            <span style="display:block;font-size:9px;color:var(--muted);font-weight:700">TOTAL POINTS</span>
            <strong style="display:block;font-size:16px;color:var(--green);margin-top:3px">${totalPoints} pts</strong>
            <small style="font-size:9px;color:var(--muted)">Max score</small>
          </div>
          <div style="background:#f8f7ff;padding:12px;border-radius:12px;text-align:center">
            <span style="display:block;font-size:9px;color:var(--muted);font-weight:700">MAX PARTICIPANTS</span>
            <strong style="display:block;font-size:16px;color:var(--orange);margin-top:3px">${b.maxParticipants}</strong>
            <small style="font-size:9px;color:var(--muted)">Seats</small>
          </div>
        </div>

        <strong style="font-size:12px;display:block;margin-bottom:10px;color:var(--ink)">Questions Summary (${b.questions.length}):</strong>
        ${b.questions.length ? `
          <div class="staged-q-list">
            ${b.questions.map((q, idx) => `
              <div class="staged-q-item">
                <div class="staged-q-left">
                  <span class="tag ${q.type === 'CODING' ? 'tag-orange' : 'tag-purple'}">${q.type === 'CODING' ? '💻 Coding' : '📝 MCQ'}</span>
                  <div>
                    <strong>Q${idx+1}. ${escapeHTML(q.title)}</strong>
                    <small style="color:var(--muted)">${escapeHTML(q.desc.slice(0, 70))}${q.desc.length > 70 ? '...' : ''}</small>
                  </div>
                </div>
                <span class="tag tag-gray">🏅 ${q.points} pts</span>
              </div>
            `).join('')}
          </div>
        ` : `
          <div style="background:#fff7ed;color:#c2410c;padding:12px;border-radius:10px;font-size:11px">
            ⚠️ No questions staged yet. You can publish now and add questions later, or click "Back to Questions" to add MCQ or Coding questions.
          </div>
        `}
      </div>

      <div class="modal-actions">
        <button type="button" class="btn btn-outline" data-action="builder-nav-step" data-step="2">← Back to Questions</button>
        <button type="button" class="btn btn-primary" data-action="publish-competition-builder">🚀 Save & Publish Competition to MySQL</button>
      </div>
    `}
  `;

  openModal('Create Competition with Allotted Time & Questions', html, true);
}

function openStandaloneChallengeModal(defaultCompId){
  const compId = defaultCompId || (state.competitions.length > 0 ? state.competitions[0].id : 1);
  openModal('Add Challenge / Question', `
    <form id="standaloneChallengeForm">
      <div class="field">
        <label for="standaloneCompSelect">TARGET COMPETITION *</label>
        <select id="standaloneCompSelect">
          ${state.competitions.map(c => `
            <option value="${c.id}" ${c.id === compId ? 'selected' : ''}>${escapeHTML(c.title)} (⏱️ ${c.durationText || '60 min'})</option>
          `).join('')}
        </select>
      </div>

      <div class="question-type-toggle">
        <div class="q-type-card selected" id="standaloneCardMCQ" data-action="standalone-set-qtype" data-type="MCQ">
          <div class="q-type-icon tint-purple">📝</div>
          <div>
            <strong>Multiple Choice Question (MCQ)</strong>
            <small>Options A, B, C, D & correct answer</small>
          </div>
        </div>
        <div class="q-type-card" id="standaloneCardCODING" data-action="standalone-set-qtype" data-type="CODING">
          <div class="q-type-icon tint-orange">💻</div>
          <div>
            <strong>Coding Challenge</strong>
            <small>Problem statement & starter code</small>
          </div>
        </div>
      </div>
      <input type="hidden" id="standaloneQType" value="MCQ">

      <div class="field">
        <label for="standaloneTitle">QUESTION TITLE *</label>
        <input id="standaloneTitle" required placeholder="e.g. Dynamic Programming - Longest Substring">
      </div>

      <div class="field">
        <label for="standaloneDesc">PROBLEM STATEMENT / DESCRIPTION *</label>
        <textarea id="standaloneDesc" required placeholder="Describe the question or problem statement..."></textarea>
      </div>

      <div class="field">
        <label for="standalonePoints">POINTS</label>
        <input id="standalonePoints" type="number" min="5" max="500" value="20" required>
      </div>

      <div id="standaloneMcqSection">
        <label style="font-size:10px;font-weight:700;color:#6f718f;display:block;margin:10px 0 6px">OPTIONS & CORRECT ANSWER *</label>
        <div class="mcq-options-container">
          <div class="mcq-option-row is-correct" id="sOptRowA">
            <span class="opt-label-badge">A</span>
            <input class="mcq-option-input" id="sOptA" placeholder="Option A" value="O(N log N)">
            <label class="correct-radio-label"><input type="radio" name="standaloneCorrectOpt" value="A" checked data-action="builder-radio-change"> Correct ✓</label>
          </div>
          <div class="mcq-option-row" id="sOptRowB">
            <span class="opt-label-badge">B</span>
            <input class="mcq-option-input" id="sOptB" placeholder="Option B" value="O(N^2)">
            <label class="correct-radio-label"><input type="radio" name="standaloneCorrectOpt" value="B" data-action="builder-radio-change"> Correct ✓</label>
          </div>
          <div class="mcq-option-row" id="sOptRowC">
            <span class="opt-label-badge">C</span>
            <input class="mcq-option-input" id="sOptC" placeholder="Option C" value="O(2^N)">
            <label class="correct-radio-label"><input type="radio" name="standaloneCorrectOpt" value="C" data-action="builder-radio-change"> Correct ✓</label>
          </div>
          <div class="mcq-option-row" id="sOptRowD">
            <span class="opt-label-badge">D</span>
            <input class="mcq-option-input" id="sOptD" placeholder="Option D" value="O(N)">
            <label class="correct-radio-label"><input type="radio" name="standaloneCorrectOpt" value="D" data-action="builder-radio-change"> Correct ✓</label>
          </div>
        </div>
      </div>

      <div id="standaloneCodingSection" style="display:none">
        <div class="field">
          <label for="standaloneLang">PRIMARY LANGUAGE</label>
          <select id="standaloneLang">
            <option>Java</option>
            <option>Python</option>
            <option>C++</option>
            <option>JavaScript</option>
          </select>
        </div>
        <div class="field">
          <label for="standaloneStarter">STARTER CODE TEMPLATE</label>
          <div class="code-editor-box">
            <textarea id="standaloneStarter" class="code-textarea" placeholder="class Solution {\n    // Code here\n}"></textarea>
          </div>
        </div>
        <div class="field">
          <label for="standaloneTestCases">SAMPLE INPUT / OUTPUT (TEST CASES)</label>
          <textarea id="standaloneTestCases" placeholder="Input: ...\nOutput: ..."></textarea>
        </div>
      </div>

      <div class="modal-actions">
        <button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>
        <button type="submit" class="btn btn-primary">Save Question to MySQL ✓</button>
      </div>
    </form>
  `, true);
}

function openModal(title, body, isWide = false){
  $('#modalTitle').textContent = title;
  $('#modalBody').innerHTML = body;
  const modalEl = document.querySelector('.modal');
  if(modalEl){
    if(isWide) modalEl.classList.add('modal-wide');
    else modalEl.classList.remove('modal-wide');
  }
  $('#modalBackdrop').classList.add('open');
  $('#modalBackdrop').setAttribute('aria-hidden', 'false');
}

function closeModal(){
  $('#modalBackdrop').classList.remove('open');
  $('#modalBackdrop').setAttribute('aria-hidden', 'true');
  const modalEl = document.querySelector('.modal');
  if(modalEl) modalEl.classList.remove('modal-wide');
}

// Helper to ensure a valid studentId in MySQL for registrations and submissions
async function getOrRegisterStudentId(){
  if(state.currentUser?.rawId) return state.currentUser.rawId;
  if(state.studentsList && state.studentsList.length > 0){
    state.currentUser.rawId = state.studentsList[0].rawId;
    return state.currentUser.rawId;
  }
  const resSt = await api.post('/api/students', {
    studentName: state.currentUser?.name || 'Student Participant',
    email: state.currentUser?.email || 'student@campus.edu',
    department: state.currentUser?.department || 'Computer Science',
    yearOfStudy: 2
  });
  if(resSt.ok && resSt.data && resSt.data.studentId){
    state.currentUser.rawId = resSt.data.studentId;
    return resSt.data.studentId;
  }
  return 1;
}

// ==========================================
// EXAMINATION SESSION RUNNER & CONTROLLER
// ==========================================

function promptStartTest(competitionId){
  const c = state.competitions.find(x => x.id === competitionId);
  if(!c) return;

  if(state.activeRole === 'student' && !state.enrolled.includes(competitionId)){
    openModal(`🔒 Registration Required`, `
      <div style="font-size:13px;line-height:1.6;color:var(--ink)">
        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:14px;margin-bottom:14px;color:#92400e">
          ⚠️ <strong>Registration Required:</strong>
          <p style="margin:4px 0 0">You must join/register for <b>${escapeHTML(c.title)}</b> first before you can attend this test or competition.</p>
        </div>
        <p>Registering ensures your student score is recorded, ranked on the arena leaderboard, and preserved in official records.</p>
      </div>
      <div class="modal-actions">
        <button class="btn btn-outline" data-action="close-modal">Cancel</button>
        <button class="btn btn-primary btn-attend" data-action="join-and-start-competition" data-id="${c.id}">
          Join Competition & Attend Now 🚀
        </button>
      </div>
    `);
    return;
  }

  const studentId = state.currentUser?.rawId;
  const compChallenges = state.challenges.filter(ch => ch.competitionId === c.id);
  const qCount = compChallenges.length || c.questionsCount || 5;
  const totalMarks = c.totalMarks || (compChallenges.length > 0 ? compChallenges.reduce((acc, ch) => acc + (ch.points || 0), 0) : 100);

  // Check if active attempt already exists
  const active = state.examAttempts.find(a => 
    a.competitionId === c.id && 
    (!studentId || a.studentId === studentId) && 
    a.status === 'IN_PROGRESS' && 
    new Date(a.deadline).getTime() > Date.now()
  );

  if(active){
    openModal(`⏳ Resume Examination: ${c.title}`, `
      <div style="background:#fffbeb;border:1.5px solid #fde68a;border-radius:14px;padding:18px;margin-bottom:18px">
        <div style="display:flex;align-items:center;gap:12px">
          <span style="font-size:28px">⚡</span>
          <div>
            <strong style="color:#92400e;font-size:14px;display:block">Active Examination Session in Progress</strong>
            <p style="color:#b45309;font-size:12px;margin:4px 0 0">You already have an ongoing attempt started at ${new Date(active.startTime).toLocaleTimeString()}. The authoritative countdown timer has not expired.</p>
          </div>
        </div>
      </div>
      <div class="modal-actions">
        <button class="btn btn-outline" data-action="close-modal">Cancel</button>
        <button class="btn btn-primary" style="background:#f59e0b" data-action="continue-test" data-id="${c.id}">Continue Test Now ↗</button>
      </div>
    `);
    return;
  }

  const negText = c.negativeMarking > 0 ? `-${c.negativeMarking} Marks per incorrect answer` : 'No negative marking';

  openModal(`📝 ${c.title} — Examination Rules & Guidelines`, `
    <div style="background:#f8f9fc;border:1px solid #e2e8f0;border-radius:14px;padding:18px;margin-bottom:18px">
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-bottom:14px">
        <div style="background:#fff;padding:10px 14px;border-radius:10px;border:1px solid #edf2f7">
          <small style="color:var(--muted);font-size:10px;font-weight:700;display:block;text-transform:uppercase">DURATION</small>
          <strong style="font-size:14px;color:var(--ink)">⏱️ ${c.durationMinutes || 60} Minutes</strong>
        </div>
        <div style="background:#fff;padding:10px 14px;border-radius:10px;border:1px solid #edf2f7">
          <small style="color:var(--muted);font-size:10px;font-weight:700;display:block;text-transform:uppercase">TOTAL QUESTIONS</small>
          <strong style="font-size:14px;color:var(--ink)">📋 ${qCount} Questions</strong>
        </div>
        <div style="background:#fff;padding:10px 14px;border-radius:10px;border:1px solid #edf2f7">
          <small style="color:var(--muted);font-size:10px;font-weight:700;display:block;text-transform:uppercase">MAXIMUM MARKS</small>
          <strong style="font-size:14px;color:var(--ink)">🎯 ${totalMarks} Marks</strong>
        </div>
        <div style="background:#fff;padding:10px 14px;border-radius:10px;border:1px solid #edf2f7">
          <small style="color:var(--muted);font-size:10px;font-weight:700;display:block;text-transform:uppercase">MARKING SCHEME</small>
          <strong style="font-size:13px;color:var(--ink)">⚖️ ${negText}</strong>
        </div>
      </div>
      <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:10px 14px;color:#1e40af;font-size:12px">
        🛡️ <strong>Proctoring Notice:</strong> Browser full-screen mode will be requested. Switching away from the exam tab or exiting full-screen will be recorded in your attempt audit log.
      </div>
    </div>

    <div style="margin-bottom:16px">
      <label style="font-size:11px;font-weight:700;color:var(--muted);display:block;margin-bottom:8px">EXAMINATION INSTRUCTIONS:</label>
      <ul style="margin:0;padding-left:18px;font-size:12px;color:#475569;line-height:1.7">
        <li>The authoritative countdown timer begins <strong>only after you click "Start Exam Now"</strong>.</li>
        <li>Your answers are saved automatically to the database when you select an option.</li>
        <li>You can navigate between questions using the Question Palette or the Next/Previous buttons.</li>
        <li>Questions flagged with "Mark for Review" can be easily identified in the palette.</li>
        <li>The test will <strong>automatically submit</strong> when the countdown reaches 00:00:00.</li>
      </ul>
    </div>

    <div style="background:#f1f5f9;border-radius:10px;padding:12px 14px;margin-bottom:18px">
      <label style="display:flex;align-items:center;gap:10px;font-size:12px;font-weight:600;color:var(--ink);cursor:pointer">
        <input type="checkbox" id="acceptExamRulesCheckbox" onchange="const b = document.getElementById('startExamConfirmBtn'); if(b) b.disabled = !this.checked;">
        <span>I have read, understood, and agree to all examination rules and proctoring guidelines.</span>
      </label>
    </div>

    <div class="modal-actions">
      <button class="btn btn-outline" data-action="close-modal">Cancel</button>
      <button class="btn btn-primary" id="startExamConfirmBtn" disabled data-action="start-exam-now" data-id="${c.id}">Start Exam Now ↗</button>
    </div>
  `, true);
}

async function showStudentFullResults(studentId){
  const s = state.studentsList.find(x => 
    x.id === studentId || 
    x.rawId === studentId || 
    String(x.rawId) === String(studentId) || 
    ('STU-' + x.rawId) === String(studentId)
  );
  if(!s){
    toast('Student record not found.', 'error');
    return;
  }

  // Open modal with loading state
  openModal(`Academic Examination Results — ${escapeHTML(s.name)}`, `
    <div style="padding:48px 24px;text-align:center">
      <div style="font-size:36px;margin-bottom:12px;animation:spin 1s linear infinite">↻</div>
      <strong style="font-size:15px;color:var(--ink)">Retrieving Authoritative Student Scorecards...</strong>
      <p style="color:var(--muted);font-size:12px;margin:6px 0 0">Fetching verified exam submissions, answers, and proctoring audit records</p>
    </div>
  `, true);

  // Fetch student's exam attempts from backend
  let attempts = [];
  try {
    const res = await api.get(`/api/exam-attempts/student/${s.rawId}`);
    if (Array.isArray(res)) {
      attempts = res;
    } else {
      attempts = state.examAttempts.filter(a => a.studentId === s.rawId);
    }
  } catch(e) {
    attempts = state.examAttempts.filter(a => a.studentId === s.rawId);
  }

  // For all submitted attempts, fetch full question-level reviews
  const fullAttempts = await Promise.all(attempts.map(async (att) => {
    if (att.status === 'SUBMITTED' || att.status === 'EXPIRED') {
      try {
        const details = await api.get(`/api/exam-attempts/${att.attemptId}/results`);
        if (details && (details.attemptId != null || details.questionsReview != null)) {
          return details;
        }
      } catch(e){}
    }
    return att;
  }));

  // Fetch submissions for this student
  const subs = state.submissions.filter(sub => sub.studentId === s.rawId);

  renderStudentResultsModal(s, fullAttempts, subs);
}

function renderStudentResultsModal(s, attempts, subs){
  const completedAttempts = attempts.filter(a => a.status === 'SUBMITTED' || a.status === 'EXPIRED');
  const totalScore = Math.round((completedAttempts.reduce((acc, a) => acc + (a.score || 0), 0) + subs.reduce((acc, sub) => acc + (sub.score || 0), 0)) * 10) / 10;
  const totalMax = completedAttempts.reduce((acc, a) => acc + (a.maxScore || 0), 0);
  const totalCorrect = completedAttempts.reduce((acc, a) => acc + (a.correctCount || 0), 0);
  const totalIncorrect = completedAttempts.reduce((acc, a) => acc + (a.incorrectCount || 0), 0);
  const totalUnanswered = completedAttempts.reduce((acc, a) => acc + (a.unansweredCount || 0), 0);
  const totalViolations = attempts.reduce((acc, a) => acc + (a.violationsCount || 0), 0);
  const avgPct = completedAttempts.length > 0 && totalMax > 0 ? Math.round((completedAttempts.reduce((acc, a) => acc + (a.score || 0), 0) / totalMax) * 100) : 0;

  openModal(`Academic Examination Results — ${escapeHTML(s.name)}`, `
    <div style="max-height:75vh;overflow-y:auto;padding-right:6px">
      <!-- Candidate Profile Header -->
      <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding:16px 20px;background:linear-gradient(135deg, #1e1b4b, #312e81);border-radius:16px;color:#fff;margin-bottom:20px;flex-wrap:wrap">
        <div style="display:flex;align-items:center;gap:14px">
          <span class="avatar avatar-orange" style="width:52px;height:52px;font-size:20px;font-weight:700;border:2px solid rgba(255,255,255,0.4)">${s.avatar}</span>
          <div>
            <div style="display:flex;gap:8px;align-items:center">
              <h3 style="margin:0;font-size:18px;color:#fff;font-weight:700">${escapeHTML(s.name)}</h3>
              <span class="tag tag-green" style="font-size:10px">✓ ${escapeHTML(s.status || 'Active')}</span>
            </div>
            <div style="display:flex;gap:14px;font-size:12px;color:#c7d2fe;margin-top:4px;flex-wrap:wrap">
              <span>✉️ ${escapeHTML(s.email)}</span>
              <span>🎓 ${escapeHTML(s.dept)} · ${escapeHTML(s.year)}</span>
              <span>🆔 Candidate ID: <strong style="color:#fff">STU-${s.rawId}</strong></span>
            </div>
          </div>
        </div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-glass btn-small" onclick="window.print()" style="color:#fff;background:rgba(255,255,255,0.18);border:1px solid rgba(255,255,255,0.3)">Print Report 🖨️</button>
        </div>
      </div>

      <!-- KPI Summary Cards -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(130px, 1fr));gap:12px;margin-bottom:24px">
        <div class="results-stat-box" style="padding:14px 10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;text-align:center">
          <strong style="font-size:18px;color:#4338ca">${totalScore}</strong>
          <small style="color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:0.5px">Total Marks</small>
        </div>
        <div class="results-stat-box" style="padding:14px 10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;text-align:center">
          <strong style="font-size:18px;color:#10b981">${completedAttempts.length} <span style="font-size:13px;color:#64748b">/ ${attempts.length}</span></strong>
          <small style="color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:0.5px">Tests Completed</small>
        </div>
        <div class="results-stat-box" style="padding:14px 10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;text-align:center">
          <strong style="font-size:18px;color:#6366f1">${avgPct}%</strong>
          <small style="color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:0.5px">Overall Avg</small>
        </div>
        <div class="results-stat-box" style="padding:14px 10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;text-align:center">
          <strong style="font-size:18px;color:#059669">${totalCorrect} <span style="font-size:12px;color:#ef4444">/ ${totalIncorrect} ✗</span></strong>
          <small style="color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:0.5px">Correct / Incorrect</small>
        </div>
        <div class="results-stat-box" style="padding:14px 10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;text-align:center">
          <strong style="font-size:18px;color:${totalViolations === 0 ? '#10b981' : '#f59e0b'}">${totalViolations}</strong>
          <small style="color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:0.5px">Violations</small>
        </div>
      </div>

      <!-- Tests & Detailed Questions Review -->
      <div style="margin-bottom:20px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
          <h4 style="margin:0;font-size:15px;color:var(--ink);font-weight:700">Official Examination Scorecards (${attempts.length})</h4>
          <span class="tag tag-purple">${completedAttempts.length} Submitted</span>
        </div>

        ${attempts.length ? attempts.map((att, attIdx) => {
          const isCompleted = att.status === 'SUBMITTED' || att.status === 'EXPIRED';
          const pct = att.maxScore > 0 ? Math.round((att.score / att.maxScore) * 100) : 0;
          const mins = Math.floor((att.timeTakenSeconds || 0) / 60);
          const secs = (att.timeTakenSeconds || 0) % 60;
          const questions = Array.isArray(att.questionsReview) ? att.questionsReview : [];

          return `
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:18px;margin-bottom:16px;box-shadow:0 2px 8px rgba(0,0,0,0.04)">
              <!-- Test Card Header -->
              <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:12px">
                <div>
                  <div style="display:flex;gap:8px;align-items:center;margin-bottom:4px">
                    <span class="tag tag-purple">Attempt #${att.attemptId}</span>
                    <span class="tag ${att.status === 'SUBMITTED' ? 'tag-green' : att.status === 'IN_PROGRESS' ? 'tag-orange' : 'tag-gray'}">
                      ● ${att.status}
                    </span>
                    <small style="color:var(--muted)">📅 ${att.submittedTime ? new Date(att.submittedTime).toLocaleString() : (att.startTime ? new Date(att.startTime).toLocaleString() : 'Recent')}</small>
                  </div>
                  <h4 style="margin:0;font-size:16px;color:var(--ink)">${escapeHTML(att.competitionName || ('Test #' + att.competitionId))}</h4>
                </div>
                <div style="text-align:right">
                  <div style="font-size:22px;font-weight:800;color:#4338ca">
                    ${att.score} <span style="font-size:14px;color:var(--muted)">/ ${att.maxScore} pts</span>
                  </div>
                  <div style="font-size:12px;color:var(--muted)">
                    ${pct}% Accuracy · <strong>${pct >= 80 ? 'Grade: S' : pct >= 60 ? 'Grade: A' : pct >= 40 ? 'Grade: B' : 'Grade: Review'}</strong>
                  </div>
                </div>
              </div>

              <!-- Quick Stats Pills -->
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;background:#f8fafc;padding:10px 14px;border-radius:10px;margin-bottom:14px;font-size:12px">
                <span style="color:#059669;font-weight:600">✓ ${att.correctCount || 0} Correct (+${att.score} pts)</span>
                <span style="color:#cbd5e1">·</span>
                <span style="color:#dc2626;font-weight:600">✗ ${att.incorrectCount || 0} Incorrect</span>
                <span style="color:#cbd5e1">·</span>
                <span style="color:#64748b">○ ${att.unansweredCount || 0} Unanswered</span>
                <span style="color:#cbd5e1">·</span>
                <span style="color:var(--ink)">⏱️ Time: ${mins}m ${secs}s</span>
                <span style="color:#cbd5e1">·</span>
                <span style="color:${(att.violationsCount || 0) === 0 ? '#059669' : '#d97706'}">⚠️ ${att.violationsCount || 0} Violations</span>
              </div>

              <!-- Full Question Breakdown -->
              ${questions.length ? `
                <div style="border-top:1px solid #f1f5f9;padding-top:14px">
                  <div style="font-size:12px;font-weight:700;color:var(--ink);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:12px">
                    📋 Question-by-Question Solution Breakdown (${questions.length} Questions)
                  </div>
                  <div style="display:grid;gap:12px">
                    ${questions.map((q, qIdx) => {
                      const isCorrect = q.isCorrect;
                      const isUnanswered = q.isUnanswered;
                      const statusClass = isUnanswered ? 'review-status-unanswered' : (isCorrect ? 'review-status-correct' : 'review-status-incorrect');
                      const statusText = isUnanswered ? '— Unattempted (0 pts)' : (isCorrect ? `✓ Correct (+${q.pointsAwarded || q.points} pts)` : '✗ Incorrect (0 pts)');

                      return `
                        <div class="review-card-item" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:4px">
                          <div class="review-card-top" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                            <div>
                              <span class="tag tag-gray" style="margin-right:6px">Q${qIdx + 1}</span>
                              <span class="tag tag-purple">${escapeHTML(q.questionType || 'MCQ')}</span>
                              <span class="tag tag-gray">✦ ${q.points} Marks</span>
                            </div>
                            <span class="review-status-tag ${statusClass}" style="padding:3px 10px;border-radius:20px;font-size:11px;font-weight:700">${statusText}</span>
                          </div>
                          <h5 style="margin:0 0 6px;font-size:13px;line-height:1.5;color:var(--ink)">${escapeHTML(q.title || '')}</h5>
                          <p style="margin:0 0 10px;color:#475569;font-size:12px;line-height:1.5">${escapeHTML(q.description || '')}</p>

                          ${Array.isArray(q.options) && q.options.length ? `
                            <div style="display:grid;gap:6px">
                              ${q.options.map(opt => {
                                const isSelected = q.submittedAnswer === opt.optionLabel;
                                const isCorrectOpt = q.correctAnswer === opt.optionLabel;
                                let optBg = '#fff';
                                let optBorder = '#e2e8f0';
                                let badgeHtml = '';

                                if (isCorrectOpt) {
                                  optBg = '#f0fdf4';
                                  optBorder = '#86efac';
                                  badgeHtml = '<span class="tag tag-green" style="margin-left:auto;font-size:10px">Verified Correct ✓</span>';
                                }
                                if (isSelected && !isCorrectOpt) {
                                  optBg = '#fef2f2';
                                  optBorder = '#fca5a5';
                                  badgeHtml = '<span class="tag tag-pink" style="margin-left:auto;font-size:10px">Student Selected ✗</span>';
                                } else if (isSelected && isCorrectOpt) {
                                  badgeHtml = '<span class="tag tag-green" style="margin-left:auto;font-size:10px">Student Selected & Correct ✓</span>';
                                }

                                return `
                                  <div style="display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:8px;border:1px solid ${optBorder};background:${optBg};font-size:12px">
                                    <strong style="width:20px;height:20px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:${isSelected ? (isCorrectOpt ? '#10b981' : '#ef4444') : '#f1f5f9'};color:${isSelected ? '#fff' : 'inherit'}">${opt.optionLabel}</strong>
                                    <span>${escapeHTML(opt.optionText)}</span>
                                    ${badgeHtml}
                                  </div>
                                `;
                              }).join('')}
                            </div>
                          ` : `
                            <div style="background:#fff;padding:10px;border-radius:8px;border:1px solid #e2e8f0;font-size:12px">
                              <div style="margin-bottom:4px"><strong style="color:var(--muted)">Student Answer:</strong> <code style="background:#f1f5f9;padding:2px 6px;border-radius:4px">${escapeHTML(q.submittedAnswer || 'None provided')}</code></div>
                              <div><strong style="color:var(--muted)">Correct Solution:</strong> <code style="background:#ecfdf5;color:#047857;padding:2px 6px;border-radius:4px">${escapeHTML(q.correctAnswer || 'Optimal')}</code></div>
                            </div>
                          `}
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
              ` : `
                <div style="font-size:12px;color:var(--muted);font-style:italic">
                  ${att.status === 'IN_PROGRESS' ? '⏳ Examination currently in progress by student.' : 'No detailed question reviews available for this attempt.'}
                </div>
              `}
            </div>
          `;
        }).join('') : `
          <div class="empty-state" style="padding:28px;background:#f8fafc;border-radius:12px;border:1px dashed #cbd5e1;text-align:center">
            <div style="font-size:28px;margin-bottom:6px">📝</div>
            <strong style="color:var(--ink);font-size:14px">No Examinations Attempted Yet</strong>
            <p style="color:var(--muted);font-size:12px;margin:4px 0 0">This candidate has not started or submitted any tests yet.</p>
          </div>
        `}
      </div>

      <!-- Practice Submissions (if any) -->
      ${subs.length ? `
        <div style="margin-top:20px">
          <h4 style="margin:0 0 10px;font-size:14px;color:var(--ink)">Practice Problem Submissions (${subs.length})</h4>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>CHALLENGE</th>
                  <th>TYPE</th>
                  <th>SCORE</th>
                  <th>STATUS</th>
                  <th>DATE</th>
                </tr>
              </thead>
              <tbody>
                ${subs.map(sub => `
                  <tr>
                    <td><strong>${escapeHTML(sub.challenge || ('Challenge #' + sub.challengeId))}</strong></td>
                    <td><span class="tag tag-gray">${escapeHTML(sub.type)}</span></td>
                    <td><b>${escapeHTML(sub.score)}</b></td>
                    <td><span class="tag tag-green">${escapeHTML(sub.status)}</span></td>
                    <td>${escapeHTML(sub.date)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}
    </div>

    <div class="modal-actions" style="border-top:1px solid #e2e8f0;padding-top:14px;margin-top:16px">
      <button class="btn btn-outline" data-action="close-modal">Close</button>
    </div>
  `, true);
}

function viewTestInstructions(competitionId){
  const c = state.competitions.find(x => x.id === competitionId);
  if(!c) return;
  const compChallenges = state.challenges.filter(ch => ch.competitionId === c.id);
  const qCount = compChallenges.length;
  const totalMarks = compChallenges.length > 0 ? compChallenges.reduce((acc, ch) => acc + (ch.points || 0), 0) : (c.totalMarks || 0);

  openModal(`📋 ${c.title} — Information & Syllabus`, `
    <div style="display:grid;gap:12px;font-size:13px;line-height:1.6;color:var(--ink)">
      <div style="background:#f8f9fc;padding:14px;border-radius:12px;border:1px solid #e2e8f0">
        <strong style="display:block;font-size:14px;margin-bottom:6px">${escapeHTML(c.title)}</strong>
        <p style="margin:0;color:var(--muted);font-size:12px">${escapeHTML(c.desc)}</p>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <span class="tag tag-purple">⏱️ Duration: ${c.durationMinutes || 60} Minutes</span>
        <span class="tag tag-green">🎯 Total Marks: ${totalMarks}</span>
        <span class="tag tag-gray">📋 Questions: ${qCount}</span>
        <span class="tag tag-orange">⚖️ Negative Marking: ${c.negativeMarking > 0 ? ('-' + c.negativeMarking) : 'None'}</span>
      </div>
      <div>
        <strong style="display:block;margin-bottom:6px;font-size:12px;color:var(--muted)">SYLLABUS & RULES:</strong>
        <pre style="background:#f8fafc;padding:12px;border-radius:10px;border:1px solid #e2e8f0;font-family:inherit;font-size:12px;margin:0;white-space:pre-wrap;color:#334155">${escapeHTML(c.instructions || 'Standard campus assessment guidelines apply.')}</pre>
      </div>
    </div>
    <div class="modal-actions">
      <button class="btn btn-outline" data-action="close-modal">Close</button>
      <button class="btn btn-primary" data-action="prompt-start-test" data-id="${c.id}">Proceed to Start ↗</button>
    </div>
  `);
}

async function startExamSession(competitionId){
  const studentId = await getOrRegisterStudentId();

  // Call backend to start or resume attempt with authoritative deadline
  const res = await api.post('/api/exam-attempts/start', {
    studentId: studentId,
    competitionId: competitionId
  });

  if(!res.ok || !res.data){
    toast('Could not start examination session: ' + (res.data?.message || 'Server error'), 'error');
    return;
  }

  const attempt = res.data;
  const comp = state.competitions.find(c => c.id === competitionId) || {
    id: competitionId,
    title: attempt.competitionName || 'Examination',
    durationMinutes: attempt.durationMinutes || 60,
    negativeMarking: 0.0
  };

  // Find or fetch questions for this competition
  let questions = state.challenges.filter(ch => ch.competitionId === competitionId);
  if(questions.length === 0){
    const fetched = await api.get('/api/challenges');
    if(Array.isArray(fetched)){
      state.challenges = fetched.map(ch => ({
        id: ch.challengeId,
        competitionId: ch.competitionId,
        title: ch.challengeTitle,
        category: ch.questionType || 'MCQ',
        questionType: ch.questionType || 'MCQ',
        points: ch.points || 20,
        desc: ch.questionDescription || '',
        correctAnswer: ch.correctAnswer || '',
        starterCode: ch.starterCode || '',
        testCases: ch.testCases || '',
        options: Array.isArray(ch.options) ? ch.options : []
      }));
      questions = state.challenges.filter(ch => ch.competitionId === competitionId);
    }
  }

  if(questions.length === 0){
    toast('No questions configured for this examination yet. Please add questions first.', 'warning');
    return;
  }

  // Parse saved answers
  let savedAnswers = {};
  try {
    if(attempt.answersJson && attempt.answersJson !== '{}'){
      savedAnswers = JSON.parse(attempt.answersJson);
    }
  } catch(e){}

  // Request browser full-screen
  try {
    const elem = document.documentElement;
    if(elem.requestFullscreen){
      elem.requestFullscreen().catch(()=>{});
    }
  } catch(e){}

  // Set active exam state
  state.activeExam = {
    attemptId: attempt.attemptId,
    competitionId: competitionId,
    competition: comp,
    questions: questions,
    currentIndex: 0,
    answers: savedAnswers,
    visited: new Set([questions[0]?.id]),
    startTime: attempt.startTime,
    deadline: attempt.deadline,
    deadlineMs: new Date(attempt.deadline).getTime(),
    violationsCount: attempt.violationsCount || 0,
    saveStatus: 'saved',
    isSubmitting: false,
    warned10: false,
    warned5: false
  };

  // Activate full-screen exam mode in DOM
  document.body.classList.add('in-exam-mode');
  const shell = $('#examShell');
  if(shell){
    shell.classList.add('active');
  }

  // Start authoritative countdown timer
  if(state.examTimerInterval) clearInterval(state.examTimerInterval);
  state.examTimerInterval = setInterval(updateExamTimer, 1000);
  updateExamTimer();

  // Render exam interface
  renderExamInterface();

  // Bind security listeners
  initSecurityListeners();

  toast(`Examination session started! Good luck.`, 'success');
}

function updateExamTimer(){
  if(!state.activeExam) return;

  const now = Date.now();
  const remainingSec = Math.max(0, Math.floor((state.activeExam.deadlineMs - now) / 1000));

  const h = Math.floor(remainingSec / 3600);
  const m = Math.floor((remainingSec % 3600) / 60);
  const s = remainingSec % 60;
  const timeStr = (h > 0 ? (String(h).padStart(2,'0') + ':') : '') + 
                  String(m).padStart(2,'0') + ':' + 
                  String(s).padStart(2,'0');

  const timerEl = $('#examCountdownTimer');
  if(timerEl){
    timerEl.textContent = `⏱ ${timeStr}`;

    // Styling classes based on remaining time
    timerEl.classList.remove('timer-warning-10m', 'timer-warning-5m', 'timer-critical-1m');

    if(remainingSec <= 60){
      timerEl.classList.add('timer-critical-1m');
    } else if(remainingSec <= 300){
      timerEl.classList.add('timer-warning-5m');
      if(!state.activeExam.warned5){
        state.activeExam.warned5 = true;
        toast('⏱ Urgent: 5 minutes remaining! Review and finalize your answers.', 'error');
      }
    } else if(remainingSec <= 600){
      timerEl.classList.add('timer-warning-10m');
      if(!state.activeExam.warned10){
        state.activeExam.warned10 = true;
        toast('⏱ Notice: 10 minutes remaining in your examination.', 'error');
      }
    }
  }

  // Automatic submission when deadline reached
  if(remainingSec <= 0 && !state.activeExam.isSubmitting){
    clearInterval(state.examTimerInterval);
    toast('⏱ Examination time has expired! Auto-submitting your final saved answers...', 'error');
    submitExamSession(true);
  }
}

function renderExamInterface(){
  const shell = $('#examShell');
  if(!shell || !state.activeExam) return;

  const comp = state.activeExam.competition;
  const user = state.currentUser;

  shell.innerHTML = `
    <header class="exam-topbar">
      <div class="exam-brand-group">
        <div class="exam-brand-mark">✦</div>
        <div class="exam-title-meta">
          <h2>${escapeHTML(comp.title || 'Online Assessment')}</h2>
          <small>Candidate: ${escapeHTML(user.name)} · STU-${user.rawId || '101'}</small>
        </div>
      </div>

      <div class="exam-timer-wrapper">
        <div class="exam-timer-display" id="examCountdownTimer">⏱ 00:00</div>
      </div>

      <div class="exam-top-actions">
        <span class="exam-sync-pill" id="examSyncStatus">● Saved</span>
        <button class="btn-exam-exit" data-action="exit-exam-fullscreen" title="Exit full-screen mode">Exit Full Screen</button>
        <button class="btn-exam-submit" data-action="prompt-submit-exam">Submit Test ↗</button>
      </div>
    </header>

    <div class="exam-split-container">
      <main class="exam-content-area" id="examQuestionArea">
        <!-- Rendered by updateExamQuestionUI() -->
      </main>

      <aside class="exam-palette-sidebar" id="examPaletteSidebar">
        <!-- Rendered by updateExamPaletteUI() -->
      </aside>
    </div>
  `;

  updateExamQuestionUI();
  updateExamPaletteUI();
}

function updateExamQuestionUI(){
  const area = $('#examQuestionArea');
  if(!area || !state.activeExam) return;

  const ex = state.activeExam;
  const q = ex.questions[ex.currentIndex];
  if(!q) return;

  ex.visited.add(q.id);

  const total = ex.questions.length;
  const comp = ex.competition;
  const savedAnsData = ex.answers[q.id] || {};
  const currentAnswer = savedAnsData.answer !== undefined ? savedAnsData.answer : (q.starterCode || '// Write solution here\n');
  const isReview = !!savedAnsData.markedForReview;

  const isMcq = q.questionType !== 'CODING' && q.questionType !== 'SUBJECTIVE';
  const opts = q.options && q.options.length ? q.options : [
    { optionLabel: 'A', optionText: 'Option A' },
    { optionLabel: 'B', optionText: 'Option B' },
    { optionLabel: 'C', optionText: 'Option C' },
    { optionLabel: 'D', optionText: 'Option D' }
  ];

  const negText = comp.negativeMarking > 0 ? `-${comp.negativeMarking} Marks` : '0';

  area.innerHTML = `
    <div class="question-meta-strip">
      <div class="question-badge-pill">
        <span>Question ${ex.currentIndex + 1} of ${total}</span>
        <span class="tag ${isMcq ? 'tag-purple' : 'tag-orange'}">${q.questionType || 'MCQ'}</span>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <span class="question-points-pill">+${q.points || 20} Marks | Negative: ${negText}</span>
        ${isReview ? '<span class="tag tag-purple">🟣 Marked for Review</span>' : ''}
      </div>
    </div>

    <div class="question-body-box">
      <div class="question-text-content">
        <p style="margin:0 0 12px;font-size:15px;line-height:1.7;font-weight:500;color:#f1f5f9">${escapeHTML(q.desc || q.title)}</p>
        ${(q.inputFormat || q.outputFormat || q.constraints) ? `
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin:12px 0 14px;background:#0d1127;padding:12px 16px;border-radius:10px;border:1px solid rgba(255,255,255,0.08);font-size:12px">
            ${q.inputFormat ? `<div><strong style="color:#a5b4fc">Input Format:</strong> <span style="color:#cbd5e1">${escapeHTML(q.inputFormat)}</span></div>` : ''}
            ${q.outputFormat ? `<div><strong style="color:#a5b4fc">Output Format:</strong> <span style="color:#cbd5e1">${escapeHTML(q.outputFormat)}</span></div>` : ''}
            ${q.constraints ? `<div><strong style="color:#a5b4fc">Constraints:</strong> <code style="color:#f472b6;background:rgba(244,114,182,0.1);padding:2px 6px;border-radius:4px">${escapeHTML(q.constraints)}</code></div>` : ''}
          </div>
        ` : ''}
        ${q.testCases ? `
          <div style="margin-top:12px">
            <div style="font-size:11px;font-weight:700;color:#94a3b8;margin-bottom:6px;letter-spacing:0.5px">SAMPLE TEST CASES & OUTPUT:</div>
            <pre style="margin:0;font-size:12px;color:#93c5fd;background:#0a0d1f;padding:12px 16px;border-radius:10px;border:1px solid rgba(255,255,255,0.08);line-height:1.6">${escapeHTML(q.testCases)}</pre>
          </div>
        ` : ''}
      </div>
    </div>

    ${isMcq ? `
      <div class="exam-options-stack">
        ${opts.map(o => {
          const isSelected = currentAnswer === o.optionLabel;
          return `
            <div class="exam-option-row ${isSelected ? 'selected' : ''}" data-action="select-exam-opt" data-qid="${q.id}" data-opt="${o.optionLabel}">
              <div class="exam-opt-badge">${o.optionLabel}</div>
              <div class="exam-opt-text">${escapeHTML(o.optionText)}</div>
            </div>
          `;
        }).join('')}
      </div>
    ` : `
      <div class="exam-code-wrapper">
        <div class="exam-code-header">
          <div style="display:flex;align-items:center;gap:10px">
            <span style="color:#fff;font-weight:700;font-size:13px">💻 CODE SOLUTION WORKBENCH</span>
            <span class="tag tag-purple" style="font-size:10px">${escapeHTML(q.supportedLanguages ? q.supportedLanguages.split(',')[0].trim() : 'JavaScript')}</span>
          </div>
          <div style="display:flex;align-items:center;gap:12px">
            ${q.starterCode ? `<button type="button" class="btn btn-outline btn-small" data-action="reset-starter-code" data-qid="${q.id}" style="padding:4px 10px;font-size:11px;background:rgba(255,255,255,0.06);color:#c7d2fe;border-color:rgba(255,255,255,0.15);border-radius:8px" title="Reset editor to default starter code">↺ Reset Starter Code</button>` : ''}
            <span style="color:#34d399;font-size:11px;display:flex;align-items:center;gap:4px">● Auto-saving active</span>
          </div>
        </div>
        <textarea class="exam-code-editor" id="examCodeEditor" data-qid="${q.id}" spellcheck="false" placeholder="// Write and edit your algorithmic solution here...">${escapeHTML(currentAnswer)}</textarea>
      </div>
    `}

    <footer class="exam-actions-footer">
      <div class="exam-actions-left">
        <button class="btn-exam-action" ${ex.currentIndex === 0 ? 'disabled' : ''} data-action="exam-nav-prev">← Previous</button>
        <button class="btn-exam-action" ${ex.currentIndex === total - 1 ? 'disabled' : ''} data-action="exam-nav-next">Next →</button>
      </div>

      <div class="exam-actions-right">
        <button class="btn-exam-action" data-action="clear-exam-choice" data-qid="${q.id}">${isMcq ? 'Clear Choice' : 'Clear Code'}</button>
        <button class="btn-exam-action btn-exam-review ${isReview ? 'active' : ''}" data-action="toggle-exam-review" data-qid="${q.id}">
          ${isReview ? '✓ Marked for Review' : '🟣 Mark for Review'}
        </button>
        <button class="btn-exam-action btn-exam-save-next" data-action="exam-save-next" data-qid="${q.id}" style="${ex.currentIndex === total - 1 ? 'background:linear-gradient(135deg,#7c3aed,#6366f1);color:#fff;border-color:#818cf8;box-shadow:0 4px 14px rgba(99,102,241,0.4);font-weight:700' : ''}">
          ${ex.currentIndex === total - 1 ? 'Save & Review ↗' : 'Save & Next →'}
        </button>
      </div>
    </footer>
  `;

  // Code editor auto-save on change & Tab indentation support
  const codeEditor = $('#examCodeEditor');
  if(codeEditor){
    codeEditor.addEventListener('input', () => {
      const qId = Number(codeEditor.dataset.qid);
      const cur = ex.answers[qId] || {};
      cur.answer = codeEditor.value;
      ex.answers[qId] = cur;
      saveExamAnswer(qId);
      updateExamPaletteUI();
    });

    codeEditor.addEventListener('keydown', e => {
      if(e.key === 'Tab'){
        e.preventDefault();
        const start = codeEditor.selectionStart;
        const end = codeEditor.selectionEnd;
        codeEditor.value = codeEditor.value.substring(0, start) + "  " + codeEditor.value.substring(end);
        codeEditor.selectionStart = codeEditor.selectionEnd = start + 2;
        const qId = Number(codeEditor.dataset.qid);
        const cur = ex.answers[qId] || {};
        cur.answer = codeEditor.value;
        ex.answers[qId] = cur;
        saveExamAnswer(qId);
      }
    });
  }
}

function updateExamPaletteUI(){
  const sidebar = $('#examPaletteSidebar');
  if(!sidebar || !state.activeExam) return;

  const ex = state.activeExam;
  const questions = ex.questions;
  const total = questions.length;

  let answeredCount = 0;
  let reviewCount = 0;
  let unansweredVisitedCount = 0;
  let notVisitedCount = 0;

  questions.forEach(q => {
    const ansData = ex.answers[q.id];
    const hasAnswer = ansData && ansData.answer && ansData.answer.trim() !== '';
    const isReview = ansData && ansData.markedForReview;
    const isVisited = ex.visited.has(q.id);

    if(hasAnswer) answeredCount++;
    if(isReview) reviewCount++;
    if(isVisited && !hasAnswer) unansweredVisitedCount++;
    if(!isVisited) notVisitedCount++;
  });

  sidebar.innerHTML = `
    <div class="palette-header">
      <h3>Question Palette (${total})</h3>
      <p>Jump to any question or inspect your current status</p>
    </div>

    <div class="palette-legend-grid">
      <div class="legend-item"><div class="legend-dot-box dot-answered"></div><span>Answered (${answeredCount})</span></div>
      <div class="legend-item"><div class="legend-dot-box dot-unanswered"></div><span>Visited (${unansweredVisitedCount})</span></div>
      <div class="legend-item"><div class="legend-dot-box dot-review"></div><span>Review (${reviewCount})</span></div>
      <div class="legend-item"><div class="legend-dot-box dot-notvisited"></div><span>Not Visited (${notVisitedCount})</span></div>
      <div class="legend-item" style="grid-column:1/-1"><div class="legend-dot-box dot-both"></div><span>Answered & Review</span></div>
    </div>

    <div class="palette-btn-grid">
      ${questions.map((q, idx) => {
        const ansData = ex.answers[q.id];
        const hasAnswer = ansData && ansData.answer && ansData.answer.trim() !== '';
        const isReview = ansData && ansData.markedForReview;
        const isVisited = ex.visited.has(q.id);
        const isActive = ex.currentIndex === idx;

        let stateClass = '';
        if(hasAnswer && isReview) stateClass = 'state-answered-review';
        else if(hasAnswer) stateClass = 'state-answered';
        else if(isReview) stateClass = 'state-review';
        else if(isVisited) stateClass = 'state-unanswered';

        return `
          <button class="palette-btn ${stateClass} ${isActive ? 'active-q' : ''}" data-action="jump-exam-question" data-idx="${idx}" title="Question ${idx + 1}">
            ${idx + 1}
          </button>
        `;
      }).join('')}
    </div>

    <div class="palette-summary-card">
      <div class="summary-metric-line">
        <span>Answered Questions</span>
        <strong style="color:#34d399">${answeredCount} / ${total}</strong>
      </div>
      <div class="summary-metric-line">
        <span>Marked for Review</span>
        <strong style="color:#c4b5fd">${reviewCount}</strong>
      </div>
      <div class="summary-metric-line">
        <span>Unanswered</span>
        <strong style="color:#f87171">${total - answeredCount}</strong>
      </div>
      <div class="summary-metric-line">
        <span>Security Warnings</span>
        <strong style="color:${ex.violationsCount === 0 ? '#34d399' : '#fbbf24'}">${ex.violationsCount}</strong>
      </div>
    </div>
  `;
}

function selectExamOption(qId, optionLabel){
  if(!state.activeExam) return;
  const ex = state.activeExam;
  const cur = ex.answers[qId] || {};
  cur.answer = optionLabel;
  ex.answers[qId] = cur;

  saveExamAnswer(qId);
  updateExamQuestionUI();
  updateExamPaletteUI();
}

async function saveExamAnswer(qId){
  if(!state.activeExam) return;
  const ex = state.activeExam;
  const ansData = ex.answers[qId] || {};

  const syncEl = $('#examSyncStatus');
  if(syncEl){
    syncEl.className = 'exam-sync-pill saving';
    syncEl.textContent = '↻ Saving...';
  }

  const res = await api.post(`/api/exam-attempts/${ex.attemptId}/save-answer`, {
    challengeId: qId,
    answer: ansData.answer || '',
    markedForReview: Boolean(ansData.markedForReview)
  });

  if(syncEl){
    if(res.ok){
      syncEl.className = 'exam-sync-pill';
      syncEl.textContent = '● Saved ✓';
    } else {
      syncEl.className = 'exam-sync-pill failed';
      syncEl.textContent = '⚠ Save Failed';
    }
  }
}

function clearExamChoice(qId){
  if(!state.activeExam) return;
  const ex = state.activeExam;
  const cur = ex.answers[qId] || {};
  cur.answer = '';
  ex.answers[qId] = cur;

  const editor = document.getElementById('examCodeEditor');
  if(editor) editor.value = '';

  saveExamAnswer(qId);
  updateExamQuestionUI();
  updateExamPaletteUI();
  toast('Response cleared.');
}

async function flushCurrentExamEditor(){
  if(!state.activeExam) return;
  const ex = state.activeExam;
  const curQ = ex.questions[ex.currentIndex];
  if(!curQ) return;
  const editor = document.getElementById('examCodeEditor');
  if(editor){
    const cur = ex.answers[curQ.id] || {};
    cur.answer = editor.value;
    ex.answers[curQ.id] = cur;
    await saveExamAnswer(curQ.id);
  }
}

function toggleExamReview(qId){
  if(!state.activeExam) return;
  const ex = state.activeExam;
  const cur = ex.answers[qId] || {};
  cur.markedForReview = !cur.markedForReview;
  ex.answers[qId] = cur;

  saveExamAnswer(qId);
  updateExamQuestionUI();
  updateExamPaletteUI();
}

function promptSubmitExam(){
  if(!state.activeExam) return;
  const ex = state.activeExam;
  const total = ex.questions.length;

  let answered = 0;
  let review = 0;
  ex.questions.forEach(q => {
    const a = ex.answers[q.id];
    if(a && a.answer && a.answer.trim() !== '') answered++;
    if(a && a.markedForReview) review++;
  });
  const unanswered = total - answered;

  openModal('Submit Examination Confirmation', `
    <div style="font-size:13px;line-height:1.6;margin-bottom:16px">
      <p style="margin:0 0 14px;color:var(--ink);font-weight:600">Are you sure you want to finish and submit your test?</p>

      <div style="background:#f8f9fc;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:16px">
        <div class="summary-metric-line"><span>Total Questions</span><strong>${total}</strong></div>
        <div class="summary-metric-line"><span>Answered Questions</span><strong style="color:#059669">${answered}</strong></div>
        <div class="summary-metric-line"><span>Unanswered Questions</span><strong style="color:#dc2626">${unanswered}</strong></div>
        <div class="summary-metric-line"><span>Marked for Review</span><strong style="color:#7c3aed">${review}</strong></div>
      </div>

      ${unanswered > 0 ? `
        <div style="background:#fff1f2;border:1px solid #fecdd3;border-radius:10px;padding:12px;color:#9f1239;font-size:12px">
          ⚠️ <strong>Notice:</strong> You still have <b>${unanswered} unanswered question(s)</b>. Once submitted, answers cannot be modified.
        </div>
      ` : `
        <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:12px;color:#065f46;font-size:12px">
          ✓ All questions answered! You are ready to submit.
        </div>
      `}
    </div>

    <div class="modal-actions">
      <button class="btn btn-outline" data-action="close-modal">Cancel & Resume Test</button>
      <button class="btn btn-primary" data-action="confirm-submit-exam" style="background:#10b981">Yes, Submit Final Answers ↗</button>
    </div>
  `);
}

async function submitExamSession(isAuto = false){
  if(!state.activeExam || state.activeExam.isSubmitting) return;
  state.activeExam.isSubmitting = true;

  if(state.examTimerInterval) clearInterval(state.examTimerInterval);

  // Exit full screen
  try {
    if(document.fullscreenElement && document.exitFullscreen){
      document.exitFullscreen().catch(()=>{});
    }
  } catch(e){}

  // Hide security overlay if open
  $('#securityWarningOverlay')?.classList.remove('open');

  const attemptId = state.activeExam.attemptId;

  // Submit to backend
  const res = await api.post(`/api/exam-attempts/${attemptId}/submit`, {
    answers: state.activeExam.answers
  });

  // Remove full-screen exam mode classes
  document.body.classList.remove('in-exam-mode');
  const shell = $('#examShell');
  if(shell) shell.classList.remove('active');

  state.activeExam = null;
  state.activeOngoingAttempt = null;

  // Refresh data from server
  await fetchDatabaseData();

  if(res.ok && res.data){
    state.latestResult = res.data;
    state.page = 'results';
    render();
    toast(`🎉 Test submitted successfully! Your score: ${res.data.score} / ${res.data.maxScore}`, 'success');
  } else {
    toast('Test submitted and evaluated.', 'info');
    state.page = 'results';
    render();
  }
}

function promptExitFullscreen(){
  $('#securityWarningOverlay')?.classList.remove('open');
  openModal('Exit Full Screen Examination?', `
    <div style="font-size:13px;line-height:1.6;color:var(--ink)">
      <p style="margin:0 0 12px">Leaving full-screen exam mode will return you to your student dashboard. Your current answers have been safely autosaved to the database.</p>
      <div style="background:#fef3c7;border:1px solid #fde68a;border-radius:10px;padding:12px;color:#92400e;font-size:12px;margin-bottom:12px">
        ⚠️ <strong>Note:</strong> Exiting exam mode is recorded in the proctoring log. You can resume your test anytime before the time expires.
      </div>
      <p style="margin:0;color:var(--muted);font-size:12px">Do you want to save and exit to the dashboard now?</p>
    </div>
    <div class="modal-actions">
      <button class="btn btn-outline" data-action="close-modal">Resume Test</button>
      <button class="btn btn-danger" data-action="confirm-exit-fullscreen">Save & Exit Exam ↗</button>
    </div>
  `);
}

function recordSecurityViolation(violationType, details){
  if(!state.activeExam || state.activeExam.isSubmitting) return;

  state.activeExam.violationsCount++;

  // Log to backend
  api.post(`/api/exam-attempts/${state.activeExam.attemptId}/record-violation`, {
    violationType: violationType,
    details: details
  });

  // Display overlay
  const overlay = $('#securityWarningOverlay');
  const countEl = $('#securityViolationCount');
  const msgEl = $('#securityWarningMsg');

  if(overlay){
    if(countEl) countEl.textContent = `Violation: ${state.activeExam.violationsCount} warning(s) recorded in audit log`;
    if(msgEl) msgEl.textContent = details;
    overlay.classList.add('open');
  }

  updateExamPaletteUI();
}

let securityListenersBound = false;
function initSecurityListeners(){
  if(securityListenersBound) return;
  securityListenersBound = true;

  document.addEventListener('fullscreenchange', () => {
    if(state.activeExam && !state.activeExam.isSubmitting && !document.fullscreenElement){
      recordSecurityViolation('FULLSCREEN_EXIT', 'Browser full-screen mode was exited.');
    }
  });

  document.addEventListener('visibilitychange', () => {
    if(state.activeExam && !state.activeExam.isSubmitting && document.hidden){
      recordSecurityViolation('TAB_SWITCH', 'Switched away from the examination window or minimized browser.');
    }
  });

  window.addEventListener('blur', () => {
    if(state.activeExam && !state.activeExam.isSubmitting){
      recordSecurityViolation('WINDOW_BLUR', 'Examination window lost focus.');
    }
  });

  const reenterBtn = $('#reenterFullscreenBtn');
  if(reenterBtn){
    reenterBtn.addEventListener('click', () => {
      try {
        const elem = document.documentElement;
        if(elem.requestFullscreen){
          elem.requestFullscreen().catch(()=>{});
        }
      } catch(e){}
      $('#securityWarningOverlay')?.classList.remove('open');
    });
  }
}

// ==========================================
// EVENT ACTIONS
// ==========================================
async function action(action, id, el){
  const n = Number(id);

  if(action === 'go-student-dashboard'){
    switchRole('student');
    go('dashboard');
  }
  else if(action === 'go-admin-dashboard'){
    switchRole('admin');
    go('admin');
  }
  else if(action === 'switch-role'){
    const nextRole = state.activeRole === 'student' ? 'admin' : 'student';
    switchRole(nextRole);
    go(nextRole === 'admin' ? 'admin' : 'dashboard');
  }
  else if(action === 'set-auth-tab'){
    state.authTab = id;
    render();
  }
  else if(action === 'set-auth-role'){
    state.authRole = id;
    render();
  }
  else if(action === 'fill-demo'){
    if(id === 'student'){
      state.authRole = 'student';
      render();
      setTimeout(()=>{
        if($('#authName')) $('#authName').value = 'Arul Raj';
        if($('#authEmail')) $('#authEmail').value = 'arul.raj@campus.edu';
        if($('#authPassword')) $('#authPassword').value = 'student123';
        if($('#authConfirmPassword')) $('#authConfirmPassword').value = 'student123';
        toast('Demo student credentials filled.');
      }, 0);
    } else {
      state.authRole = 'admin';
      render();
      setTimeout(()=>{
        if($('#authName')) $('#authName').value = 'Dr. Elena Sharma';
        if($('#authEmail')) $('#authEmail').value = 'elena.sharma@campus.edu';
        if($('#authPassword')) $('#authPassword').value = 'admin123';
        if($('#authConfirmPassword')) $('#authConfirmPassword').value = 'admin123';
        if($('#adminKey')) $('#adminKey').value = 'ARENA2026';
        toast('Demo admin credentials filled.');
      }, 0);
    }
  }
  else if(action === 'join-competition'){
    if(state.activeRole === 'admin'){
      toast('Administrators manage competitions. Student accounts participate & attend.', 'info');
      return;
    }
    if(state.enrolled.includes(n)){
      toast('You are already registered for this competition.');
      return;
    }
    const c = state.competitions.find(x => x.id === n);
    if(!c) return;

    const studentId = await getOrRegisterStudentId();

    const res = await api.post('/api/competition-registrations', {
      competitionId: n,
      studentId: studentId,
      participationStatus: 'REGISTERED'
    });

    if(res.ok){
      if(!state.enrolled.includes(n)) state.enrolled.push(n);
      c.participants = (c.participants || 0) + 1;
      state.history.unshift(['🏁', `Joined ${c.title}`, `Competition enrollment · ${new Date().toLocaleDateString('en-US', {month:'short',day:'2-digit'})}`]);
      saveState();
      toast(`You're in! Registered for ${c.title} and saved to MySQL.`);
      await fetchDatabaseData();
    } else {
      toast('Could not save registration to MySQL.', 'error');
    }
  }
  else if(action === 'solve-challenge'){
    const c = state.challenges.find(x => x.id === n);
    if(!c) return;
    if(state.solved.includes(n)){
      toast('Challenge already completed.');
      return;
    }
    if(state.activeRole === 'student' && c.competitionId && !state.enrolled.includes(c.competitionId)){
      const parentComp = state.competitions.find(comp => comp.id === c.competitionId);
      const compName = parentComp ? parentComp.title : `Competition #${c.competitionId}`;
      openModal(`🔒 Registration Required`, `
        <div style="font-size:13px;line-height:1.6;color:var(--ink)">
          <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:14px;margin-bottom:14px;color:#92400e">
            ⚠️ <strong>Registration Required:</strong>
            <p style="margin:4px 0 0">You must join <b>${escapeHTML(compName)}</b> first before you can solve its challenges.</p>
          </div>
          <p>Click below to join the competition and unlock all associated challenges immediately.</p>
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" data-action="close-modal">Cancel</button>
          <button class="btn btn-primary btn-attend" data-action="join-and-solve-challenge" data-competition-id="${c.competitionId}" data-id="${c.id}">
            Join & Solve Now 🚀
          </button>
        </div>
      `);
      return;
    }
    const isMcq = c.questionType === 'MCQ' || (c.options && c.options.length > 0);
    if(isMcq){
      const opts = c.options && c.options.length > 0 ? c.options : [
        {optionLabel: 'A', optionText: 'Option A'},
        {optionLabel: 'B', optionText: 'Option B'},
        {optionLabel: 'C', optionText: 'Option C'},
        {optionLabel: 'D', optionText: 'Option D'}
      ];
      openModal(`📝 ${c.title}`, `
        <div style="background:#f8f7ff;border:1px solid #eeecf7;border-radius:12px;padding:14px;margin-bottom:14px">
          <div class="card-tags" style="margin-bottom:8px">
            <span class="tag tag-purple">📝 Multiple Choice Question</span>
            <span class="tag tag-green">✦ ${c.points} points</span>
            <span class="tag tag-gray">⏱️ ${c.time || '15 min'}</span>
          </div>
          <p style="color:var(--ink);font-size:13px;line-height:1.7;margin:0;font-weight:600">${escapeHTML(c.desc)}</p>
        </div>

        <label style="font-size:10px;font-weight:700;color:var(--muted);display:block;margin-bottom:8px">CHOOSE THE CORRECT ANSWER:</label>
        <div class="mcq-quiz-list" id="mcqQuizList">
          ${opts.map(o => `
            <div class="mcq-quiz-item" data-action="select-quiz-opt" data-opt="${o.optionLabel}">
              <span class="opt-letter">${o.optionLabel}</span>
              <span class="opt-text">${escapeHTML(o.optionText)}</span>
            </div>
          `).join('')}
        </div>
        <input type="hidden" id="selectedQuizOpt" value="">

        <div class="modal-actions">
          <button class="btn btn-outline" data-action="close-modal">Cancel</button>
          <button class="btn btn-primary" data-action="submit-mcq-answer" data-id="${n}">Submit Answer ↗</button>
        </div>
      `);
    } else {
      openModal(`💻 ${c.title}`, `
        <div style="background:#f8f7ff;border:1px solid #eeecf7;border-radius:12px;padding:14px;margin-bottom:14px">
          <div class="card-tags" style="margin-bottom:8px">
            <span class="tag tag-orange">💻 Coding Challenge</span>
            <span class="tag tag-purple">✦ ${c.points} points</span>
            <span class="tag tag-gray">⏱️ ${c.time || '45 min'}</span>
          </div>
          <p style="color:var(--ink);font-size:13px;line-height:1.7;margin:0;font-weight:600">${escapeHTML(c.desc)}</p>
        </div>

        ${c.testCases ? `
          <div style="background:#fcfcff;border:1px dashed #dcd4ff;border-radius:10px;padding:10px 14px;margin-bottom:14px">
            <small style="display:block;font-size:9px;font-weight:800;color:var(--purple);margin-bottom:4px;text-transform:uppercase">Sample Test Cases / Format:</small>
            <pre style="margin:0;font-family:monospace;font-size:11px;color:#2c284e;white-space:pre-wrap">${escapeHTML(c.testCases)}</pre>
          </div>
        ` : ''}

        <div class="field">
          <label for="answerText">YOUR SOLUTION CODE (Language: ${c.category || 'Algorithms'})</label>
          <div class="code-editor-box">
            <div class="code-editor-top">
              <span>💻 CODE SOLUTION</span>
              <span>Monospace Editor</span>
            </div>
            <textarea id="answerText" class="code-textarea" style="min-height:150px" placeholder="// Write your code implementation here...">${escapeHTML(c.starterCode || '// Write your code solution here\n')}</textarea>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" data-action="close-modal">Cancel</button>
          <button class="btn btn-primary" data-action="submit-challenge" data-id="${n}">Submit Solution ↗</button>
        </div>
      `, true);
    }
  }
  else if(action === 'select-quiz-opt'){
    const optVal = id;
    document.querySelectorAll('.mcq-quiz-item').forEach(el => el.classList.remove('selected'));
    const targetEl = document.querySelector(`.mcq-quiz-item[data-opt="${optVal}"]`);
    if(targetEl) targetEl.classList.add('selected');
    if($('#selectedQuizOpt')) $('#selectedQuizOpt').value = optVal;
  }
  else if(action === 'submit-mcq-answer'){
    const c = state.challenges.find(x => x.id === n);
    const chosen = $('#selectedQuizOpt')?.value;
    if(!chosen){
      toast('Please select an option before submitting.', 'error');
      return;
    }
    const studentId = await getOrRegisterStudentId();

    const res = await api.post('/api/submissions', {
      challengeId: n,
      studentId: studentId,
      submittedAnswer: chosen,
      score: 0,
      evaluationStatus: 'PENDING'
    });

    if(res.ok){
      if(!state.solved.includes(n)) state.solved.push(n);
      closeModal();
      const earned = res.data?.score || 0;
      if(earned > 0){
        toast(`🎉 Correct option (${chosen})! +${earned} points awarded!`);
        state.currentUser.points = (state.currentUser.points || 0) + earned;
      } else {
        toast(`Answer (${chosen}) submitted and evaluated.`);
      }
      state.history.unshift(['📝', `Answered MCQ: ${c.title}`, `Selected option ${chosen} · ${new Date().toLocaleDateString('en-US', {month:'short',day:'2-digit'})}`]);
      saveState();
      await fetchDatabaseData();
    } else {
      toast('Error submitting MCQ answer to MySQL.', 'error');
    }
  }
  else if(action === 'submit-challenge'){
    const c = state.challenges.find(x => x.id === n);
    const answer = $('#answerText')?.value.trim();
    if(!answer){
      toast('Please enter your solution code before submitting.', 'error');
      return;
    }

    const studentId = await getOrRegisterStudentId();

    const res = await api.post('/api/submissions', {
      challengeId: n,
      studentId: studentId,
      submittedAnswer: answer,
      score: c.points || 100,
      evaluationStatus: 'UNDER_REVIEW'
    });

    if(res.ok){
      if(!state.solved.includes(n)) state.solved.push(n);
      state.currentUser.points = (state.currentUser.points || 0) + (c.points || 100);
      state.history.unshift(['⚡', `Submitted code: ${c.title}`, `Coding solution · ${new Date().toLocaleDateString('en-US', {month:'short',day:'2-digit'})}`]);
      saveState();
      closeModal();
      toast(`Code solution submitted to MySQL! Routed to evaluation queue.`);
      await fetchDatabaseData();
    } else {
      toast('Error submitting solution to MySQL.', 'error');
    }
  }
  else if(action === 'grade-submission'){
    const s = state.submissions.find(x => x.id === id);
    if(!s) return;
    openModal(`Grade Submission: ${s.id}`, `
      <div class="field">
        <label>CHALLENGE</label>
        <div><b>${escapeHTML(s.challenge)}</b> (${escapeHTML(s.type)})</div>
      </div>
      <div class="field">
        <label>STUDENT</label>
        <div><b>${escapeHTML(s.student || 'Student')}</b></div>
      </div>
      <div class="field">
        <label>STUDENT'S SUBMITTED ANSWER</label>
        <div style="background:#f7f6fc;padding:12px;border-radius:10px;font-family:monospace;font-size:11px;color:#2c284e;line-height:1.6;white-space:pre-wrap">
          ${escapeHTML(s.answer || 'Standard implementation submitted.')}
        </div>
      </div>
      <div class="form-grid">
        <div class="field">
          <label for="gradeScore">SCORE (OUT OF 100)</label>
          <input id="gradeScore" type="number" min="0" max="100" value="${s.score === '—' ? '95' : s.score.split('/')[0].trim()}">
        </div>
        <div class="field">
          <label for="gradeStatus">STATUS</label>
          <select id="gradeStatus">
            <option selected>Evaluated</option>
            <option>Needs revision</option>
          </select>
        </div>
      </div>
      <div class="field">
        <label for="gradeNotes">EVALUATOR FEEDBACK</label>
        <textarea id="gradeNotes" placeholder="Well implemented! Good time complexity.">Excellent edge-case handling and algorithmic efficiency.</textarea>
      </div>
      <div class="modal-actions">
        <button class="btn btn-outline" data-action="close-modal">Cancel</button>
        <button class="btn btn-primary" data-action="save-grade" data-id="${s.id}">Save Evaluation ✓</button>
      </div>
    `);
  }
  else if(action === 'save-grade'){
    const s = state.submissions.find(x => x.id === id);
    if(s){
      const scoreVal = parseInt($('#gradeScore')?.value.trim()) || 95;
      const statusSelect = $('#gradeStatus')?.value || 'Evaluated';
      const statusVal = statusSelect === 'Evaluated' ? 'EVALUATED' : 'UNDER_REVIEW';
      const notes = $('#gradeNotes')?.value.trim() || 'Evaluated by faculty.';
      const rawId = s.rawId || parseInt(String(id).replace('SUB-', '')) || 1;

      const res = await api.put(`/api/submissions/${rawId}`, {
        submissionId: rawId,
        challengeId: s.challengeId,
        studentId: s.studentId,
        submittedAnswer: s.answer,
        score: scoreVal,
        evaluationStatus: statusVal,
        evaluatorNotes: notes
      });

      if(res.ok){
        closeModal();
        toast(`Submission ${s.id} graded and updated in MySQL (${scoreVal}/100, ${statusSelect})!`);
        await fetchDatabaseData();
      } else {
        toast('Error saving evaluation to MySQL.', 'error');
      }
    }
  }
  else if(action === 'competition-details'){
    const c = state.competitions.find(x => x.id === n);
    if(c){
      const compChallenges = state.challenges.filter(ch => ch.competitionId === c.id);
      const mcqCount = compChallenges.filter(ch => ch.questionType === 'MCQ').length;
      const codingCount = compChallenges.filter(ch => ch.questionType === 'CODING').length;
      const totalPoints = compChallenges.reduce((acc, ch) => acc + (ch.points || 0), 0) || c.points;
      const isAdmin = state.activeRole === 'admin';

      openModal(c.title, `
        <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px">
          <div class="event-icon ${c.tone}" style="width:48px;height:48px;font-size:24px">${c.icon}</div>
          <div>
            <h3 style="margin:0 0 4px;font-size:18px;font-family:'Space Grotesk',sans-serif">${escapeHTML(c.title)}</h3>
            <div style="display:flex;gap:6px;align-items:center;margin-top:4px;flex-wrap:wrap">
              <span class="tag tag-purple">⏱️ Allotted Time: ${c.durationText || '60 min'}</span>
              <span class="tag ${c.tag}">${c.status}</span>
              <span class="tag tag-gray">${escapeHTML(c.category)}</span>
            </div>
          </div>
        </div>
        <p style="line-height:1.7;color:var(--muted);font-size:12px;margin:0 0 16px">${escapeHTML(c.desc)}</p>

        <div class="stats-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:16px">
          <div style="background:#f8f7ff;padding:10px;border-radius:11px;text-align:center">
            <span style="font-size:9px;color:var(--muted);font-weight:700">ALLOTTED TIME</span>
            <strong style="display:block;font-size:15px;color:var(--purple);margin-top:2px">⏱️ ${c.durationMinutes || 60}m</strong>
          </div>
          <div style="background:#f8f7ff;padding:10px;border-radius:11px;text-align:center">
            <span style="font-size:9px;color:var(--muted);font-weight:700">QUESTIONS</span>
            <strong style="display:block;font-size:15px;color:var(--ink);margin-top:2px">${compChallenges.length}</strong>
          </div>
          <div style="background:#f8f7ff;padding:10px;border-radius:11px;text-align:center">
            <span style="font-size:9px;color:var(--muted);font-weight:700">TOTAL POINTS</span>
            <strong style="display:block;font-size:15px;color:var(--green);margin-top:2px">${totalPoints} pts</strong>
          </div>
          <div style="background:#f8f7ff;padding:10px;border-radius:11px;text-align:center">
            <span style="font-size:9px;color:var(--muted);font-weight:700">PARTICIPANTS</span>
            <strong style="display:block;font-size:15px;color:var(--orange);margin-top:2px">${c.participants}</strong>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <strong style="font-size:12px;color:var(--ink)">Competition Questions (${compChallenges.length}):</strong>
          ${isAdmin ? `
            <button class="btn btn-soft btn-small" data-action="add-question-to-competition" data-id="${c.id}">
              ＋ Add Question to Contest
            </button>
          ` : ''}
        </div>

        ${compChallenges.length ? `
          <div style="display:grid;gap:8px;max-height:220px;overflow-y:auto;margin-bottom:16px;padding-right:4px">
            ${compChallenges.map(ch => {
              const isSolved = state.solved.includes(ch.id);
              const isCoding = ch.questionType === 'CODING';
              return `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border:1px solid #ebe7f7;border-radius:11px;background:#fff">
                  <div style="display:flex;align-items:center;gap:9px;min-width:0;flex:1">
                    <span class="tag ${isCoding ? 'tag-orange' : 'tag-purple'}">${isCoding ? '💻 Coding' : '📝 MCQ'}</span>
                    <div style="min-width:0;flex:1">
                      <strong style="display:block;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHTML(ch.title)}</strong>
                      <small style="color:var(--muted)">${ch.points} pts · ${ch.time || '15 min'}</small>
                    </div>
                  </div>
                  <button class="btn ${isSolved ? 'btn-success' : 'btn-primary'} btn-small" data-action="solve-challenge" data-id="${ch.id}">
                    ${isSolved ? '✓ Solved' : 'Solve →'}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        ` : `
          <div style="background:#fbfaff;border:1px dashed #ded7fa;border-radius:12px;padding:16px;text-align:center;color:var(--muted);font-size:11px;margin-bottom:16px">
            No questions added to this competition yet.
            ${isAdmin ? `<br><button class="btn btn-primary btn-small" data-action="add-question-to-competition" data-id="${c.id}" style="margin-top:8px">＋ Add First Question (MCQ / Coding)</button>` : ''}
          </div>
        `}

        <div class="modal-actions">
          <button class="btn btn-outline" data-action="close-modal">Close</button>
          ${state.enrolled.includes(c.id) ? `
            <button class="btn btn-primary btn-attend" data-action="prompt-start-test" data-id="${c.id}">
              Attend / Start Test 🚀
            </button>
          ` : `
            <button class="btn btn-primary" data-action="join-competition" data-id="${c.id}">
              Join competition ↗
            </button>
          `}
        </div>
      `, true);
    }
  }
  else if(action === 'add-question-to-competition'){
    if(state.activeRole !== 'admin'){
      toast('Access denied. Only administrators have rights to add questions to competitions.', 'error');
      return;
    }
    openStandaloneChallengeModal(n);
  }
  else if(action === 'create-competition'){
    if(state.activeRole !== 'admin'){
      toast('Access denied. Only administrators have rights to create competitions.', 'error');
      return;
    }
    initCompetitionBuilder();
    renderCompetitionBuilderModal();
  }
  else if(action === 'create-challenge'){
    if(state.activeRole !== 'admin'){
      toast('Access denied. Only administrators have rights to create challenges.', 'error');
      return;
    }
    openStandaloneChallengeModal();
  }
  else if(action === 'standalone-set-qtype'){
    const qType = id || 'MCQ';
    if($('#standaloneQType')) $('#standaloneQType').value = qType;
    if(qType === 'MCQ'){
      $('#standaloneCardMCQ')?.classList.add('selected');
      $('#standaloneCardCODING')?.classList.remove('selected');
      if($('#standaloneMcqSection')) $('#standaloneMcqSection').style.display = 'block';
      if($('#standaloneCodingSection')) $('#standaloneCodingSection').style.display = 'none';
      if($('#standalonePoints')) $('#standalonePoints').value = '20';
    } else {
      $('#standaloneCardCODING')?.classList.add('selected');
      $('#standaloneCardMCQ')?.classList.remove('selected');
      if($('#standaloneMcqSection')) $('#standaloneMcqSection').style.display = 'none';
      if($('#standaloneCodingSection')) $('#standaloneCodingSection').style.display = 'block';
      if($('#standalonePoints')) $('#standalonePoints').value = '100';
    }
  }
  else if(action === 'builder-nav-step'){
    syncBuilderInputs();
    window.competitionBuilder.step = Number(id) || 1;
    renderCompetitionBuilderModal();
  }
  else if(action === 'builder-set-time'){
    const mins = Number(id) || 60;
    window.competitionBuilder.durationMinutes = mins;
    if($('#builderCustomTime')) $('#builderCustomTime').value = mins;
    if($('#builderTimePill')) $('#builderTimePill').innerHTML = `⏱️ ${mins} Minutes (${formatDuration(mins)})`;
    document.querySelectorAll('.duration-chip').forEach(c => {
      c.classList.toggle('selected', Number(c.dataset.mins) === mins);
    });
  }
  else if(action === 'builder-set-qtype'){
    window.competitionBuilder.activeQType = id || 'MCQ';
    renderCompetitionBuilderModal();
  }
  else if(action === 'builder-radio-change'){
    const radios = document.querySelectorAll('input[name="builderCorrectOpt"], input[name="standaloneCorrectOpt"]');
    radios.forEach(r => {
      const row = r.closest('.mcq-option-row');
      if(row) row.classList.toggle('is-correct', r.checked);
    });
  }
  else if(action === 'builder-save-step-1'){
    syncBuilderInputs();
    if(!window.competitionBuilder.title){
      toast('Please enter a competition title.', 'error');
      $('#builderTitle')?.focus();
      return;
    }
    window.competitionBuilder.step = 2;
    renderCompetitionBuilderModal();
  }
  else if(action === 'builder-add-mcq'){
    const title = $('#qMcqTitle')?.value.trim();
    const desc = $('#qMcqDesc')?.value.trim();
    const points = parseInt($('#qMcqPoints')?.value) || 20;
    const optA = $('#qOptA')?.value.trim() || 'Option A';
    const optB = $('#qOptB')?.value.trim() || 'Option B';
    const optC = $('#qOptC')?.value.trim() || 'Option C';
    const optD = $('#qOptD')?.value.trim() || 'Option D';
    const correct = document.querySelector('input[name="builderCorrectOpt"]:checked')?.value || 'A';

    if(!title || !desc){
      toast('Please enter question title and prompt.', 'error');
      return;
    }

    window.competitionBuilder.questions.push({
      title,
      desc,
      type: 'MCQ',
      points,
      correctAnswer: correct,
      options: [
        { optionLabel: 'A', optionText: optA },
        { optionLabel: 'B', optionText: optB },
        { optionLabel: 'C', optionText: optC },
        { optionLabel: 'D', optionText: optD }
      ]
    });

    toast(`MCQ Question "Q${window.competitionBuilder.questions.length}" added to competition!`);
    renderCompetitionBuilderModal();
  }
  else if(action === 'builder-add-coding'){
    const title = $('#qCodingTitle')?.value.trim();
    const desc = $('#qCodingDesc')?.value.trim();
    const points = parseInt($('#qCodingPoints')?.value) || 100;
    const lang = $('#qCodingLang')?.value || 'Java';
    const starter = $('#qCodingStarter')?.value.trim() || '';
    const testCases = $('#qCodingTestCases')?.value.trim() || '';
    const solution = $('#qCodingSolution')?.value.trim() || '';

    if(!title || !desc){
      toast('Please enter coding challenge title and problem statement.', 'error');
      return;
    }

    window.competitionBuilder.questions.push({
      title,
      desc,
      type: 'CODING',
      points,
      language: lang,
      starterCode: starter,
      testCases,
      correctAnswer: solution || 'Optimal solution approach'
    });

    toast(`Coding Challenge "Q${window.competitionBuilder.questions.length}" added to competition!`);
    renderCompetitionBuilderModal();
  }
  else if(action === 'builder-remove-q'){
    const idx = Number(id);
    if(idx >= 0 && idx < window.competitionBuilder.questions.length){
      window.competitionBuilder.questions.splice(idx, 1);
      toast('Question removed.');
      renderCompetitionBuilderModal();
    }
  }
  else if(action === 'publish-competition-builder'){
    if(state.activeRole !== 'admin'){
      toast('Access denied. Only administrators have rights to create competitions.', 'error');
      return;
    }
    syncBuilderInputs();
    const b = window.competitionBuilder;
    if(!b.title){
      toast('Please provide a competition title.', 'error');
      b.step = 1;
      renderCompetitionBuilderModal();
      return;
    }

    const payload = {
      competitionName: b.title,
      competitionType: b.category || 'Coding',
      description: b.desc || 'Collegiate competitive arena contest.',
      startTime: `${b.startDate || new Date().toISOString().split('T')[0]}T09:00:00`,
      endTime: `${b.endDate || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]}T18:00:00`,
      durationMinutes: b.durationMinutes || 60,
      maxParticipants: b.maxParticipants || 100,
      competitionStatus: 'ACTIVE',
      questions: b.questions.map(q => ({
        challengeTitle: q.title,
        questionDescription: q.desc,
        points: q.points,
        questionType: q.type,
        correctAnswer: q.correctAnswer || (q.type === 'MCQ' ? 'A' : 'Optimal Solution'),
        starterCode: q.starterCode || '',
        testCases: q.testCases || '',
        options: q.type === 'MCQ' ? q.options : []
      }))
    };

    const res = await api.post('/api/competitions', payload);
    if(res.ok){
      closeModal();
      toast(`🏆 Competition "${b.title}" created with ${b.durationMinutes}m allotted time & ${b.questions.length} questions! Saved in MySQL.`);
      await fetchDatabaseData();
      go('competitions');
    } else {
      toast('Error saving competition to MySQL.', 'error');
    }
  }
  else if(action === 'submission-details'){
    const s = state.submissions.find(x => x.id === id);
    if(s){
      openModal('Submission details', `
        <div class="field"><label>SUBMISSION ID</label><div><b>${s.id}</b></div></div>
        <div class="field"><label>CHALLENGE</label><div><b>${escapeHTML(s.challenge)}</b></div></div>
        <div class="field"><label>STATUS</label>${statusTag(s.status)}</div>
        <div class="field"><label>SCORE</label><b>${s.score}</b></div>
        <div class="field"><label>STUDENT ANSWER</label><p style="color:var(--muted);font-size:11px;white-space:pre-wrap">${escapeHTML(s.answer || 'Standard implementation submitted.')}</p></div>
        <div class="modal-actions"><button class="btn btn-primary" data-action="close-modal">Done</button></div>
      `);
    }
  }
  else if(action === 'add-student'){
    openModal('Add Student Account', `
      <form id="studentForm">
        <div class="field"><label>FULL NAME</label><input id="studentName" required placeholder="Student name"></div>
        <div class="field"><label>EMAIL ADDRESS</label><input id="studentEmail" type="email" required placeholder="student@campus.edu"></div>
        <div class="field"><label>DEPARTMENT</label><select id="studentDepartment"><option>Computer Science</option><option>Information Technology</option><option>AI & Data Science</option><option>Electronics</option></select></div>
        <div class="field"><label>YEAR OF STUDY</label><select id="studentYear"><option>1st year</option><option selected>2nd year</option><option>3rd year</option><option>4th year</option></select></div>
        <div class="modal-actions"><button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button><button class="btn btn-primary">Add student ✓</button></div>
      </form>
    `);
  }
  else if(action === 'save-profile'){
    $('#profileForm')?.requestSubmit();
  }
  else if(action === 'export-report' || action === 'export-leaderboard'){
    const leadersList = getLeaders();
    const rows = action === 'export-leaderboard'
      ? [['Rank','Name','Department','Points'], ...leadersList.map(l=>[l[0],l[1],l[2],l[3]])]
      : [['Metric','Value'],['Students',state.studentsList.length],['Competitions',state.competitions.length],['Challenges',state.challenges.length],['Submissions',state.submissions.length]];
    const csv = rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
    const a = document.createElement('a');
    a.href = url;
    a.download = action === 'export-leaderboard' ? 'campus-leaderboard.csv' : 'campus-report.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast('CSV export downloaded.');
  }
  else if(action === 'help'){
    openModal('Arena Help & Guide', `
      <p style="line-height:1.8;color:var(--muted)">Welcome to <b>Campus Challenge Arena</b>! Use the top navigation or sidebar to explore competitions, solve coding challenges, track submissions, and review real-time rankings.</p>
      <div style="background:#f7f6fc;padding:12px;border-radius:12px;margin:12px 0;font-size:11px;line-height:1.7">
        <b>💡 Quick Tips:</b><br>
        • Toggle between <b>Student</b> and <b>Admin</b> mode with the top role button anytime.<br>
        • Register new students or admins directly on the <b>Login / Register</b> page.<br>
        • All changes persist immediately into your MySQL database.
      </div>
      <div class="modal-actions"><button class="btn btn-primary" data-action="close-modal">Got it</button></div>
    `);
  }
  else if(action === 'logout'){
    openModal('Sign out of Arena?', `
      <p style="color:var(--muted)">You can return to the Landing page or sign in with another account anytime.</p>
      <div class="modal-actions">
        <button class="btn btn-outline" data-action="close-modal">Cancel</button>
        <button class="btn btn-primary" data-action="confirm-logout">Sign Out ⇥</button>
      </div>
    `);
  }
  else if(action === 'confirm-logout'){
    closeModal();
    go('landing');
    toast('Signed out successfully.');
  }
  else if(action === 'change-avatar'){
    const user = getActiveUser();
    const initials = prompt('Enter 2-letter initials for your avatar:', user.avatar);
    if(initials){
      user.avatar = initials.slice(0,2).toUpperCase();
      saveState();
      render();
      toast('Avatar updated!');
    }
  }
  else if(action === 'student-details'){
    await showStudentFullResults(id);
  }
  else if(action === 'close-modal'){
    closeModal();
  }
  else if(action === 'join-and-start-competition'){
    closeModal();
    if(!state.enrolled.includes(n)){
      const studentId = await getOrRegisterStudentId();
      const res = await api.post('/api/competition-registrations', {
        competitionId: n,
        studentId: studentId,
        participationStatus: 'REGISTERED'
      });
      if(res.ok){
        if(!state.enrolled.includes(n)) state.enrolled.push(n);
        const c = state.competitions.find(x => x.id === n);
        if(c) c.participants = (c.participants || 0) + 1;
        state.history.unshift(['🏁', `Joined ${c ? c.title : 'Competition'}`, `Competition enrollment · ${new Date().toLocaleDateString('en-US', {month:'short',day:'2-digit'})}`]);
        saveState();
        toast(`Joined successfully! Preparing examination session...`);
        await fetchDatabaseData();
      }
    }
    promptStartTest(n);
  }
  else if(action === 'join-and-solve-challenge'){
    closeModal();
    const compId = el?.dataset?.competitionId ? parseInt(el.dataset.competitionId) : null;
    const challengeId = n;
    if(compId && !state.enrolled.includes(compId)){
      const studentId = await getOrRegisterStudentId();
      const res = await api.post('/api/competition-registrations', {
        competitionId: compId,
        studentId: studentId,
        participationStatus: 'REGISTERED'
      });
      if(res.ok){
        if(!state.enrolled.includes(compId)) state.enrolled.push(compId);
        const c = state.competitions.find(x => x.id === compId);
        if(c) c.participants = (c.participants || 0) + 1;
        saveState();
        toast(`Joined successfully! Opening challenge...`);
        await fetchDatabaseData();
      }
    }
    const ch = state.challenges.find(x => x.id === challengeId);
    if(ch){
      const isMcq = ch.questionType === 'MCQ' || (ch.options && ch.options.length > 0);
      if(isMcq){
        const opts = ch.options && ch.options.length > 0 ? ch.options : [
          {optionLabel: 'A', optionText: 'Option A'},
          {optionLabel: 'B', optionText: 'Option B'},
          {optionLabel: 'C', optionText: 'Option C'},
          {optionLabel: 'D', optionText: 'Option D'}
        ];
        openModal(`📝 ${ch.title}`, `
          <div style="background:#f8f7ff;border:1px solid #eeecf7;border-radius:12px;padding:14px;margin-bottom:14px">
            <div class="card-tags" style="margin-bottom:8px">
              <span class="tag tag-purple">📝 Multiple Choice Question</span>
              <span class="tag tag-green">✦ ${ch.points} points</span>
              <span class="tag tag-gray">⏱️ ${ch.time || '15 min'}</span>
            </div>
            <p style="color:var(--ink);font-size:13px;line-height:1.7;margin:0;font-weight:600">${escapeHTML(ch.desc)}</p>
          </div>
          <form id="solveMcqForm" data-id="${ch.id}">
            <div style="display:grid;gap:8px;margin-bottom:16px">
              ${opts.map(o => `
                <label style="display:flex;align-items:center;gap:10px;padding:10px 14px;border:1px solid #ebe7f7;border-radius:10px;background:#fff;cursor:pointer">
                  <input type="radio" name="mcqAnswer" value="${escapeHTML(o.optionLabel)}" required style="accent-color:var(--primary)">
                  <strong style="color:var(--primary);width:16px">${escapeHTML(o.optionLabel)}.</strong>
                  <span style="font-size:13px;color:var(--ink)">${escapeHTML(o.optionText)}</span>
                </label>
              `).join('')}
            </div>
            <div class="modal-actions">
              <button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>
              <button type="submit" class="btn btn-primary">Submit Answer ✓</button>
            </div>
          </form>
        `);
      } else {
        openCodingWorkspace(ch.id);
      }
    }
  }
  // --- Exam & Assessment Actions ---
  else if(action === 'prompt-start-test'){
    promptStartTest(n);
  }
  else if(action === 'continue-test'){
    closeModal();
    startExamSession(n);
  }
  else if(action === 'start-exam-now'){
    closeModal();
    startExamSession(n);
  }
  else if(action === 'view-test-instructions'){
    viewTestInstructions(n);
  }
  else if(action === 'set-test-filter'){
    state.testTabFilter = id || 'all';
    render();
  }
  else if(action === 'view-results'){
    const attemptId = el?.dataset?.attemptId || el?.dataset?.id || id;
    if(attemptId){
      const res = await api.get(`/api/exam-attempts/${attemptId}/results`);
      const resultData = (res && (res.attemptId != null || res.score != null)) ? res : (res && res.data ? res.data : null);
      if(resultData){
        state.latestResult = resultData;
        state.page = 'results';
        render();
      } else {
        const localAttempt = state.examAttempts.find(a => String(a.attemptId) === String(attemptId));
        if(localAttempt){
          state.latestResult = localAttempt;
          state.page = 'results';
          render();
        } else {
          toast('Could not load examination scorecard.', 'error');
        }
      }
    } else {
      state.page = 'results';
      render();
    }
  }
  else if(action === 'close-scorecard'){
    state.latestResult = null;
    render();
  }
  else if(action === 'print-scorecard'){
    window.print();
  }
  else if(action === 'select-exam-opt'){
    const qid = Number(el?.dataset?.qid || id);
    const opt = el?.dataset?.opt || '';
    if(qid && opt) selectExamOption(qid, opt);
  }
  else if(action === 'clear-exam-choice'){
    const qid = Number(el?.dataset?.qid || id);
    if(qid) clearExamChoice(qid);
  }
  else if(action === 'toggle-exam-review'){
    const qid = Number(el?.dataset?.qid || id);
    if(qid) toggleExamReview(qid);
  }
  else if(action === 'exam-nav-prev'){
    await flushCurrentExamEditor();
    if(state.activeExam && state.activeExam.currentIndex > 0){
      state.activeExam.currentIndex--;
      updateExamQuestionUI();
      updateExamPaletteUI();
    }
  }
  else if(action === 'exam-nav-next'){
    await flushCurrentExamEditor();
    if(state.activeExam && state.activeExam.currentIndex < state.activeExam.questions.length - 1){
      state.activeExam.currentIndex++;
      updateExamQuestionUI();
      updateExamPaletteUI();
    }
  }
  else if(action === 'exam-save-next'){
    if(state.activeExam){
      await flushCurrentExamEditor();
      const q = state.activeExam.questions[state.activeExam.currentIndex];
      if(q){
        await saveExamAnswer(q.id);
      }
      if(state.activeExam.currentIndex < state.activeExam.questions.length - 1){
        state.activeExam.currentIndex++;
        updateExamQuestionUI();
        updateExamPaletteUI();
      } else {
        promptSubmitExam();
      }
    }
  }
  else if(action === 'jump-exam-question'){
    await flushCurrentExamEditor();
    const idx = Number(el?.dataset?.idx !== undefined ? el.dataset.idx : id);
    if(state.activeExam && idx >= 0 && idx < state.activeExam.questions.length){
      state.activeExam.currentIndex = idx;
      updateExamQuestionUI();
      updateExamPaletteUI();
    }
  }
  else if(action === 'reset-starter-code'){
    if(state.activeExam){
      const curQ = state.activeExam.questions[state.activeExam.currentIndex];
      if(curQ){
        const editor = document.getElementById('examCodeEditor');
        const defaultCode = curQ.starterCode || '// Write solution here\n';
        if(editor) editor.value = defaultCode;
        const cur = state.activeExam.answers[curQ.id] || {};
        cur.answer = defaultCode;
        state.activeExam.answers[curQ.id] = cur;
        await saveExamAnswer(curQ.id);
        updateExamPaletteUI();
        toast('Starter code restored.');
      }
    }
  }
  else if(action === 'prompt-submit-exam'){
    await flushCurrentExamEditor();
    promptSubmitExam();
  }
  else if(action === 'confirm-submit-exam'){
    closeModal();
    await flushCurrentExamEditor();
    await submitExamSession(false);
  }
  else if(action === 'exit-exam-fullscreen'){
    promptExitFullscreen();
  }
  else if(action === 'confirm-exit-fullscreen'){
    closeModal();
    await flushCurrentExamEditor();
    try {
      if(document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(()=>{});
      }
    } catch(e){}
    $('#securityWarningOverlay')?.classList.remove('open');
    document.body.classList.remove('in-exam-mode');
    const shell = $('#examShell');
    if(shell) shell.classList.remove('active');
    if(state.examTimerInterval){
      clearInterval(state.examTimerInterval);
      state.examTimerInterval = null;
    }
    toast('Exited full-screen exam mode. Your progress has been saved.');
    go('dashboard');
  }
  else if(action === 'add-test-question'){
    if(state.activeRole !== 'admin'){
      toast('Access denied. Only administrators have rights to add questions.', 'error');
      return;
    }
    openStandaloneChallengeModal(n);
  }
  else if(action === 'filter-admin-competitions'){
    const status = el?.dataset.status || 'all';
    state.adminCompStatus = status;
    go('admin-competitions');
  }
  else if(action === 'filter-admin-challenges'){
    const pub = el?.dataset.pub || 'all';
    state.adminChallengePub = pub;
    go('admin-challenges');
  }
  else if(action === 'open-create-competition'){
    if(state.activeRole !== 'admin'){
      toast('Access denied. Only administrators can create competitions.', 'error');
      return;
    }
    openCreateOrEditCompetitionModal(null);
  }
  else if(action === 'edit-competition'){
    if(state.activeRole !== 'admin'){
      toast('Access denied. Only administrators can edit competitions.', 'error');
      return;
    }
    const comp = state.competitions.find(x => x.id === n);
    if(comp) openCreateOrEditCompetitionModal(comp);
  }
  else if(action === 'view-competition-details'){
    viewCompetitionDetails(n);
  }
  else if(action === 'delete-competition'){
    if(state.activeRole !== 'admin'){
      toast('Access denied. Only administrators can delete competitions.', 'error');
      return;
    }
    confirmDeleteCompetition(n);
  }
  else if(action === 'execute-delete-competition'){
    if(state.activeRole !== 'admin'){
      toast('Access denied. Only administrators can delete competitions.', 'error');
      return;
    }
    const res = await api.delete(`/api/competitions/${n}`);
    if(res.ok){
      closeModal();
      toast(`Competition #${n} deleted successfully from MySQL!`);
      await fetchDatabaseData();
    } else if(res.status === 409 || (res.data && res.data.message)){
      const msg = res.data?.message || 'Cannot delete competition because active student registrations or exam attempts exist.';
      openModal('Deletion Protected — Archive Recommended', `
        <div style="font-size:13px;line-height:1.6;color:var(--ink)">
          <div style="background:#fff1f2;border:1px solid #fecdd3;border-radius:12px;padding:14px;margin-bottom:14px;color:#9f1239">
            ⚠️ <strong>Relational Database Integrity:</strong>
            <p style="margin:4px 0 0">${escapeHTML(msg)}</p>
          </div>
          <p>Archiving this competition will set its status to <b>Cancelled / Completed</b> and visibility to <b>Archived</b>, preventing new student enrollments while preserving historical grading records and report analytics.</p>
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" data-action="close-modal">Cancel</button>
          <button class="btn btn-primary" data-action="archive-competition" data-id="${n}">Archive Competition Instead 📦</button>
        </div>
      `);
    } else {
      toast('Failed to delete competition from database.', 'error');
    }
  }
  else if(action === 'archive-competition'){
    if(state.activeRole !== 'admin'){
      toast('Access denied. Only administrators can archive competitions.', 'error');
      return;
    }
    const res = await api.post(`/api/competitions/${n}/archive`, {});
    if(res.ok){
      closeModal();
      toast(`Competition #${n} archived safely in MySQL! Historical student records preserved.`);
      await fetchDatabaseData();
    } else {
      toast('Error archiving competition in MySQL.', 'error');
    }
  }
  else if(action === 'submit-competition-form'){
    if(state.activeRole !== 'admin'){
      toast('Access denied. Only administrators can save competitions.', 'error');
      return;
    }
    const editId = id ? parseInt(id) : null;
    const title = $('#compFormName')?.value.trim();
    const type = $('#compFormType')?.value || 'Coding';
    const dept = $('#compFormDept')?.value.trim() || 'Department of Computer Science';
    const shortDesc = $('#compFormShortDesc')?.value.trim() || '';
    const detailedDesc = $('#compFormDetailedDesc')?.value.trim() || '';
    const banner = $('#compFormBanner')?.value.trim() || '';
    const startTimeVal = $('#compFormStartTime')?.value;
    const endTimeVal = $('#compFormEndTime')?.value;
    const regStartVal = $('#compFormRegStart')?.value;
    const regEndVal = $('#compFormRegEnd')?.value;
    const duration = parseInt($('#compFormDuration')?.value) || 60;
    const maxPart = parseInt($('#compFormMaxParticipants')?.value) || 100;
    const teamLimit = parseInt($('#compFormTeamLimit')?.value) || 1;
    const totalMarks = parseInt($('#compFormTotalMarks')?.value) || 100;
    const negMarking = parseFloat($('#compFormNegMarking')?.value) || 0.0;
    const compStatus = $('#compFormStatus')?.value || 'ACTIVE';
    const pubStatus = $('#compFormPublication')?.value || 'PUBLISHED';
    const eligibility = $('#compFormEligibility')?.value.trim() || '';
    const rules = $('#compFormRules')?.value.trim() || '';

    // Validation
    if(!title){
      toast('Competition title is required.', 'error');
      return;
    }
    if(!startTimeVal || !endTimeVal){
      toast('Start date and end date are required.', 'error');
      return;
    }
    const startD = new Date(startTimeVal);
    const endD = new Date(endTimeVal);
    if(endD <= startD){
      toast('End date and time must occur after start date and time.', 'error');
      return;
    }
    if(regStartVal && regEndVal){
      const rsD = new Date(regStartVal);
      const reD = new Date(regEndVal);
      if(reD <= rsD){
        toast('Registration close date must occur after registration open date.', 'error');
        return;
      }
    }
    if(duration < 5){
      toast('Duration must be at least 5 minutes.', 'error');
      return;
    }
    if(maxPart < 1){
      toast('Maximum participants must be at least 1.', 'error');
      return;
    }
    if(teamLimit < 1){
      toast('Team size limit must be at least 1.', 'error');
      return;
    }

    const payload = {
      competitionName: title,
      competitionType: type,
      organizerDepartment: dept,
      shortDescription: shortDesc,
      detailedDescription: detailedDesc,
      description: shortDesc || detailedDesc || title,
      bannerUrl: banner,
      startTime: new Date(startTimeVal).toISOString(),
      endTime: new Date(endTimeVal).toISOString(),
      registrationStartTime: regStartVal ? new Date(regStartVal).toISOString() : null,
      registrationEndTime: regEndVal ? new Date(regEndVal).toISOString() : null,
      durationMinutes: duration,
      maxParticipants: maxPart,
      teamSizeLimit: teamLimit,
      totalMarks: totalMarks,
      negativeMarking: negMarking,
      competitionStatus: compStatus,
      publicationStatus: pubStatus,
      eligibilityCriteria: eligibility,
      rulesAndGuidelines: rules,
      instructions: rules
    };

    let res;
    if(editId){
      payload.competitionId = editId;
      res = await api.put(`/api/competitions/${editId}`, payload);
    } else {
      res = await api.post('/api/competitions', payload);
    }

    if(res.ok){
      closeModal();
      toast(editId ? `Competition #${editId} updated successfully in MySQL!` : `Competition "${title}" created successfully in MySQL!`);
      await fetchDatabaseData();
    } else {
      toast(res.data?.message || 'Error saving competition to database.', 'error');
    }
  }
  else if(action === 'open-create-challenge'){
    if(state.activeRole !== 'admin'){
      toast('Access denied. Only administrators can create challenges.', 'error');
      return;
    }
    const preCompId = el?.dataset?.competitionId ? parseInt(el.dataset.competitionId) : (n || null);
    openCreateOrEditChallengeModal(null, preCompId);
  }
  else if(action === 'edit-challenge'){
    if(state.activeRole !== 'admin'){
      toast('Access denied. Only administrators can edit challenges.', 'error');
      return;
    }
    const ch = state.challenges.find(x => x.id === n);
    if(ch) openCreateOrEditChallengeModal(ch);
  }
  else if(action === 'view-challenge-details'){
    viewChallengeDetails(n);
  }
  else if(action === 'delete-challenge'){
    if(state.activeRole !== 'admin'){
      toast('Access denied. Only administrators can delete challenges.', 'error');
      return;
    }
    confirmDeleteChallenge(n);
  }
  else if(action === 'execute-delete-challenge'){
    if(state.activeRole !== 'admin'){
      toast('Access denied. Only administrators can delete challenges.', 'error');
      return;
    }
    const res = await api.delete(`/api/challenges/${n}`);
    if(res.ok){
      closeModal();
      toast(`Challenge #${n} deleted successfully from MySQL!`);
      await fetchDatabaseData();
    } else if(res.status === 409 || (res.data && res.data.message)){
      const msg = res.data?.message || 'Cannot delete challenge because student submissions exist.';
      openModal('Deletion Protected — Archive to Draft Recommended', `
        <div style="font-size:13px;line-height:1.6;color:var(--ink)">
          <div style="background:#fff1f2;border:1px solid #fecdd3;border-radius:12px;padding:14px;margin-bottom:14px;color:#9f1239">
            ⚠️ <strong>Historical Grading Protected:</strong>
            <p style="margin:4px 0 0">${escapeHTML(msg)}</p>
          </div>
          <p>Archiving this challenge will set its publication status to <b>Draft</b>, hiding it from upcoming exams while retaining past submissions and candidate scores intact.</p>
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" data-action="close-modal">Cancel</button>
          <button class="btn btn-primary" data-action="archive-challenge" data-id="${n}">Set to Draft & Archive 📦</button>
        </div>
      `);
    } else {
      toast('Failed to delete challenge from database.', 'error');
    }
  }
  else if(action === 'archive-challenge'){
    if(state.activeRole !== 'admin'){
      toast('Access denied. Only administrators can archive challenges.', 'error');
      return;
    }
    const res = await api.post(`/api/challenges/${n}/archive`, {});
    if(res.ok){
      closeModal();
      toast(`Challenge #${n} archived safely and moved to Draft!`);
      await fetchDatabaseData();
    } else {
      toast('Error archiving challenge.', 'error');
    }
  }
  else if(action === 'submit-challenge-form'){
    if(state.activeRole !== 'admin'){
      toast('Access denied. Only administrators can save challenges.', 'error');
      return;
    }
    const editId = id ? parseInt(id) : null;
    const pubStatus = el?.dataset?.pub || 'PUBLISHED';
    const compId = parseInt($('#chalFormComp')?.value) || (state.competitions[0]?.id || 1);
    const title = $('#chalFormTitle')?.value.trim();
    const type = $('#chalFormType')?.value || 'MCQ';
    const diff = $('#chalFormDifficulty')?.value || 'Medium';
    const cat = $('#chalFormCategory')?.value || 'Algorithms';
    const points = parseInt($('#chalFormPoints')?.value) || (type === 'CODING' ? 100 : 20);
    const negMarking = parseFloat($('#chalFormNegMarking')?.value) || 0.0;
    const shortDesc = $('#chalFormShortDesc')?.value.trim() || '';
    const problemDesc = ($('#chalFormProblemDesc') || $('#chalFormProblem'))?.value.trim() || '';

    // Validation
    if(!title){
      toast('Challenge title is required.', 'error');
      return;
    }
    if(!problemDesc){
      toast('Problem statement is required.', 'error');
      return;
    }
    if(!compId){
      toast('Please select a valid associated competition.', 'error');
      return;
    }
    if(points < 1){
      toast('Points/marks must be greater than 0.', 'error');
      return;
    }

    let payload = {
      competitionId: compId,
      challengeTitle: title,
      shortDescription: shortDesc,
      questionDescription: problemDesc,
      questionType: type,
      difficulty: diff,
      category: cat,
      points: points,
      negativeMarking: negMarking,
      publicationStatus: pubStatus
    };

    if(type === 'MCQ'){
      const correctOpt = (document.querySelector('input[name="chalCorrectOptRadio"]:checked') || document.querySelector('input[name="chalCorrectOpt"]:checked'))?.value || 'A';
      const optA = ($('#chalOptTextA') || $('#optTextA'))?.value.trim() || 'Option A';
      const optB = ($('#chalOptTextB') || $('#optTextB'))?.value.trim() || 'Option B';
      const optC = ($('#chalOptTextC') || $('#optTextC'))?.value.trim() || 'Option C';
      const optD = ($('#chalOptTextD') || $('#optTextD'))?.value.trim() || 'Option D';
      const explanation = $('#chalMcqExplanation')?.value.trim() || '';

      payload.correctAnswer = correctOpt;
      payload.explanation = explanation;
      payload.options = [
        { optionLabel: 'A', optionText: optA },
        { optionLabel: 'B', optionText: optB },
        { optionLabel: 'C', optionText: optC },
        { optionLabel: 'D', optionText: optD }
      ];
    } else {
      const timeLimit = parseFloat($('#chalFormTimeLimit')?.value) || 2.0;
      const memLimit = parseInt($('#chalFormMemoryLimit')?.value) || 256;
      const langs = $('#chalFormLanguages')?.value.trim() || 'JavaScript, Python, Java, C++';
      const inFmt = $('#chalFormInputFormat')?.value.trim() || '';
      const outFmt = $('#chalFormOutputFormat')?.value.trim() || '';
      const constr = $('#chalFormConstraints')?.value.trim() || '';
      const sIn = $('#chalFormSampleInput')?.value.trim() || '';
      const sOut = $('#chalFormSampleOutput')?.value.trim() || '';
      const starter = $('#chalFormStarterCode')?.value || '';
      const testCases = $('#chalFormTestCases')?.value || '';

      if(timeLimit <= 0){
        toast('Time limit must be greater than 0 seconds.', 'error');
        return;
      }
      if(memLimit <= 0){
        toast('Memory limit must be greater than 0 MB.', 'error');
        return;
      }

      payload.correctAnswer = 'Optimal Solution';
      payload.timeLimitSeconds = timeLimit;
      payload.memoryLimitMb = memLimit;
      payload.supportedLanguages = langs;
      payload.inputFormat = inFmt;
      payload.outputFormat = outFmt;
      payload.constraints = constr;
      payload.sampleInput = sIn;
      payload.sampleOutput = sOut;
      payload.starterCode = starter;
      payload.testCases = testCases;
    }

    let res;
    if(editId){
      payload.challengeId = editId;
      res = await api.put(`/api/challenges/${editId}`, payload);
    } else {
      res = await api.post('/api/challenges', payload);
    }

    if(res.ok){
      closeModal();
      const pubLabel = pubStatus === 'DRAFT' ? 'saved as Draft' : 'published';
      toast(editId ? `Challenge #${editId} updated and ${pubLabel} in MySQL!` : `Challenge "${title}" created and ${pubLabel} in MySQL!`);
      await fetchDatabaseData();
    } else {
      toast(res.data?.message || 'Error saving challenge to database.', 'error');
    }
  }
}

// ==========================================
// SEARCH & FILTERS
// ==========================================
function applyFilters(){
  if(state.page === 'competitions'){
    const q = ($('#competitionSearch')?.value || '').toLowerCase();
    const cat = $('#competitionCategory')?.value || 'all';
    const status = $('#competitionStatus')?.value || 'all';
    const list = state.competitions.filter(c =>
      (c.title + ' ' + c.desc + ' ' + c.category).toLowerCase().includes(q) &&
      (cat === 'all' || c.category === cat) &&
      (status === 'all' || c.status === status)
    );
    $('#competitionCards').innerHTML = list.length
      ? list.map(competitionCard).join('')
      : `<div class="empty-state"><div>🔎</div><strong>No competitions found</strong>Try changing your search or filters.</div>`;
  }
  if(state.page === 'challenges'){
    const q = ($('#challengeSearch')?.value || '').toLowerCase();
    const cat = $('#challengeCategory')?.value || 'all';
    const level = $('#challengeLevel')?.value || 'all';
    const list = state.challenges.filter(c =>
      (c.title + ' ' + c.desc + ' ' + c.category).toLowerCase().includes(q) &&
      (cat === 'all' || c.category === cat) &&
      (level === 'all' || c.level === level)
    );
    $('#challengeCards').innerHTML = list.length
      ? list.map(challengeCard).join('')
      : `<div class="empty-state"><div>🧩</div><strong>No challenges found</strong>Try another filter.</div>`;
  }
  if(state.page === 'submissions'){
    const q = ($('#submissionSearch')?.value || '').toLowerCase();
    const list = state.submissions.filter(s =>
      (s.challenge + ' ' + s.id + ' ' + s.type + ' ' + s.status).toLowerCase().includes(q)
    );
    $('#submissionRows').innerHTML = list.length
      ? list.map(submissionRow).join('')
      : `<tr><td colspan="7"><div class="empty-state">No submissions match your search.</div></td></tr>`;
  }
  if(state.page === 'students'){
    const q = ($('#studentSearch')?.value || '').toLowerCase();
    const status = $('#studentStatus')?.value || 'all';
    $$('#studentRows tr').forEach(tr => {
      tr.hidden = !tr.textContent.toLowerCase().includes(q) || (status !== 'all' && !tr.textContent.includes(status));
    });
  }
}

// ==========================================
// GLOBAL EVENT LISTENERS
// ==========================================
document.addEventListener('click', async e => {
  const pageBtn = e.target.closest('[data-page]');
  if(pageBtn){
    e.preventDefault();
    const targetPage = pageBtn.dataset.page;
    const tab = pageBtn.dataset.authTab;
    const role = pageBtn.dataset.authRole;
    go(targetPage, {tab, role});
    return;
  }
  const act = e.target.closest('[data-action]');
  if(act){
    e.preventDefault();
    await action(act.dataset.action, act.dataset.id || act.dataset.attemptId || act.dataset.qid || act.dataset.step || act.dataset.mins || act.dataset.type || act.dataset.opt || act.dataset.idx || act.dataset.tab || act.dataset.role || act.dataset.target, act);
  }
});

document.addEventListener('input', e => {
  if(['competitionSearch','challengeSearch','submissionSearch','studentSearch'].includes(e.target.id)) applyFilters();
  if(e.target.id === 'adminCompSearchInput'){
    state.adminCompSearch = e.target.value;
    filterAdminCompetitionsTable();
  }
  if(e.target.id === 'adminChallengeSearchInput'){
    state.adminChallengeSearch = e.target.value;
    filterAdminChallengesTable();
  }
});

document.addEventListener('change', e => {
  if(e.target.id === 'acceptExamRulesCheckbox'){
    const btn = $('#startExamConfirmBtn');
    if(btn) btn.disabled = !e.target.checked;
  }
  if(['competitionCategory','competitionStatus','challengeCategory','challengeLevel','studentStatus'].includes(e.target.id)) applyFilters();
  if(['adminCompStatusSelect','adminCompTypeSelect','adminCompSortSelect'].includes(e.target.id)){
    if(e.target.id === 'adminCompStatusSelect') state.adminCompStatus = e.target.value;
    if(e.target.id === 'adminCompTypeSelect') state.adminCompType = e.target.value;
    if(e.target.id === 'adminCompSortSelect') state.adminCompSort = e.target.value;
    filterAdminCompetitionsTable();
  }
  if(['adminChallengeCompSelect','adminChallengeDiffSelect','adminChallengeCatSelect','adminChallengePubSelect','adminChallengeSortSelect'].includes(e.target.id)){
    if(e.target.id === 'adminChallengeCompSelect') state.adminChallengeComp = e.target.value;
    if(e.target.id === 'adminChallengeDiffSelect') state.adminChallengeDiff = e.target.value;
    if(e.target.id === 'adminChallengeCatSelect') state.adminChallengeCat = e.target.value;
    if(e.target.id === 'adminChallengePubSelect') state.adminChallengePub = e.target.value;
    if(e.target.id === 'adminChallengeSortSelect') state.adminChallengeSort = e.target.value;
    filterAdminChallengesTable();
  }
});

document.addEventListener('submit', async e => {
  // Authentication Form Submit (Login or Register)
  if(e.target.id === 'authForm'){
    e.preventDefault();
    const mode = e.target.dataset.mode;
    const role = e.target.dataset.role;
    const email = $('#authEmail')?.value.trim();
    const password = $('#authPassword')?.value.trim();

    if(mode === 'login'){
      const res = await api.post('/api/user-accounts/login', {
        email,
        password,
        role: role.toUpperCase()
      });

      if(!res.ok){
        toast(res.data?.message || 'Login failed. Please verify your email and password.', 'error');
        return;
      }

      const u = res.data;
      if(role === 'admin' || u.role === 'ADMIN'){
        state.adminUser = {
          id: 'ADM-' + u.userId,
          rawId: u.userId,
          name: u.username || 'Administrator',
          email: u.email,
          role: 'admin',
          department: u.department || 'Faculty Admin',
          year: 'Faculty Lead',
          avatar: (u.username || 'AD').split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase(),
          points: 0,
          rank: 'Administrator',
          bio: 'Faculty coordinator'
        };
        switchRole('admin');
        saveState();
        try { sessionStorage.setItem('cca-flash-toast', `Welcome back, ${state.adminUser.name}! Logged in as Administrator.`); } catch(err){}
        go('admin');
      } else {
        state.currentUser = {
          id: 'STU-' + (u.studentId || u.userId),
          rawId: u.studentId,
          userId: u.userId,
          name: u.studentName || u.username,
          email: u.email,
          role: 'student',
          department: u.department || 'Computer Science',
          year: (u.yearOfStudy || 1) + ' year',
          avatar: (u.studentName || u.username || 'ST').split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase(),
          points: 100,
          rank: '#1',
          bio: `${u.department || 'Computer Science'} student at Campus Challenge Arena.`
        };
        switchRole('student');
        saveState();
        try { sessionStorage.setItem('cca-flash-toast', `Welcome back, ${state.currentUser.name}! Logged in as Student.`); } catch(err){}
        go('dashboard');
      }
      await fetchDatabaseData();
      return;
    }

    // Register mode
    const name = $('#authName')?.value.trim();
    const dept = $('#authDept')?.value || 'Computer Science';
    const extra = $('#authExtra')?.value || (role === 'student' ? '1st year' : 'Faculty Lead');

    if(!name || !email || !password){
      toast('Please fill all required registration fields.', 'error');
      return;
    }

    if(role === 'admin'){
      const key = $('#adminKey')?.value.trim();
      if(key !== 'ARENA2026'){
        toast('Invalid Admin Security Passcode. Default is ARENA2026.', 'error');
        return;
      }
    }

    const res = await api.post('/api/user-accounts/register', {
      name,
      email,
      password,
      role: role.toUpperCase(),
      department: dept,
      yearOfStudy: parseInt(extra) || 1
    });

    if(!res.ok){
      toast(res.data?.message || 'Registration failed. Email may already be registered.', 'error');
      return;
    }

    const reg = res.data;
    if(role === 'student'){
      state.currentUser = {
        id: 'STU-' + (reg.studentId || reg.userId),
        rawId: reg.studentId,
        userId: reg.userId,
        name: reg.username || name,
        email: reg.email || email,
        role: 'student',
        department: reg.department || dept,
        year: (reg.yearOfStudy || 1) + ' year',
        avatar: (reg.username || name).split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase() || 'ST',
        points: 100,
        rank: '#1',
        bio: `${dept} student at Campus Challenge Arena.`
      };
      switchRole('student');
      saveState();
      try { sessionStorage.setItem('cca-flash-toast', `🎉 Account registered in MySQL! Welcome, ${name}! +100 bonus points added.`); } catch(err){}
      go('dashboard');
    } else {
      state.adminUser = {
        id: 'ADM-' + reg.userId,
        rawId: reg.userId,
        name: reg.username || name,
        email: reg.email || email,
        role: 'admin',
        department: reg.department || dept,
        year: extra,
        avatar: (reg.username || name).split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase() || 'AD',
        points: 0,
        rank: 'Administrator',
        bio: `Administrator for ${dept}.`
      };
      switchRole('admin');
      saveState();
      try { sessionStorage.setItem('cca-flash-toast', `🛡️ Administrator registered in MySQL! Welcome, ${name}!`); } catch(err){}
      go('admin');
    }
    await fetchDatabaseData();
    return;
  }

  // Profile Form Submit
  if(e.target.id === 'profileForm'){
    e.preventDefault();
    const name = $('#profileName')?.value.trim();
    const email = $('#profileEmail')?.value.trim();
    const dept = $('#profileDept')?.value;
    const year = $('#profileYear')?.value.trim();
    const bio = $('#profileBio')?.value.trim();

    if(!name){
      toast('Name is required.', 'error');
      return;
    }

    const user = getActiveUser();
    user.name = name;
    user.email = email;
    user.department = dept;
    user.year = year;
    user.bio = bio;

    saveState();
    render();
    toast('Profile updated successfully!');
    return;
  }

  // Standalone Challenge / Question Form Submit
  if(e.target.id === 'standaloneChallengeForm'){
    e.preventDefault();
    if(state.activeRole !== 'admin'){
      toast('Access denied. Only administrators have rights to create challenges.', 'error');
      return;
    }
    const compId = parseInt($('#standaloneCompSelect')?.value) || (state.competitions.length > 0 ? state.competitions[0].id : 1);
    const qType = $('#standaloneQType')?.value || 'MCQ';
    const title = $('#standaloneTitle')?.value.trim();
    const desc = $('#standaloneDesc')?.value.trim();
    const points = parseInt($('#standalonePoints')?.value) || (qType === 'CODING' ? 100 : 20);

    if(!title || !desc){
      toast('Title and problem statement are required.', 'error');
      return;
    }

    let payload = {
      competitionId: compId,
      challengeTitle: title,
      questionDescription: desc,
      points: points,
      questionType: qType
    };

    if(qType === 'MCQ'){
      const correctOpt = document.querySelector('input[name="standaloneCorrectOpt"]:checked')?.value || 'A';
      payload.correctAnswer = correctOpt;
      payload.options = [
        { optionLabel: 'A', optionText: $('#sOptA')?.value.trim() || 'Option A' },
        { optionLabel: 'B', optionText: $('#sOptB')?.value.trim() || 'Option B' },
        { optionLabel: 'C', optionText: $('#sOptC')?.value.trim() || 'Option C' },
        { optionLabel: 'D', optionText: $('#sOptD')?.value.trim() || 'Option D' }
      ];
    } else {
      payload.starterCode = $('#standaloneStarter')?.value || '';
      payload.testCases = $('#standaloneTestCases')?.value || '';
      payload.correctAnswer = 'Optimal Solution';
    }

    const res = await api.post('/api/challenges', payload);
    if(res.ok){
      closeModal();
      toast(`Question "${title}" saved to MySQL successfully!`);
      await fetchDatabaseData();
    } else {
      toast('Error saving question to MySQL.', 'error');
    }
    return;
  }

  // Create Competition or Challenge Submit
  if(e.target.id === 'createForm'){
    e.preventDefault();
    if(state.activeRole !== 'admin'){
      toast('Access denied. Only administrators have rights to create competitions or challenges.', 'error');
      return;
    }
    const title = $('#newTitle').value.trim();
    const category = $('#newCategory').value;
    const desc = $('#newDesc').value.trim();
    const date = $('#newDate').value;

    if(!title || !desc || !date) return;
    const kind = e.target.dataset.kind;

    if(kind === 'competition'){
      const res = await api.post('/api/competitions', {
        competitionName: title,
        competitionType: category,
        description: desc,
        startTime: `${date}T09:00:00`,
        endTime: `${date}T18:00:00`,
        maxParticipants: 100,
        competitionStatus: 'ACTIVE'
      });
      if(res.ok){
        closeModal();
        toast(`Competition "${title}" created and saved in MySQL!`);
        await fetchDatabaseData();
      } else {
        toast('Error creating competition in MySQL.', 'error');
      }
    } else {
      let compId = state.competitions.length > 0 ? state.competitions[0].id : 1;
      const res = await api.post('/api/challenges', {
        challengeTitle: title,
        competitionId: compId,
        questionDescription: desc,
        points: 150,
        questionType: category || 'Coding',
        correctAnswer: 'Optimal solution approach'
      });
      if(res.ok){
        closeModal();
        toast(`Challenge "${title}" created and saved in MySQL!`);
        await fetchDatabaseData();
      } else {
        toast('Error creating challenge in MySQL.', 'error');
      }
    }
    return;
  }

  // Add Student Submit
  if(e.target.id === 'studentForm'){
    e.preventDefault();
    const name = $('#studentName')?.value.trim();
    const email = $('#studentEmail')?.value.trim();
    const dept = $('#studentDepartment')?.value || 'Computer Science';
    const yearStr = $('#studentYear')?.value || '2nd year';
    const year = parseInt(yearStr) || 2;

    if(!name || !email) return;

    const res = await api.post('/api/students', {
      studentName: name,
      email: email,
      department: dept,
      yearOfStudy: year
    });

    if(res.ok){
      closeModal();
      toast(`Student "${name}" added to MySQL database!`);
      await fetchDatabaseData();
    } else {
      toast('Error saving student to MySQL.', 'error');
    }
    return;
  }
});

// UI controls
$('#menuToggle')?.addEventListener('click', () => $('#sidebar')?.classList.toggle('open'));
$('#closeModal')?.addEventListener('click', closeModal);
$('#modalBackdrop')?.addEventListener('click', e => { if(e.target.id === 'modalBackdrop') closeModal(); });
$('#switchRoleTopBtn')?.addEventListener('click', () => action('switch-role'));

$('#notificationsBtn')?.addEventListener('click', () => {
  openModal('Arena Notifications', `
    <div class="activity-list">${activityRows()}</div>
    <div class="modal-actions"><button class="btn btn-primary" data-action="close-modal">Mark all as read ✓</button></div>
  `);
});

$('#globalSearch')?.addEventListener('keydown', e => {
  if(e.key === 'Enter'){
    const q = e.target.value.toLowerCase().trim();
    if(!q) return;
    const foundComp = state.competitions.find(c => c.title.toLowerCase().includes(q));
    const foundChal = state.challenges.find(c => c.title.toLowerCase().includes(q));
    if(foundComp){
      go('competitions');
      setTimeout(()=>{ if($('#competitionSearch')){ $('#competitionSearch').value = q; applyFilters(); } }, 0);
    } else if(foundChal){
      go('challenges');
      setTimeout(()=>{ if($('#challengeSearch')){ $('#challengeSearch').value = q; applyFilters(); } }, 0);
    } else if(q.includes('lead') || q.includes('rank')){
      go('leaderboard');
    } else if(q.includes('submis')){
      go('submissions');
    } else if(q.includes('admin') || q.includes('manage')){
      go('admin');
    } else {
      toast('No direct match. Opening competitions view.');
      go('competitions');
    }
  }
});

document.addEventListener('keydown', e => {
  if((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'){
    e.preventDefault();
    $('#globalSearch')?.focus();
  }
  if(e.key === 'Escape') closeModal();
});

// Initialization
loadState();

// Check for flash toast
try {
  const flashToast = sessionStorage.getItem('cca-flash-toast');
  if(flashToast){
    sessionStorage.removeItem('cca-flash-toast');
    setTimeout(() => toast(flashToast), 350);
  }
} catch(e){}

// Each standalone HTML entry opens its own primary view.
const entryPages = {
  'index.html': 'landing',
  'landing.html': 'landing',
  'login.html': 'auth',
  'student.html': 'dashboard',
  'admin.html': 'admin'
};
const entryFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
state.page = entryPages[entryFile] || 'landing';

// Parse query params for login / registration tabs & roles
if(state.page === 'auth'){
  try {
    const params = new URLSearchParams(window.location.search);
    if(params.get('tab')) state.authTab = params.get('tab');
    if(params.get('role')) state.authRole = params.get('role');
  } catch(e){}
}

if (state.page === 'admin') state.activeRole = 'admin';
else if (state.page === 'dashboard') state.activeRole = 'student';

// Render initial UI and immediately hydrate from MySQL
render();
fetchDatabaseData();
