/* ════════════════════════════════════════════
   Muteremuko VTC Portal — Shared JavaScript
   portal.js · All 4 pages load this file
   ════════════════════════════════════════════ */

/* ── CONSTANTS ── */
const PRINCIPAL_EMAIL = 'muteremukovtc@gmail.com';
const PRINCIPAL_PASS  = 'principal2026';
const HOD_PASSWORD    = 'hod2026';
const GOOGLE_LOGIN_URL   = 'https://accounts.google.com/accountchooser?continue=https://mail.google.com/mail/';
const FACEBOOK_LOGIN_URL = 'https://www.facebook.com/login.php?next=https://www.facebook.com/';

const HOD_ACCOUNTS = {
  'engineering@muteremukovtc.ac.ke': { dept:'engineering', name:'Engineering & Technology HOD' },
  'construction@muteremukovtc.ac.ke':{ dept:'construction',name:'Building & Construction HOD'  },
  'beauty@muteremukovtc.ac.ke':      { dept:'beauty',      name:'Beauty & Fashion HOD'          },
  'ict@muteremukovtc.ac.ke':         { dept:'ict',         name:'ICT & Computer Studies HOD'    },
};

const DEPT_NAMES = {
  engineering: 'Engineering & Technology',
  construction:'Building & Construction',
  beauty:      'Beauty & Fashion',
  ict:         'ICT & Computer Studies',
};

const DEPT_SUBJECTS = {
  engineering: ['Engineering Drawing','Workshop Practice','Auto Mechanics','Electrical Theory','Mathematics','Communication Skills'],
  construction:['Masonry Practice','Building Drawing','Site Safety','Materials Science','Mathematics','Communication Skills'],
  beauty:      ['Hair Science','Beauty Therapy','Salon Management','Fashion Design','Mathematics','Communication Skills'],
  ict:         ['Computer Applications','MS Office Suite','Computer Networking','Digital Literacy','Mathematics','Communication Skills'],
};

const COURSE_TO_DEPT = {
  'Motor Vehicle Mechanics':'engineering','Electrical Installation':'engineering',
  'Welding & Fabrication':'engineering','Plumbing & Pipe Fitting':'engineering',
  'Masonry':'construction',
  'Hairdressing & Beauty Therapy':'beauty','Dress Making':'beauty',
  'Computer Studies (ICT)':'ict',
};

const COURSE_ACCOUNT_DEFAULTS = Object.entries(COURSE_TO_DEPT).map(([course,dept])=>({course,dept,active:true}));

const getHodAccounts = ()=> ls('mvtc_hod_accounts') || HOD_ACCOUNTS;
const saveHodAccounts = a => lsSet('mvtc_hod_accounts', a);
const getCourseAccounts = ()=> ls('mvtc_course_accounts') || COURSE_ACCOUNT_DEFAULTS;
const saveCourseAccounts = a => lsSet('mvtc_course_accounts', a);

/* ── STORAGE HELPERS ── */
const ls    = k => { try{ return JSON.parse(localStorage.getItem(k)||'null'); }catch{ return null; }};
const lsSet = (k,v) => { try{ localStorage.setItem(k,JSON.stringify(v)); }catch{} };

const getUsers    = ()=> ls('mvtc_users')    || {};
const saveUsers   = u => lsSet('mvtc_users',   u);
const getGrades   = ()=> ls('mvtc_grades')   || {};
const saveGrades  = g => lsSet('mvtc_grades',  g);
const getSubmitted= ()=> ls('mvtc_submitted')|| {};
const saveSubmitted=s => lsSet('mvtc_submitted',s);
const getReleased = ()=> ls('mvtc_released') || {};
const saveReleased= r => lsSet('mvtc_released',r);

/* ── DEMO SEED ── */
(function seedDemo(){
  const u = getUsers();
  if(Object.values(u).some(x=>x.role==='student')) return;
  const demo = [
    {name:'Alice Wanjiru', email:'alice@gmail.com',   adm:'MVTC/2024/001', course:'Motor Vehicle Mechanics',      dept:'engineering'},
    {name:'Brian Ochieng', email:'brian@gmail.com',   adm:'MVTC/2024/002', course:'Electrical Installation',      dept:'engineering'},
    {name:'Carol Auma',    email:'carol@gmail.com',   adm:'MVTC/2024/003', course:'Masonry',                      dept:'construction'},
    {name:'David Kibet',   email:'david@gmail.com',   adm:'MVTC/2024/004', course:'Hairdressing & Beauty Therapy',dept:'beauty'},
    {name:'Emily Mwangi',  email:'emily@gmail.com',   adm:'MVTC/2024/005', course:'Computer Studies (ICT)',        dept:'ict'},
    {name:'Felix Otieno',  email:'felix@gmail.com',   adm:'MVTC/2024/006', course:'Welding & Fabrication',         dept:'engineering'},
  ];
  demo.forEach(s=>{ u[s.email]={...s, password:'demo1234', role:'student', created:new Date().toISOString()}; });
  saveUsers(u);
})();

