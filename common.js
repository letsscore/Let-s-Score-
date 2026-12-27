import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js';
import { getDatabase, ref, get, set } from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-database.js';

const firebaseConfig={apiKey:'AIzaSyBdsypDM6A2Q1LO3GTueeg8RfTirXGZIP8',authDomain:'lets-score-revisionary-test.firebaseapp.com',databaseURL:'https://lets-score-revisionary-test-default-rtdb.firebaseio.com',projectId:'lets-score-revisionary-test',storageBucket:'lets-score-revisionary-test.firebasestorage.app',messagingSenderId:'629595293837',appId:'1:629595293837:web:b0fd9e83f22651cd577ac4'};
const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getDatabase(app);const $=id=>document.getElementById(id);const params=new URLSearchParams(location.search);
export const courses={
'class10-assamese-free':{name:'Class X Science — Assamese Medium (Free NCERT Solutions)',className:'Class X',subject:'Science',language:'Assamese',type:'free',description:'Free Class X Science NCERT solutions in Assamese medium.'},
'class10-assamese-paid':{name:'Class X Science — Assamese Medium',className:'Class X',subject:'Science',language:'Assamese',type:'paid',description:'Premium notes, NCERT solutions, question bank with answers and model exam question papers.'},
'class10-english':{name:'Class X Science — English Medium',className:'Class X',subject:'Science',language:'English',type:'paid',description:'Premium notes, NCERT solutions, question bank with answers and model exam question papers.'},
'class11-physics':{name:'Class XI Physics — English Medium',className:'Class XI',subject:'Physics',language:'English',type:'paid',description:'Premium notes, NCERT solutions, question bank with answers and model exam question papers.'},
'class12-physics':{name:'Class XII Physics — English Medium',className:'Class XII',subject:'Physics',language:'English',type:'paid',description:'Premium notes, NCERT solutions, question bank with answers and model exam question papers.'}};
export const message=(id,s)=>{if($(id))$(id).textContent=s};export const currentUserPromise=new Promise(resolve=>onAuthStateChanged(auth,resolve));
export function nav(){const el=$('navLinks');if(!el)return;el.innerHTML=`<a href="index.html">Home</a><a href="courses.html">Courses</a><a href="dashboard.html">My learning</a><a href="revisionary-test.html">Revisionary tests</a><a href="change-password.html">Change password</a><a class="nav-cta" href="register.html">Student login</a>`}
export async function requireUser(){const u=await currentUserPromise;if(!u){location.href='register.html?next='+encodeURIComponent(location.pathname.split('/').pop()+location.search);return null}return u}
export async function checkAccess(courseId,uid){const c=courses[courseId];if(uid==='q8Ybthhc3jQEhQf4e5EAFpYIaDv1')return {active:true,package:'videos'};if(c?.type==='free'){const selected=await get(ref(db,`studentSelections/${uid}/${courseId}`));return selected.exists()?{active:true,package:'notes',free:true}:null;}const [as,rs]=await Promise.all([get(ref(db,`courseAccess/${courseId}/${uid}`)),get(ref(db,`accessRequests/${courseId}/${uid}`))]);const a=as.val(),r=rs.val();if(!a||a.active!==true)return null;return {...a,package:'videos',request:r||null};}
const CATS={notes:['📖','Premium notes'],solutions:['📘','NCERT solutions'],questions:['❓','Question bank with answers'],papers:['📄','Model exam question papers']};
export async function resources(courseId){const box=$('resourceList');if(!box)return;box.innerHTML='';const cat=params.get('cat'),base=`learn.html?course=${encodeURIComponent(courseId)}`,head=document.querySelector('#resourcePanel .section-head');
const load=async c=>{try{return Object.entries((await get(ref(db,`courseResources/${courseId}/${c}`))).val()||{}).filter(([,x])=>x&&x.url).sort((a,b)=>Number(a[1].sortOrder||a[1].createdAt||0)-Number(b[1].sortOrder||b[1].createdAt||0))}catch(e){console.warn('Could not read '+c,e);return null}};
if(!CATS[cat]){const keys=Object.keys(CATS),all=await Promise.all(keys.map(load));box.innerHTML='<div class="cats">'+keys.map((c,i)=>{const n=all[i]?.length;return `<a class="cat" href="${base}&cat=${c}"><i>${CATS[c][0]}</i><strong>${CATS[c][1]}</strong><span>${n===undefined?'Open':n+' resource'+(n===1?'':'s')} →</span></a>`}).join('')+'</div><p class="notice">Video lectures coming soon — for paid courses only.</p>';return}
head.innerHTML=`<div><a href="${base}">← All categories</a><h2>${CATS[cat][0]} ${CATS[cat][1]}</h2></div>`;document.title=CATS[cat][1]+' | LET’S SCORE';
const items=await load(cat),section=document.createElement('section');section.className='resource-section';
if(!items)section.textContent='Could not load this category. Please refresh.';else if(!items.length)section.textContent='Nothing published here yet.';
else for(const [key,item] of items){const a=document.createElement('a');a.className='resource-link';a.href=`resource.html?course=${encodeURIComponent(courseId)}&category=${cat}&id=${encodeURIComponent(key)}`;a.textContent=CATS[cat][0]+' '+(item.title||'Open resource');section.append(a)}box.append(section)}

