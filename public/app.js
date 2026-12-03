const API = '/api';
const fallbackRoles = [
 {id:'frontend',title:'Front-End Developer',icon:'⌘',category:'Software Engineering',summary:'Build fast, accessible and responsive interfaces for web products.',skills:['HTML','CSS','JavaScript','React','TypeScript','Next.js']},
 {id:'fullstack',title:'Full-Stack Developer',icon:'◆',category:'Software Engineering',summary:'Design complete applications across frontend, backend, APIs and data.',skills:['JavaScript','React','Node.js','Express','SQL','REST APIs']},
 {id:'backend',title:'Backend Developer',icon:'⬡',category:'Software Engineering',summary:'Build reliable APIs, databases, authentication and application services.',skills:['Node.js','Java','Spring Boot','Python','SQL','Docker']},
 {id:'ai',title:'AI / ML Engineer',icon:'✦',category:'Artificial Intelligence',summary:'Build intelligent systems with machine learning, LLMs and production AI workflows.',skills:['Python','TensorFlow','Machine Learning','LLMs','RAG','MLOps']},
 {id:'devops',title:'Cloud / DevOps Engineer',icon:'☁',category:'Cloud & Infrastructure',summary:'Automate delivery, cloud infrastructure, reliability and observability.',skills:['Linux','AWS','Docker','Kubernetes','GitHub Actions','Monitoring']},
 {id:'qa',title:'QA Automation Engineer',icon:'✓',category:'Quality Engineering',summary:'Protect product quality with automated tests, API checks and CI pipelines.',skills:['JavaScript','Python','Unit Testing','API Testing','API Clients','CI/CD']},
 {id:'data',title:'Data Analyst',icon:'▥',category:'Data',summary:'Turn raw data into useful business insights and decision-ready dashboards.',skills:['Spreadsheets','SQL','Python','Statistics','BI Dashboards','Visualization']},
 {id:'digital',title:'Digital Marketing Specialist',icon:'↗',category:'Marketing',summary:'Grow brands through performance marketing, content, SEO and analytics.',skills:['SEO','Search Ads','Analytics','Content Strategy','CRO','Reporting']}
];
let roles = fallbackRoles;
let currentUser = null;
let selectedPlan = null;
const qs=s=>document.querySelector(s), qsa=s=>[...document.querySelectorAll(s)];
async function api(path, options={}){const token=localStorage.getItem('careerpilot_token');const r=await fetch(API+path,{...options,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{ }),...(options.headers||{})}});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'Request failed');return d}
async function markProgress(key,value=true){if(!localStorage.getItem('careerpilot_token'))return;try{await api('/progress',{method:'POST',body:JSON.stringify({key,value})});loadReadiness()}catch{}}
async function loadRoles(){try{roles=await api('/roles')}catch{} renderRoles();fillRoleSelects()}
const roleImages={frontend:'assets/career/frontend.jpg',fullstack:'assets/career/fullstack.jpg',ai:'assets/career/ai.jpg',devops:'assets/career/devops.jpg',digital:'assets/career/digital.jpg',data:'assets/career/data.jpg'};
function renderRoles(){
  const featuredIds=['frontend','fullstack','ai','devops','digital','data'];
  const featured=featuredIds.map(id=>roles.find(r=>r.id===id)).filter(Boolean);
  qs('#roleGrid').innerHTML=featured.map(r=>`<article class="career-card"><img src="${roleImages[r.id]||'assets/career/fullstack.jpg'}" alt="${r.title}"><div class="career-card-body"><h3>${r.title}</h3><p>${r.summary}</p><a class="learn" href="#assessment">Learn More →</a></div></article>`).join('')
}
function fillRoleSelects(){['#gapRole','#resumeRole'].forEach(sel=>qs(sel).innerHTML=roles.map(r=>`<option value="${r.id}">${r.title}</option>`).join(''))}
const options={interests:['web','ai','data','cloud','systems','design','automation','business','marketing','research','products','quality'],strengths:['problem-solving','creativity','logic','analysis','communication','detail','adaptability','reliability','ownership','strategy','math','experimentation']};
Object.entries(options).forEach(([group,items])=>{const box=document.querySelector(`[data-group="${group}"]`);box.innerHTML=items.map(x=>`<button type="button" class="pick" data-value="${x}">${x.replace(/(^|-)\w/g,m=>m.replace('-',' ').toUpperCase())}</button>`).join('');box.addEventListener('click',e=>{if(e.target.classList.contains('pick'))e.target.classList.toggle('active')})});
qs('#assessmentForm').addEventListener('submit',async e=>{e.preventDefault();const payload={interests:qsa('[data-group="interests"] .active').map(x=>x.dataset.value),strengths:qsa('[data-group="strengths"] .active').map(x=>x.dataset.value),skills:qs('#skillsInput').value.split(',').map(s=>s.trim()).filter(Boolean)};let data;try{data=await api('/assessment',{method:'POST',body:JSON.stringify(payload)})}catch{data=roles.slice(0,4).map((r,i)=>({...r,score:90-i*5,reason:'Start the Node server for personalized matching.'}))}qs('#matchResults').innerHTML=`<h3>Your strongest matches</h3>`+data.map(r=>`<div class="match-item"><div><h4>${r.title}</h4><p>${r.reason||r.summary}</p></div><div class="match-score">${r.score}%</div></div>`).join('');markProgress('careerMatch',true)});
qsa('.tab').forEach(btn=>btn.addEventListener('click',()=>{qsa('.tab').forEach(b=>b.classList.remove('active'));qsa('.tool-panel').forEach(p=>p.classList.remove('active'));btn.classList.add('active');qs('#panel-'+btn.dataset.tab).classList.add('active')}));
qs('#gapBtn').onclick=async()=>{const roleId=qs('#gapRole').value,currentSkills=qs('#gapSkills').value.split(',').map(s=>s.trim()).filter(Boolean);try{const d=await api('/skills-gap',{method:'POST',body:JSON.stringify({roleId,currentSkills})});qs('#gapResult').innerHTML=`<div class="score-card"><div class="bigscore">${d.readiness}%</div><div><b>${d.role.title} readiness</b><ul><li>Matched: ${d.matched.join(', ')||'None yet'}</li><li>Focus next: ${d.missing.slice(0,5).join(', ')||'You cover the core skill list'}</li></ul></div></div>`;markProgress('skillsGapReviewed',true)}catch(e){qs('#gapResult').textContent=e.message}};
qs('#resumeBtn').onclick=async()=>{try{const d=await api('/resume/analyze',{method:'POST',body:JSON.stringify({roleId:qs('#resumeRole').value,text:qs('#resumeText').value})});qs('#resumeResult').innerHTML=`<div class="score-card"><div class="bigscore">${d.score}</div><div><b>${d.verdict}</b><ul>${d.suggestions.map(s=>`<li>${s}</li>`).join('')||'<li>Your resume has a strong base. Tailor it to each role.</li>'}</ul></div></div>`;markProgress('resumeReviewed',true)}catch(e){qs('#resumeResult').textContent=e.message}};
qs('#interviewBtn').onclick=async()=>{try{const d=await api('/interview/evaluate',{method:'POST',body:JSON.stringify({answer:qs('#interviewAnswer').value,type:'behavioral'})});qs('#interviewResult').innerHTML=`<div class="score-card"><div class="bigscore">${d.score}</div><div><b>Interview answer score</b><ul>${d.feedback.map(s=>`<li>${s}</li>`).join('')}</ul></div></div>`;markProgress('interviewPractice',true)}catch(e){qs('#interviewResult').textContent=e.message}};
const authDialog=qs('#authDialog');window.authDialog=authDialog;let authMode='register';
const escapeHtml=value=>String(value??'').replace(/[&<>'"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch]));
function renderSignedInUser(user){
  currentUser = user;
  const nav=qs('#navActions'); if(!nav||!user)return;
  const first=(user.name||'Learner').trim().charAt(0).toUpperCase()||'L';
  const planLabel=user.subscription?.planName&&user.subscription.planId!=='free'?`<span class="plan-status">${escapeHtml(user.subscription.planName)}</span>`:'';
  nav.innerHTML=`<div class="user-nav"><div class="user-chip" title="Signed in as ${escapeHtml(user.email)}"><span class="user-avatar">${escapeHtml(first)}</span><span>${escapeHtml((user.name||'Learner').split(' ')[0])}</span>${planLabel}</div><button class="logout-btn" id="logoutBtn" type="button">Log out</button></div>`;
  qs('#certificateName')&&(qs('#certificateName').textContent=user.name||'CareerPilot Learner');
  qs('#logoutBtn')?.addEventListener('click',logoutUser);
  loadApplications();
  loadReadiness();
  updateAgentContextLabel();
}
function renderGuestNav(){
  const nav=qs('#navActions'); if(!nav)return;
  nav.innerHTML='<button class="btn ghost" data-open="login">Demo login</button><button class="btn primary" data-open="register">Try the demo</button>';
  bindAuthOpeners();
  updateAgentContextLabel();
}
async function logoutUser(){
  try{await api('/auth/logout',{method:'POST'})}catch{}
  localStorage.removeItem('careerpilot_token');currentUser=null;if(qs('#certificateName'))qs('#certificateName').textContent='CareerPilot Learner';renderGuestNav();renderApplicationBoard([]);setTrackerMessage('Enter the demo with the demo account to save and manage job applications.');
}
async function restoreSession(){
  if(!localStorage.getItem('careerpilot_token'))return;
  try{renderSignedInUser(await api('/me'))}catch{localStorage.removeItem('careerpilot_token');renderGuestNav()}
}
function updatePasswordStrength(){
  const box=qs('#passwordStrength'),input=qs('#authPassword'),label=qs('#passwordStrengthText');
  if(!box||!input||authMode==='login'){if(box)box.style.display='none';return}
  box.style.display='flex';const v=input.value;let score=0;
  if(v.length>=8)score++;if(/[A-Z]/.test(v)&&/[a-z]/.test(v)&&/\d/.test(v))score++;if(v.length>=12&&/[^A-Za-z0-9]/.test(v))score++;
  box.dataset.level=String(score);label.textContent=!v?'Use 8+ characters':score<=1?'Basic password':score===2?'Good password':'Strong password';
}
function setMode(mode){
  authMode=mode;const reg=mode==='register';
  qs('#authOverline').textContent=reg?'LOCAL DEMO ACCOUNT':'PORTFOLIO DEMO';
  qs('#authTitle').textContent=reg?'Create a local demo account':'Enter the CareerPilot demo';
  qs('#authSub').textContent=reg?'Demo accounts are saved only in this demo server\'s local JSON file. Do not use a real password.':'Use the ready-made demo account below. Do not use a real password.';
  qs('#nameWrap').style.display=reg?'block':'none';qs('#authName').required=reg;
  qs('#authPassword').autocomplete=reg?'new-password':'current-password';qs('#authPassword').placeholder=reg?'Any demo password (8+ characters)':'Demo password';
  qs('#passwordHint').textContent=reg?'Minimum 8 characters':'Demo password';
  qs('#authSubmitText').textContent=reg?'Create demo account':'Enter the demo';
  qs('#authSwitch').innerHTML=reg?'Have a demo account? <b>Enter the demo</b>':'Want your own test profile? <b>Create a local demo account</b>';
  qs('#authMessage').className='auth-message';qs('#authMessage').textContent='';
  const demoBox=qs('#demoLoginBox');if(demoBox)demoBox.hidden=false;
  updatePasswordStrength();
}
function bindAuthOpeners(){qsa('[data-open]').forEach(b=>{b.onclick=()=>{setMode(b.dataset.open);authDialog.showModal();setTimeout(()=>qs(b.dataset.open==='register'?'#authName':'#authEmail')?.focus(),80)}})}
bindAuthOpeners();
qs('#useDemoLogin')?.addEventListener('click',()=>{setMode('login');qs('#authEmail').value='demo@careerpilot.test';qs('#authPassword').value='Demo1234!';qs('#authMessage').className='auth-message ok';qs('#authMessage').textContent='Demo credentials filled. Click Enter the demo.';qs('#authSubmit').focus()});
qs('#authSwitch').onclick=()=>setMode(authMode==='register'?'login':'register');
qs('#passwordToggle').onclick=()=>{const input=qs('#authPassword');const show=input.type==='password';input.type=show?'text':'password';qs('#passwordToggle').textContent=show?'Hide':'Show';qs('#passwordToggle').setAttribute('aria-label',show?'Hide password':'Show password')};
qs('#authPassword').addEventListener('input',updatePasswordStrength);
authDialog.addEventListener('close',()=>{selectedPlan=null;qs('#authMessage').textContent='';qs('#authPassword').value='';qs('#passwordToggle').textContent='Show';qs('#authPassword').type='password';updatePasswordStrength()});
qs('#authForm').addEventListener('submit',async e=>{
  e.preventDefault();const name=qs('#authName').value.trim(),email=qs('#authEmail').value.trim(),password=qs('#authPassword').value;
  const msg=qs('#authMessage'),submit=qs('#authSubmit');
  if(authMode==='register'&&name.length<2){msg.className='auth-message';msg.textContent='Please enter your full name.';qs('#authName').focus();return}
  if(!/^\S+@\S+\.\S+$/.test(email)){msg.className='auth-message';msg.textContent='Please enter a valid email address.';qs('#authEmail').focus();return}
  if(password.length<8){msg.className='auth-message';msg.textContent='Password must be at least 8 characters.';qs('#authPassword').focus();return}
  submit.disabled=true;qs('#authSubmitText').textContent=authMode==='register'?'Creating demo account…':'Opening the demo…';msg.textContent='';
  try{
    const d=await api('/auth/'+authMode,{method:'POST',body:JSON.stringify({name,email,password})});
    localStorage.setItem('careerpilot_token',d.token);renderSignedInUser(d.user);msg.className='auth-message ok';msg.textContent=authMode==='register'?`Welcome, ${d.user.name}. Your career workspace is ready.`:`Welcome back, ${d.user.name}. Your career plan is ready.`;
    const pendingPlan=selectedPlan?.id;setTimeout(()=>{authDialog.close();if(pendingPlan)setTimeout(()=>openCheckout(pendingPlan),120)},850);
  }catch(err){msg.className='auth-message';msg.textContent=/Failed to fetch/i.test(err.message)?'CareerPilot server is not running. Start the project with npm start, then try again.':err.message}
  finally{submit.disabled=false;qs('#authSubmitText').textContent=authMode==='register'?'Create demo account':'Enter the demo'}
});

// Demo pricing and checkout
const paymentDialog=qs('#paymentDialog');window.paymentDialog=paymentDialog;paymentDialog.addEventListener('close',()=>{selectedPlan=null});
const planCatalog={
  pro:{id:'pro',name:'CareerPilot Pro',price:19,cadence:'Monthly'},
  accelerator:{id:'accelerator',name:'Career Accelerator',price:59,cadence:'One-time'}
};
function formatMoney(n){return `$${Number(n).toFixed(2)}`}
function openCheckout(planId){
  const plan=planCatalog[planId];if(!plan)return;
  selectedPlan=plan;
  if(!localStorage.getItem('careerpilot_token')){
    setMode('login');authDialog.showModal();
    const msg=qs('#authMessage');msg.className='auth-message';msg.textContent='Enter the demo first to try the demo checkout. Use the demo account below.';
    return;
  }
  qs('#checkoutTitle').textContent=plan.name;
  qs('#summaryPlan').textContent=plan.name;qs('#summaryCadence').textContent=plan.cadence;
  qs('#summaryPrice').textContent=formatMoney(plan.price);qs('#summaryTotal').textContent=formatMoney(plan.price);qs('#payButtonAmount').textContent=`$${plan.price}`;
  qs('#receiptBox').hidden=true;qs('#paymentMessage').textContent='';
  loadPaymentHistory();
  paymentDialog.showModal();
}
qsa('.buy-plan').forEach(btn=>btn.addEventListener('click',()=>openCheckout(btn.dataset.plan)));
async function loadPaymentHistory(){
  const box=qs('#paymentHistoryList');if(!box)return;
  try{
    const rows=await api('/payments');
    box.innerHTML=rows.length?rows.slice(0,3).map(p=>`<div class="history-row"><div><b>${escapeHtml(p.planName)}</b><small>${new Date(p.createdAt).toLocaleDateString()} • ${escapeHtml(p.paymentMethod)}</small></div><span>${formatMoney(p.amount)}</span></div>`).join(''):'<small>No demo payments yet.</small>';
  }catch{box.innerHTML='<small>Payment history appears after you sign in.</small>'}
}
qs('#paymentForm')?.addEventListener('submit',async e=>{
  e.preventDefault();if(!selectedPlan)return;
  const msg=qs('#paymentMessage'),btn=qs('#payNowBtn');
  msg.className='auth-message';msg.textContent='';
  btn.disabled=true;btn.querySelector('span').textContent='Confirming demo order…';
  try{
    const d=await api('/payments/checkout',{method:'POST',body:JSON.stringify({planId:selectedPlan.id})});
    currentUser=d.user;renderSignedInUser(d.user);
    const receipt=qs('#receiptBox');receipt.hidden=false;receipt.innerHTML=`<strong>✓ Demo order confirmed</strong>Receipt: ${escapeHtml(d.payment.id)}<br>${escapeHtml(d.payment.planName)} • ${formatMoney(d.payment.amount)} ${escapeHtml(d.payment.currency)}<br>Method: ${escapeHtml(d.payment.paymentMethod)} • Status: ${escapeHtml(d.payment.status)}`;
    msg.className='auth-message ok';msg.textContent='Your demo plan is active. No payment was processed.';loadPaymentHistory();
  }catch(err){msg.textContent=err.message}
  finally{btn.disabled=false;btn.querySelector('span').textContent='Confirm demo order'}
});


// Job application tracker — distinct from the learning LMS
const trackerStatuses=['saved','applied','interview','offer'];
const trackerLabels={saved:'Saved',applied:'Applied',interview:'Interview',offer:'Offer'};
function setTrackerMessage(text,type=''){const el=qs('#applicationMessage');if(!el)return;el.className='tracker-message'+(type?' '+type:'');el.textContent=text}
function renderApplicationBoard(apps=[]){
  const board=qs('#pipelineBoard');if(!board)return;
  const counts=Object.fromEntries(trackerStatuses.map(s=>[s,apps.filter(a=>a.status===s).length]));
  const summary=qs('#pipelineSummary');if(summary)summary.innerHTML=trackerStatuses.map(s=>`<div><strong>${counts[s]}</strong><span>${trackerLabels[s]}</span></div>`).join('');
  board.innerHTML=trackerStatuses.map(status=>{
    const rows=apps.filter(a=>a.status===status);
    return `<section class="pipeline-column"><header><b>${trackerLabels[status]}</b><span>${rows.length}</span></header>${rows.length?rows.map(a=>`<article class="application-card" data-id="${escapeHtml(a.id)}"><h4>${escapeHtml(a.role)}</h4><p>${escapeHtml(a.company)}${a.location?` • ${escapeHtml(a.location)}`:''}</p><small>Updated ${new Date(a.updatedAt||a.createdAt).toLocaleDateString()}</small><select class="application-stage" data-id="${escapeHtml(a.id)}">${trackerStatuses.map(s=>`<option value="${s}" ${s===a.status?'selected':''}>${trackerLabels[s]}</option>`).join('')}</select></article>`).join(''):'<div class="empty-pipeline">No opportunities here yet.</div>'}</section>`
  }).join('');
  qsa('.application-stage').forEach(select=>select.addEventListener('change',async()=>{try{await api('/applications/'+select.dataset.id,{method:'PATCH',body:JSON.stringify({status:select.value})});setTrackerMessage('Application stage updated.','ok');loadApplications()}catch(err){setTrackerMessage(err.message,'error')}}));
}
async function loadApplications(){
  if(!qs('#pipelineBoard'))return;
  if(!localStorage.getItem('careerpilot_token')){renderApplicationBoard([]);return}
  try{const apps=await api('/applications');renderApplicationBoard(apps);setTrackerMessage(apps.length?`${apps.length} demo opportunities saved to your account.`:'Add your first target opportunity.','ok');loadReadiness()}
  catch(err){renderApplicationBoard([]);setTrackerMessage(err.message,'error')}
}
qs('#applicationForm')?.addEventListener('submit',async e=>{
  e.preventDefault();const form=e.currentTarget;
  if(!localStorage.getItem('careerpilot_token')){setMode('login');authDialog.showModal();setTrackerMessage('Enter the demo first to save applications. Use the demo account.','error');return}
  const payload={company:qs('#applicationCompany').value.trim(),role:qs('#applicationRole').value.trim(),location:qs('#applicationLocation').value.trim(),status:qs('#applicationStatus').value};
  try{await api('/applications',{method:'POST',body:JSON.stringify(payload)});form.reset();setTrackerMessage('Opportunity added to your pipeline.','ok');loadApplications();markProgress('applicationsStarted',true)}catch(err){setTrackerMessage(err.message,'error')}
});
async function loadReadiness(){
  if(!localStorage.getItem('careerpilot_token'))return;
  try{const d=await api('/readiness');const score=qs('.readiness-score strong');if(score)score.textContent=d.score;const badge=qs('.readiness-badge strong');if(badge)badge.textContent=d.score+'%'}catch{}
}


// Career Guide Agent — context-aware career guidance using CareerPilot data
const agentDialog=qs('#agentDialog');window.agentDialog=agentDialog;
const agentChat=qs('#agentChat');
function updateAgentContextLabel(){
  const label=qs('#agentContextLabel');if(!label)return;
  label.textContent=currentUser?`Personalized for ${currentUser.name?.split(' ')[0]||'you'} • readiness + applications connected`:'Career guidance • sign in for readiness + application context';
}
function openAgent(message=''){
  if(!agentDialog)return;
  if(!agentDialog.open)agentDialog.showModal();
  updateAgentContextLabel();
  setTimeout(()=>qs('#agentInput')?.focus(),80);
  if(message)setTimeout(()=>askAgent(message),120);
}
function appendAgentUser(text){
  const row=document.createElement('div');row.className='agent-message user';row.textContent=text;agentChat.appendChild(row);agentChat.scrollTop=agentChat.scrollHeight;
}
function appendAgentTyping(){
  const row=document.createElement('div');row.className='agent-message assistant';row.id='agentTyping';row.innerHTML='<div class="agent-mini-orb">✦</div><div class="agent-typing"><i></i><i></i><i></i></div>';agentChat.appendChild(row);agentChat.scrollTop=agentChat.scrollHeight;
}
function appendAgentAnswer(data){
  qs('#agentTyping')?.remove();
  const row=document.createElement('div');row.className='agent-message assistant';
  const steps=(data.steps||[]).map(x=>`<li>${escapeHtml(x)}</li>`).join('');
  const cta=data.cta?.target?`<button type="button" class="agent-action" data-agent-target="${escapeHtml(data.cta.target)}">${escapeHtml(data.cta.label||'Open tool')} →</button>`:'';
  row.innerHTML=`<div class="agent-mini-orb">✦</div><div><b>${escapeHtml(data.title||'Career Guide')}</b><p>${escapeHtml(data.answer||'')}</p>${steps?`<ol>${steps}</ol>`:''}${cta}</div>`;
  agentChat.appendChild(row);agentChat.scrollTop=agentChat.scrollHeight;
  row.querySelector('[data-agent-target]')?.addEventListener('click',e=>{const target=qs(e.currentTarget.dataset.agentTarget);agentDialog.close();target?.scrollIntoView({behavior:'smooth',block:'start'})});
}
function localAgentFallback(message){
  const lower=message.toLowerCase();
  if(/resume|cv/.test(lower))return{title:'Make your CV role-specific',answer:'The live Career Guide becomes personalized when the Node server is running. For now, focus your CV on one target role and prove impact instead of listing duties.',steps:['Put the target role and strongest skills near the top','Use achievement bullets with numbers where possible','Show 2–3 relevant projects with outcomes','Tailor keywords to each real job description'],cta:{label:'Open Resume AI',target:'#career-tools'}};
  if(/interview/.test(lower))return{title:'Prepare evidence before the interview',answer:'Build a small story bank so you can answer clearly under pressure.',steps:['Prepare 5 STAR stories','Practice your 60–90 second introduction','Review role fundamentals','Research the company and prepare questions'],cta:{label:'Open Interview AI',target:'#career-tools'}};
  if(/application|job|apply/.test(lower))return{title:'Turn job searching into a pipeline',answer:'Track fewer, better-matched opportunities and tailor each application.',steps:['Choose one primary role','Save matching opportunities','Tailor your CV before applying','Track follow-ups and interview notes'],cta:{label:'Open Job Tracker',target:'#job-tracker'}};
  return{title:'Start with one clear target role',answer:'The full context-aware agent needs the CareerPilot Node server. You can still use this guide to choose a role, check skill gaps, improve your CV and prepare applications.',steps:['Complete Career Match','Run Role Gap','Improve one portfolio project','Review your CV before applying'],cta:{label:'Check Career Fit',target:'#assessment'}};
}
async function askAgent(rawMessage){
  const message=String(rawMessage||'').trim();if(!message)return;
  appendAgentUser(message);appendAgentTyping();
  const input=qs('#agentInput'),send=qs('#agentSend');if(input)input.value='';if(send)send.disabled=true;
  try{
    const data=await api('/agent/guide',{method:'POST',body:JSON.stringify({message})});appendAgentAnswer(data);loadReadiness();
  }catch(err){
    appendAgentAnswer(localAgentFallback(message));
  }finally{if(send)send.disabled=false;setTimeout(()=>input?.focus(),20)}
}
qs('#openAgentBtn')?.addEventListener('click',()=>openAgent());
qs('#agentFab')?.addEventListener('click',()=>openAgent());
qsa('[data-agent-prompt]').forEach(btn=>btn.addEventListener('click',()=>openAgent(btn.dataset.agentPrompt)));
qs('#agentForm')?.addEventListener('submit',e=>{e.preventDefault();askAgent(qs('#agentInput').value)});
qs('#agentInput')?.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();qs('#agentForm')?.requestSubmit()}});
updateAgentContextLabel();

restoreSession();
const certificateDialog=qs('#certificateDialog');window.certificateDialog=certificateDialog;
qs('#certificatePreviewBtn')?.addEventListener('click',()=>certificateDialog.showModal());
qs('#proofCertificateBtn')?.addEventListener('click',()=>certificateDialog.showModal());
qsa('.certificate-card').forEach(card=>card.addEventListener('click',()=>certificateDialog.showModal()));
loadRoles();