/* ── UTILITY ── */
const initials   = n => n.trim().split(' ').map(w=>w[0]||'').join('').toUpperCase().slice(0,2)||'?';
const gradeFor   = sc => sc>=70?{l:'A',c:'a'}:sc>=60?{l:'B',c:'b'}:sc>=50?{l:'C',c:'c'}:{l:'D',c:'d'};
const remarksFor = sc => sc>=70?'Distinction':sc>=60?'Credit':sc>=50?'Pass':'Below Pass';
const overallGrade=avg=> avg>=70?'A':avg>=60?'B':avg>=50?'C':'D';

function showToast(msg, ms=3200){
  const t = document.getElementById('toast');
  if(!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'), ms);
}

function toggleMobileMenu(){
  document.getElementById('mobile-menu')?.classList.toggle('show');
}

/* ── SOCIAL LOGIN ICONS (SVG strings) ── */
const SVG = {
  google:`<svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57C21.36 18.36 22.56 15.5 22.56 12.25z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/></svg>`,
  github:`<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>`,
  facebook:`<svg width="15" height="15" viewBox="0 0 24 24" fill="#1877F2"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>`,
};

/* ── AUTH MODAL (used only on index.html) ── */
function openModal(){  document.getElementById('overlay')?.classList.add('show'); }
function closeModal(){ document.getElementById('overlay')?.classList.remove('show'); }
function overlayClick(e){ if(e.target===document.getElementById('overlay')) closeModal(); }

function switchModalTab(tab){
  ['signin','signup'].forEach(t=>{
    document.getElementById('panel-'+t).style.display = t===tab?'block':'none';
    document.getElementById('tab-'+t).className = 'mtab'+(t===tab?' active':'');
  });
}

let selectedRole = 'student';
function selectRole(role){
  selectedRole = role;
  ['student','hod'].forEach(r=>
    document.getElementById('role-'+r).className='role-card'+(r===role?' selected':'')
  );
  document.getElementById('dept-select-wrap').style.display  = role==='hod'    ?'block':'none';
  document.getElementById('adm-field').style.display         = role==='student'?'block':'none';
  document.getElementById('course-field').style.display      = role==='student'?'block':'none';
}

function socialLogin(provider){
  // Social login disabled for this portal. Must register with email.
  showToast('Social login disabled. Please register with email for principal verification.');
}

function handleSignIn(){
  clearErrs();
  const email = document.getElementById('si-email').value.trim().toLowerCase();
  const pass  = document.getElementById('si-pass').value;
  let ok = true;
  if(!email.includes('@')){ showErr('si-email-err','Enter a valid email'); markErr('si-email'); ok=false; }
  if(!pass){ showErr('si-pass-err','Password required'); markErr('si-pass'); ok=false; }
  if(!ok) return;

  if(email===PRINCIPAL_EMAIL && pass===PRINCIPAL_PASS){
    sessionStorage.setItem('mvtc_session', JSON.stringify({email, role:'principal'}));
    window.location.href = 'principal.html'; return;
  }
  const hodAccounts = getHodAccounts();
  if(hodAccounts[email]){
    if(hodAccounts[email].active===false){ showGlobalErr('si','This HOD account is inactive.'); return; }
    if(pass!==HOD_PASSWORD){ showGlobalErr('si','Incorrect HOD password.'); return; }
    sessionStorage.setItem('mvtc_session', JSON.stringify({email, role:'hod'}));
    window.location.href = 'hod.html'; return;
  }
  const users = getUsers();
  if(!users[email]){ showGlobalErr('si','No account found. Please sign up.'); return; }
  if(users[email].password!==pass){ showGlobalErr('si','Incorrect password.'); return; }
  // students must be verified by Principal before signing in
  if(users[email].role==='student' && !users[email].verified){ showGlobalErr('si','Your account is pending verification by the Principal.'); return; }
  sessionStorage.setItem('mvtc_session', JSON.stringify({email, role:'student'}));
  window.location.href = 'student.html';
}

function handleSignUp(){
  clearErrs();
  const fname  = document.getElementById('su-fname').value.trim();
  const lname  = document.getElementById('su-lname').value.trim();
  const email  = document.getElementById('su-email').value.trim().toLowerCase();
  const pass   = document.getElementById('su-pass').value;
  const adm    = document.getElementById('su-adm').value.trim();
  const course = document.getElementById('su-course').value;
  let ok = true;
  if(!fname){  showErr('su-fname-err','First name required'); ok=false; }
  if(!email.includes('@')){ showErr('su-email-err','Enter a valid email'); markErr('su-email'); ok=false; }
  if(pass.length<8){ showErr('su-pass-err','Minimum 8 characters'); markErr('su-pass'); ok=false; }
  if(selectedRole==='student'){
    if(!adm){    showErr('su-adm-err','Admission number required'); ok=false; }
    if(!course){ showErr('su-course-err','Select your course'); ok=false; }
  }
  if(!ok) return;
  if(selectedRole !== 'student'){
    showGlobalErr('su','Only student self-registration is allowed here. HOD accounts are created by the Principal.');
    return;
  }
  const pending = getPendingSignups();
  if(pending.some(p=>p.email===email)) { showGlobalErr('su','You have already applied. Please wait for principal approval.'); return; }
  const users = getUsers();
  if(users[email]){ showGlobalErr('su','Account already exists. Sign in instead.'); return; }
  const dept = COURSE_TO_DEPT[course]||'ict';
  const name = fname+(lname?' '+lname:'');
  const now = Date.now();
  // create pending signup entry
  pending.push({name,email,password:pass,adm:adm||'—',course:course||'—',dept,created:now,status:'pending',deadline: now + 24*60*60*1000});
  savePendingSignups(pending);
  showToast('✅ Registration submitted. Principal will review and notify you within 24 hours.');
  switchModalTab('signin');
}

/* ── PENDING SIGNUPS STORAGE ── */
const getPendingSignups = ()=> ls('mvtc_pending_signups') || [];
const savePendingSignups = a => lsSet('mvtc_pending_signups', a);

function renderPendingSignups(){
  const body = document.getElementById('p-pending-body');
  if(!body) return;
  const pending = getPendingSignups();
  body.innerHTML = pending.length ? pending.map((p,i)=>{
    const when = new Date(p.created).toLocaleString();
    const dl = new Date(p.deadline).toLocaleString();
    return `<tr>
      <td>${i+1}</td>
      <td>${p.name}</td>
      <td style="font-family:monospace">${p.email}</td>
      <td>${p.adm}</td>
      <td>${p.course}</td>
      <td>${when}<br/><small style="color:var(--text-muted)">deadline ${dl}</small></td>
      <td style="white-space:nowrap;display:flex;gap:8px;flex-wrap:wrap">
        <button class="submit-btn" onclick="previewStudent('${p.email}')" style="padding:6px 10px;font-size:12px">Preview</button>
        <button class="submit-btn" onclick="approveSignup('${p.email}')" style="padding:6px 10px;font-size:12px">Approve</button>
        <button class="submit-btn" onclick="rejectSignup('${p.email}')" style="padding:6px 10px;font-size:12px">Reject</button>
      </td>
    </tr>`;
  }).join('') : `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:1.5rem">No pending signups</td></tr>`;
}

/* ── STUDENT PREVIEW MODAL (used by Principal) ── */
function previewStudent(email){
  const pending = getPendingSignups();
  const users = getUsers();
  const p = pending.find(x=>x.email===email) || users[email];
  if(!p) { showToast('No student found to preview.'); return; }
  // build modal content
  const html = `
    <div style="padding:1rem;max-width:560px">
      <h3 style="margin-bottom:.5rem">${p.name}</h3>
      <p style="color:var(--text-muted);margin-bottom:.5rem">${p.email}</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:.75rem">
        <div><strong>Adm.</strong><br>${p.adm||'—'}</div>
        <div><strong>Course</strong><br>${p.course||'—'}</div>
      </div>
      <div style="margin-bottom:.75rem"><strong>Department</strong><br>${DEPT_NAMES[p.dept]||p.dept||'—'}</div>
      <div style="margin-bottom:.75rem"><strong>Registered</strong><br>${new Date(p.created).toLocaleString()}</div>
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button class="submit-btn" onclick="approveSignup('${p.email}')">Approve</button>
        <button class="submit-btn" onclick="rejectSignup('${p.email}')">Reject</button>
        <button class="submit-btn" style="background:var(--cream);color:var(--brick-red)" onclick="closePreviewModal()">Close</button>
      </div>
    </div>`;
  openPreviewModal(html);
}

function openPreviewModal(html){
  // create overlay if not exists
  let ov = document.getElementById('preview-overlay');
  if(!ov){
    ov = document.createElement('div');
    ov.id='preview-overlay';
    ov.className='overlay';
    ov.onclick = (e)=>{ if(e.target===ov) closePreviewModal(); };
    document.body.appendChild(ov);
  }
  ov.innerHTML = `<div class="modal"> <div class="modal-header"><button class="modal-close" onclick="closePreviewModal()">×</button></div><div class="modal-body">${html}</div></div>`;
  ov.classList.add('show');
}

function closePreviewModal(){ document.getElementById('preview-overlay')?.classList.remove('show'); }

function approveSignup(email){
  const pending = getPendingSignups();
  const entry = pending.find(p=>p.email===email);
  if(!entry) return; // nothing
  // add to users with verified flag
  const users = getUsers();
  users[email]={name:entry.name,email:entry.email,password:entry.password,role:'student',adm:entry.adm,course:entry.course,dept:entry.dept,created:entry.created,verified:true,verifiedAt:Date.now()};
  saveUsers(users);
  // remove from pending
  savePendingSignups(pending.filter(p=>p.email!==email));
  showToast('✅ Student approved and account activated.');
  refreshPrincipal();
}

function rejectSignup(email){
  const pending = getPendingSignups();
  const entry = pending.find(p=>p.email===email);
  if(!entry) return;
  // record rejection by removing pending; optionally record a rejection note in localStorage
  savePendingSignups(pending.filter(p=>p.email!==email));
  showToast('⛔ Student registration rejected.');
  refreshPrincipal();
}

/* ── SESSION GUARD — call at top of each dashboard page ── */
function requireSession(expectedRole){
  const raw = sessionStorage.getItem('mvtc_session');
  if(!raw){ window.location.href='index.html'; return null; }
  const sess = JSON.parse(raw);
  if(expectedRole && sess.role!==expectedRole){ window.location.href='index.html'; return null; }
  return sess;
}

function signOut(){
  sessionStorage.removeItem('mvtc_session');
  window.location.href = 'index.html';
}

/* ── STUDENT DASHBOARD HELPERS ── */
function refreshStudentGrades(user){
  const released=getReleased(), grades=getGrades();
  const body  = document.getElementById('s-grade-body');
  const badge = document.getElementById('s-grade-badge');
  const avgEl = document.getElementById('s-avg');
  const statEl= document.getElementById('s-grade-status-stat');
  if(document.getElementById('s-grades-dept-label'))
    document.getElementById('s-grades-dept-label').textContent = DEPT_NAMES[user.dept];

  if(released[user.dept] && grades[user.dept] && grades[user.dept][user.email]){
    const scores = grades[user.dept][user.email];
    const subjs  = DEPT_SUBJECTS[user.dept]||[];
    if(badge){ badge.textContent='Released ✓'; badge.className='badge green'; }
    if(statEl){ statEl.textContent='Released'; statEl.style.color='var(--green-ok)'; }
    let tot=0,cnt=0,rows='';
    subjs.forEach((s,i)=>{
      const sc = scores[i]!=null?scores[i]:null;
      if(sc!=null){tot+=sc;cnt++;}
      const g = sc!=null?gradeFor(sc):null;
      rows+=`<tr>
        <td><strong>${s}</strong></td><td>100</td>
        <td>${sc!=null?`<span class="score-pill ${g.c}">${sc}%</span>`:'<span class="score-pill pending">—</span>'}</td>
        <td>${g?g.l:'—'}</td><td>${sc!=null?remarksFor(sc):'Not marked'}</td>
      </tr>`;
    });
    if(body) body.innerHTML=rows;
    const avg=cnt>0?Math.round(tot/cnt):0;
    if(avgEl){ avgEl.textContent=avg+'%'; avgEl.style.color=avg>=70?'var(--green-ok)':avg>=50?'var(--gold)':'var(--red-err)'; }
  } else {
    if(badge){ badge.textContent='Pending Release'; badge.className='badge gold'; }
    if(statEl){ statEl.textContent='Pending'; statEl.style.color='var(--gold)'; }
    if(avgEl)  avgEl.textContent='—';
    if(body)   body.innerHTML='<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:2.5rem;font-size:13px">⏳ Results not yet released by the Principal.</td></tr>';
  }
}

function renderAttendance(user){
  const seed=user.email.split('').reduce((a,c)=>a+c.charCodeAt(0),0);
  const days=[],school=[],present=[];
  const start=new Date('2026-01-05'),end=new Date('2026-04-10');
  for(let d=new Date(start);d<=end;d.setDate(d.getDate()+1)){
    const wd=d.getDay();
    if(wd===0||wd===6){days.push({type:'holiday',label:''});continue;}
    const here=((seed*days.length+1337)%100)<85;
    days.push({type:here?'present':'absent',label:d.getDate()});
    school.push(1); if(here)present.push(1);
  }
  const tot=school.length,pre=present.length,abs=tot-pre,pct=Math.round(pre/tot*100);
  const set=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v;};
  set('a-present',pre); set('a-absent',abs); set('a-pct',pct+'%'); set('a-total',tot); set('s-attend-pct',pct+'%');
  const grid=document.getElementById('attend-grid');
  if(grid) grid.innerHTML=days.slice(0,70).map(d=>`<div class="attend-cell ${d.type}">${d.label||''}</div>`).join('');
}