if(location.pathname.endsWith('student.html')){
 const login=$('loginBtn'),reg=$('registerBtn'),logout=$('logoutBtn'),name=$('studentName');
 if(login)login.onclick=async()=>{try{await signInWithEmailAndPassword(auth,$('email').value.trim().toLowerCase(),$('password').value);message('authMsg','Login successful. Opening your dashboard…');location.href=params.get('next')||'dashboard.html'}catch(e){message('authMsg',e.code==='auth/invalid-credential'?'Email or password is incorrect.':'Login failed: '+e.message)}};
 if(reg)reg.onclick=async()=>{const email=$('email').value.trim().toLowerCase(),pw=$('password').value,n=name.value.trim();if(!n||pw.length<6||!email){message('authMsg','Enter your name, email and a password of at least 6 characters.');return}try{const cred=await createUserWithEmailAndPassword(auth,email,pw);await set(ref(db,'studentProfiles/'+cred.user.uid),{name:n,email,createdAt:Date.now()});message('authMsg','Account created. Opening your dashboard…');location.href='dashboard.html'}catch(e){message('authMsg',e.code==='auth/email-already-in-use'?'This email already has an account. Please log in.':e.message)}};
 if(logout)logout.onclick=async()=>{await signOut(auth);location.href='index.html'};
 onAuthStateChanged(auth,u=>{if(u){if($('authStatus'))$('authStatus').textContent=`Signed in as ${u.email}`;if(logout)logout.classList.remove('hidden')}})
}
if(location.pathname.endsWith('dashboard.html')){
 const u=await requireUser();
 if(u){
  if($('welcome'))$('welcome').textContent=`Welcome back${u.displayName?' '+u.displayName:''}`;
  const el=$('enrolments'); el.innerHTML='';
  try{
   const selectionSnap=await get(ref(db,`studentSelections/${u.uid}`));
   const selected=selectionSnap.val()||{};
   // Read each known course request separately: Firebase rules grant students access
   // to their own request records, not to the entire accessRequests parent node.
   const requestPairs=await Promise.all(Object.keys(courses).map(async courseId=>[
    courseId,(await get(ref(db,`accessRequests/${courseId}/${u.uid}`))).val()
   ]));
   const requestsByCourse=Object.fromEntries(requestPairs);
   // Build the dashboard from both selections and payment requests. Older submissions
   // may have a request record but no studentSelections record; do not hide those.
   const ids=new Set(Object.keys(selected).filter(id=>selected[id]));
   for(const [courseId,request] of Object.entries(requestsByCourse)) if(request) ids.add(courseId);
   const rows=[];
   for(const id of ids){
    const c=courses[id]; if(!c) continue;
    const selection=selected[id];
    if(c.type==='free') { if(selection) rows.push({id,c,free:true}); continue; }
    const [access,request]=await Promise.all([get(ref(db,`courseAccess/${id}/${u.uid}`)),get(ref(db,`accessRequests/${id}/${u.uid}`))]);
    rows.push({id,c,a:access.val(),r:request.val()||requestsByCourse[id],selection});
   }
   const accessible=rows.filter(x=>x.free||x.a?.active===true);
   const showRows=accessible.length?accessible:rows;
   if(accessible.length){const explore=document.querySelector('.section-head a[href="courses.html"]');if(explore)explore.remove();const subtitle=document.querySelector('.section-head p');if(subtitle)subtitle.textContent='Only courses you can currently access are shown here.';}
   for(const item of showRows){const {id,c,a,r,free}=item;
    if(free){el.insertAdjacentHTML('beforeend',`<article class="dash-course"><div><span class="status free">FREE COURSE</span><h3>${c.name}</h3><p>Free NCERT solutions. No login needed.</p></div><a class="btn" href="free.html">Open solutions</a></article>`);continue;}
    if(a?.active===true){el.insertAdjacentHTML('beforeend',`<article class="dash-course"><div><span class="status success">APPROVED · PREMIUM COURSE</span><h3>${c.name}</h3><p>Approved course. Open a material to study on its own page.</p></div><a class="btn" href="learn.html?course=${encodeURIComponent(id)}">Continue learning</a></article>`);}
    else if(!['class10-assamese-paid','class12-physics'].includes(id)){el.insertAdjacentHTML('beforeend',`<article class="dash-course"><div><span class="status pending">COMING SOON</span><h3>${c.name}</h3><p>This course is not open yet. Contact us on WhatsApp 7002137940 if you have already paid.</p></div></article>`);}
    else {const status=String(r?.status||'not submitted').toUpperCase();el.insertAdjacentHTML('beforeend',`<article class="dash-course"><div><span class="status pending">${r?'PAYMENT '+status:'ENROLMENT NOT COMPLETED'}</span><h3>${c.name}</h3><p>${r?'Your payment request is not yet approved. Course materials remain locked.':'Complete payment and submit your UTR for admin approval.'}</p></div><a class="btn btn-light" href="enrolment.html?course=${encodeURIComponent(id)}">${r?'View payment status':'Complete enrolment'}</a></article>`);}
   }
   if(!el.children.length)el.innerHTML='<div class="empty"><strong>No selected courses yet.</strong><p>Choose a course to begin. Only your selected course and approved enrolments will appear here.</p><a class="btn" href="courses.html">Choose a course</a></div>';
  }catch(e){console.error(e);el.innerHTML='<div class="empty">Could not load your selected courses. Please refresh or sign in again.</div>';}
  $('signout')?.addEventListener('click',async()=>{await signOut(auth);location.href='index.html'});
 }
}
if(location.pathname.endsWith('learn.html')){
 const cid=params.get('course')||'class10-assamese-free';if(cid==='class10-assamese-free'){location.replace('free.html')}else{const u=await requireUser();if(u){const id=cid,c=courses[id];if(!c){message('learnMsg','Course not found.');}else{$('learnTitle').textContent=c.name;$('learnDescription').textContent=c.description;try{const a=await checkAccess(id,u.uid);if(!a){$('lockedPanel').classList.remove('hidden');$('resourcePanel').classList.add('hidden');const req=(await get(ref(db,`accessRequests/${id}/${u.uid}`))).val();message('lockMsg',req?`Payment request: ${req.status||'pending'}. Access will be available after approval.`:'This course is locked. Please choose a package and submit payment for approval.');$('enrolLink').href=`enrolment.html?course=${id}`}else{ $('lockedPanel').classList.add('hidden');$('resourcePanel').classList.remove('hidden');await resources(id)}}catch(e){message('learnMsg','Could not verify course access. Please try again or contact support.')}}}}
}