function refreshReport(user){
  const set=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v;};
  set('r-name',user.name); set('r-adm',user.adm);
  set('r-course',user.course); set('r-dept',DEPT_NAMES[user.dept]||'—');
  const seed=user.email.split('').reduce((a,c)=>a+c.charCodeAt(0),0);
  set('r-attend',Math.min(99,80+seed%15)+'%');
  const released=getReleased(),grades=getGrades();
  if(released[user.dept]&&grades[user.dept]&&grades[user.dept][user.email]){
    const scores=grades[user.dept][user.email],subjs=DEPT_SUBJECTS[user.dept]||[];
    let tot=0,cnt=0,rows='';
    subjs.forEach((s,i)=>{
      const sc=scores[i]!=null?scores[i]:null;
      if(sc!=null){tot+=sc;cnt++;}
      const g=sc!=null?gradeFor(sc):null;
      rows+=`<tr><td>${s}</td><td>${sc!=null?sc+'%':'—'}</td><td>${g?g.l:'—'}</td><td>${sc!=null?remarksFor(sc):'—'}</td></tr>`;
    });
    const tbody=document.getElementById('r-tbody'); if(tbody)tbody.innerHTML=rows;
    const avg=cnt>0?Math.round(tot/cnt):0;
    set('r-avg',avg+'%'); set('r-grade',overallGrade(avg));
    set('r-remark',avg>=70?'Excellent performance! Keep it up.':avg>=60?'Good performance. Room for improvement.':avg>=50?'Satisfactory. Work harder next term.':'Below expectations. See your HOD for guidance.');
  } else {
    const tbody=document.getElementById('r-tbody');
    if(tbody)tbody.innerHTML='<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:1.5rem">Grades not yet released</td></tr>';
    set('r-avg','—'); set('r-grade','—'); set('r-remark','Results pending Principal approval.');
  }
}

function showStudentPage(pg){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('show'));
  document.querySelectorAll('.sidebar-item').forEach(i=>i.classList.remove('active'));
  document.getElementById('sp-'+pg)?.classList.add('show');
  document.getElementById('sn-'+pg)?.classList.add('active');
}

/* ── HOD HELPERS ── */
function refreshHODGrades(dept){
  const subjs=DEPT_SUBJECTS[dept],users=getUsers();
  const students=Object.values(users).filter(u=>u.role==='student'&&u.dept===dept);
  const grades=getGrades(); if(!grades[dept])grades[dept]={};
  const thead=document.getElementById('hod-thead'),tbody=document.getElementById('hod-tbody');
  if(!thead||!tbody)return;
  thead.innerHTML=`<tr><th>#</th><th>Student</th><th>Adm. No.</th>${subjs.map(s=>`<th style="min-width:86px">${s}</th>`).join('')}<th>Save</th></tr>`;
  if(!students.length){ tbody.innerHTML=`<tr><td colspan="${subjs.length+4}" style="text-align:center;color:var(--text-muted);padding:2rem">No students in this department yet.</td></tr>`; return; }
  tbody.innerHTML=students.map((st,si)=>{
    const ex=grades[dept][st.email]||[];
    const inputs=subjs.map((_,i)=>`<td><input class="grade-input" id="g_${si}_${i}" type="number" min="0" max="100" placeholder="—" value="${ex[i]!=null?ex[i]:''}"/></td>`).join('');
    return `<tr><td style="color:var(--text-muted);font-size:12px">${si+1}</td><td><strong>${st.name}</strong></td><td style="font-family:monospace;font-size:11px">${st.adm}</td>${inputs}<td><button class="save-row-btn" onclick="saveRow('${dept}','${st.email}',${si},${subjs.length})">Save</button></td></tr>`;
  }).join('');
}

function saveRow(dept,email,si,cnt){
  const grades=getGrades(); if(!grades[dept])grades[dept]={};
  const scores=[];
  for(let i=0;i<cnt;i++){const v=document.getElementById(`g_${si}_${i}`).value;scores.push(v!==''?parseInt(v):null);}
  grades[dept][email]=scores; saveGrades(grades);
  showToast('✅ Scores saved!');
}

function pushToPrincipal(dept){
  const sub=getSubmitted(); sub[dept]=true; saveSubmitted(sub);
  const el=document.getElementById('hod-submit-status');
  if(el) el.innerHTML='✅ <strong>Grades submitted</strong> — awaiting Principal approval. You can still update scores.';
  showToast('📤 Grades submitted to Principal!');
}

function refreshHODStudents(dept){
  const users=getUsers();
  const students=Object.values(users).filter(u=>u.role==='student'&&u.dept===dept);
  const el=document.getElementById('hod-students-count');
  if(el) el.textContent=`${students.length} Students — ${DEPT_NAMES[dept]}`;
  const tbody=document.getElementById('hod-students-body');
  if(!tbody)return;
  tbody.innerHTML=students.length
    ?students.map((st,i)=>`<tr><td>${i+1}</td><td><strong>${st.name}</strong></td><td style="font-family:monospace;font-size:11px">${st.adm}</td><td>${st.course}</td><td>${st.email}</td><td><span class="badge green">Active</span></td></tr>`).join('')
    :`<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:2rem">No students registered yet.</td></tr>`;
}

function showHodPage(pg){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('show'));
  document.querySelectorAll('.sidebar-item').forEach(i=>i.classList.remove('active'));
  document.getElementById('hp-'+pg)?.classList.add('show');
  document.getElementById('hn-'+pg)?.classList.add('active');
}

/* ── PRINCIPAL HELPERS ── */
function refreshPrincipal(){
  const users=getUsers(),grades=getGrades(),sub=getSubmitted(),rel=getReleased();
  const hodAccounts=getHodAccounts();
  const courseAccounts=getCourseAccounts();
  const students=Object.values(users).filter(u=>u.role==='student');
  const depts=Object.keys(DEPT_NAMES);
  const set=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v;};
  set('p-total',students.length);
  set('p-submitted',depts.filter(d=>sub[d]).length);
  set('p-released',depts.filter(d=>rel[d]).length);
  set('p-pending',depts.filter(d=>sub[d]&&!rel[d]).length);

  const ds=document.getElementById('p-dept-status');
  if(ds) ds.innerHTML=depts.map(dept=>{
    const s=sub[dept],r=rel[dept];
    const label=r?'Released':s?'Submitted':'Pending';
    const cls=r?'green':s?'gold':'red';
    const dot=r?'var(--green-ok)':s?'var(--gold)':'var(--red-err)';
    return `<div style="display:flex;align-items:center;gap:12px;padding:10px 14px;border-bottom:1px solid var(--cream-dark)">
      <div style="width:10px;height:10px;border-radius:50%;background:${dot};flex-shrink:0"></div>
      <div style="flex:1;font-size:13px;font-weight:600">${DEPT_NAMES[dept]}</div>
      <span class="badge ${cls}">${label}</span>
    </div>`;
  }).join('');

  renderDepartmentAccounts(hodAccounts);
  renderCourseAccounts(hodAccounts, courseAccounts, sub, rel);
  renderPendingSignups();

  const gs=document.getElementById('principal-grade-sheets');
  if(gs) gs.innerHTML=depts.map(dept=>{
    const dStudents=students.filter(s=>s.dept===dept);
    const subjs=DEPT_SUBJECTS[dept],dg=grades[dept]||{};
    const rows=dStudents.length
      ?dStudents.map(st=>{const sc=dg[st.email]||[];return `<tr><td><strong>${st.name}</strong></td><td style="font-family:monospace;font-size:11px">${st.adm}</td>${subjs.map((_,i)=>{const v=sc[i];const g=v!=null?gradeFor(v):null;return `<td>${v!=null?`<span class="score-pill ${g.c}">${v}%</span>`:'<span class="score-pill pending">—</span>'}</td>`;}).join('')}</tr>`;}).join('')
      :`<tr><td colspan="${subjs.length+2}" style="text-align:center;color:var(--text-muted);padding:1.5rem">No students</td></tr>`;
    return `<div class="card" style="margin-bottom:1rem;overflow:hidden">
      <div class="card-head"><h3>${DEPT_NAMES[dept]}</h3><span class="badge ${sub[dept]?'gold':'red'}">${sub[dept]?'Submitted':'Awaiting'}</span></div>
      <div style="overflow-x:auto"><table><thead><tr><th>Student</th><th>Adm. No.</th>${subjs.map(s=>`<th>${s}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
    </div>`;
  }).join('');

  set('p-all-students-count',`${students.length} Enrolled Students`);
  const psb=document.getElementById('p-students-body');
  if(psb) psb.innerHTML=students.length
    ?students.map((st,i)=>`<tr><td>${i+1}</td><td><strong>${st.name}</strong></td><td style="font-family:monospace;font-size:11px">${st.adm}</td><td>${st.course}</td><td>${DEPT_NAMES[st.dept]||'—'}</td><td>${st.email}</td><td style="white-space:nowrap"><button class="submit-btn" onclick="previewStudent('${st.email}')" style="padding:6px 10px;font-size:12px">Preview</button></td></tr>`).join('')
    :`<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:2rem">No students yet</td></tr>`;

  const rc=document.getElementById('release-dept-cards');
  if(rc) rc.innerHTML=depts.map(dept=>{
    const s=sub[dept],r=rel[dept];
    const cnt=students.filter(x=>x.dept===dept).length;
    return `<div class="card" style="padding:1.2rem;display:flex;align-items:center;gap:14px">
      <div style="flex:1">
        <div style="font-size:14px;font-weight:700;font-family:var(--font-heading);letter-spacing:.04em">${DEPT_NAMES[dept]}</div>
        <div style="font-size:12px;color:var(--text-muted);margin-top:3px">${cnt} students · ${s?'Grades submitted':'Awaiting HOD submission'}</div>
      </div>
      <span class="badge ${r?'green':s?'gold':'red'}">${r?'Released':s?'Ready':'Pending'}</span>
      <button class="release-btn" onclick="releaseDept('${dept}')" ${r||!s?'disabled':''}>
        ${r?'Released ✓':s?'Release →':'Awaiting'}
      </button>
    </div>`;
  }).join('');
}

function renderDepartmentAccounts(hodAccounts){
  const depts = Object.keys(DEPT_NAMES);
  const container = document.getElementById('p-hod-cards');
  if(!container) return;
  container.innerHTML = depts.map((dept,i)=>{
    const entry = Object.entries(hodAccounts).find(([email,acct])=>acct.dept===dept);
    const email = entry?.[0] || null;
    const acct = entry?.[1];
    const status = acct ? (acct.active ? 'Active' : 'Inactive') : 'Unassigned';
    const badgeClass = acct ? (acct.active ? 'green' : 'red') : 'red';
    return `
      <div class="dept-account-card">
        <div class="dept-account-header">
          <div>
            <div class="dept-account-title">${DEPT_NAMES[dept]}</div>
            <div class="dept-account-meta">${acct ? 'HOD account assigned' : 'No HOD account yet'}</div>
          </div>
          <span class="badge ${badgeClass}">${status}</span>
        </div>
        <div class="dept-account-body">
          <div><strong>HOD Name</strong><br>${acct?.name || '—'}</div>
          <div><strong>Email</strong><br>${email || '—'}</div>
        </div>
        <div class="dept-account-actions">
          ${acct ? `<button class="submit-btn" onclick="removeHodAccount('${email}')" style="padding:8px 14px;font-size:12px;min-width:auto">Delete Account</button>` : '<span style="font-size:12px;color:var(--text-muted)">Use the form below to add this department HOD.</span>'}
        </div>
      </div>
    `;
  }).join('');
}

function renderCourseAccounts(hodAccounts, courseAccounts, submitted, released){
  const body=document.getElementById('p-course-body');
  if(!body) return;
  body.innerHTML=courseAccounts.map((course,i)=>{
    const hodEntry = Object.entries(hodAccounts).find(([email,acct])=>acct.dept===course.dept && acct.active);
    const hodEmail = hodEntry?.[0]||'None';
    const deptStatus = released[course.dept] ? 'Released' : submitted[course.dept] ? 'Submitted' : 'Pending';
    const statusClass = released[course.dept] ? 'green' : submitted[course.dept] ? 'gold' : 'red';
    return `<tr>
      <td>${i+1}</td>
      <td>${course.course}</td>
      <td>${DEPT_NAMES[course.dept]||course.dept}</td>
      <td>${hodEmail}</td>
      <td><span class="badge ${statusClass}">${deptStatus}</span></td>
      <td><span class="badge ${course.active?'green':'red'}">${course.active?'Active':'Inactive'}</span></td>
      <td style="white-space:nowrap;display:flex;gap:8px;flex-wrap:wrap">
        <button class="submit-btn" onclick="toggleCourseAccount('${course.course}')" style="padding:6px 10px;font-size:12px;min-width:auto;">${course.active?'Disable':'Enable'}</button>
        <button class="submit-btn" onclick="removeCourseAccount('${course.course}')" style="padding:6px 10px;font-size:12px;min-width:auto;">Remove</button>
      </td>
    </tr>`;
  }).join('');
}

function addHodAccount(){
  const dept=document.getElementById('p-hod-dept').value;
  const name=document.getElementById('p-hod-name').value.trim();
  const email=document.getElementById('p-hod-email').value.trim().toLowerCase();
  if(!dept||!name||!email){ showToast('Please complete all HOD fields.'); return; }
  const hodAccounts=getHodAccounts();
  if(Object.values(hodAccounts).some(a=>a.dept===dept && a.active)){ showToast('This department already has an active HOD account.'); return; }
  if(hodAccounts[email]){ showToast('That email is already in use.'); return; }
  hodAccounts[email]={dept,name,active:true};
  saveHodAccounts(hodAccounts);
  refreshPrincipal();
  showToast('✅ Departmental account added. HODs login with the shared HOD password.');
}

function removeHodAccount(email){
  const hodAccounts=getHodAccounts();
  if(!hodAccounts[email]) return;
  delete hodAccounts[email];
  saveHodAccounts(hodAccounts);
  refreshPrincipal();
  showToast('✅ Departmental account removed.');
}

function addCourseAccount(){
  const course=document.getElementById('p-course-name').value.trim();
  const dept=document.getElementById('p-course-dept').value;
  if(!course||!dept){ showToast('Please provide a course name and department.'); return; }
  const accounts=getCourseAccounts();
  if(accounts.some(c=>c.course.toLowerCase()===course.toLowerCase())){ showToast('A course account with that name already exists.'); return; }
  accounts.push({course,dept,active:true});
  saveCourseAccounts(accounts);
  refreshPrincipal();
  showToast('✅ Course account added.');
}

function toggleCourseAccount(course){
  const accounts=getCourseAccounts();
  const entry=accounts.find(c=>c.course===course);
  if(!entry) return;
  entry.active=!entry.active;
  saveCourseAccounts(accounts);
  refreshPrincipal();
  showToast(`Course account ${entry.active?'enabled':'disabled'}.`);
}

function removeCourseAccount(course){
  const accounts=getCourseAccounts().filter(c=>c.course!==course);
  saveCourseAccounts(accounts);
  refreshPrincipal();
  showToast('✅ Course account removed.');
}

function releaseDept(dept){
  const r=getReleased(); r[dept]=true; saveReleased(r);
  showToast(`✅ ${DEPT_NAMES[dept]} results released to students!`);
  refreshPrincipal();
}

function showPrincipalPage(pg){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('show'));
  document.querySelectorAll('.sidebar-item').forEach(i=>i.classList.remove('active'));
  document.getElementById('pp-'+pg)?.classList.add('show');
  document.getElementById('pn-'+pg)?.classList.add('active');
  refreshPrincipal();
}

/* ── FORM ERROR HELPERS ── */
function showErr(id,msg){ const e=document.getElementById(id);if(e){e.textContent=msg;e.style.display='block';} }
function markErr(id){ document.getElementById(id)?.classList.add('err'); }
function showGlobalErr(pref,msg){ const e=document.getElementById(pref+'-global-err');if(e){e.textContent=msg;e.style.display='block';} }
function clearErrs(){
  document.querySelectorAll('.err-txt,.global-err').forEach(e=>{e.style.display='none';e.textContent='';});
  document.querySelectorAll('.finput').forEach(e=>e.classList.remove('err'));
}

/* ── SHARED NAVBAR HTML (injected by each page) ── */
function buildNavbar(activePage){
  const pages=[
    {href:'https://munroemil6-bot.github.io/Mutermko-VTC/index.html',label:'Home'},
    {href:'https://munroemil6-bot.github.io/Mutermko-VTC/courses.html',label:'Courses'},
    {href:'https://munroemil6-bot.github.io/Mutermko-VTC/departments.html',label:'Departments'},
    {href:'https://munroemil6-bot.github.io/Mutermko-VTC/admissions.html',label:'Admissions'},
  ];
  return `
  <nav class="navbar">
    <a href="index.html" class="nav-brand">
      <img src="https://munroemil6-bot.github.io/Mutermko-VTC/logo.jpeg" class="nav-logo" alt="MVTC"
           onerror="this.style.background='var(--brick-red)';this.removeAttribute('onerror')"/>
      <div class="nav-title">
        <strong>Muteremuko VTC</strong>
        <span>Bungoma County · Est. 1992</span>
      </div>
    </a>
    <div class="nav-links">
      ${pages.map(p=>`<a href="${p.href}" target="_blank"${p.label===activePage?' class="active"':''}>${p.label}</a>`).join('')}
    </div>
    <div class="nav-right">
      <a href="index.html" class="signin-btn" id="nav-portal-btn">Portal Home</a>
      <div class="hamburger" onclick="toggleMobileMenu()"><span></span><span></span><span></span></div>
    </div>
  </nav>
  <div class="mobile-menu" id="mobile-menu">
    ${pages.map(p=>`<a href="${p.href}" target="_blank">🔗 ${p.label}</a>`).join('')}
    <a href="index.html">🏠 Portal Home</a>
  </div>`;
}

/* ── SOCIAL BUTTON HTML builder ── */
function socialBtns(){
  return `<div class="soc-row">
    <button class="soc-btn" onclick="socialLogin('Google')">${SVG.google} Google</button>
    <button class="soc-btn" onclick="socialLogin('Facebook')">${SVG.facebook} Facebook</button>
  </div>`;
}
