const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const USERS_FILE = path.join(__dirname, 'data', 'users.json');
const PAYMENTS_FILE = path.join(__dirname, 'data', 'payments.json');
const sessions = new Map();

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const roles = [
  {
    id: 'frontend', title: 'Front-End Developer', icon: '⌘', category: 'Software Engineering',
    summary: 'Build fast, accessible and responsive interfaces for web products.',
    skills: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'Next.js', 'Git', 'REST APIs'],
    interests: ['design', 'web', 'problem-solving', 'products'],
    strengths: ['creativity', 'detail', 'communication', 'problem-solving'],
    roadmap: ['HTML & semantic web', 'CSS, responsive design & accessibility', 'JavaScript fundamentals', 'React & state management', 'TypeScript & Next.js', 'Testing, Git & deployment', 'Build 3 production-style portfolio projects'],
    projects: ['SaaS dashboard', 'E-commerce storefront', 'Real-time collaboration UI'],
    companies: ['Ferncrest Labs', 'Quillstack Cloud', 'Copperline Studio', 'Orbitwell Digital', 'Saltmarsh Software']
  },
  {
    id: 'fullstack', title: 'Full-Stack Developer', icon: '◆', category: 'Software Engineering',
    summary: 'Design complete applications across frontend, backend, APIs and data.',
    skills: ['JavaScript', 'React', 'Node.js', 'Express', 'SQL', 'REST APIs', 'Authentication', 'Cloud'],
    interests: ['web', 'systems', 'problem-solving', 'products'],
    strengths: ['problem-solving', 'adaptability', 'ownership', 'logic'],
    roadmap: ['Frontend foundations', 'React & application architecture', 'Node.js & Express', 'SQL & database design', 'Authentication & REST APIs', 'Testing & CI/CD', 'Cloud deployment & observability', 'Ship 2 end-to-end applications'],
    projects: ['Learning management system', 'Marketplace platform', 'Healthcare comparison platform'],
    companies: ['Saltmarsh Software', 'Quillstack Cloud', 'Velvetgrid Systems', 'Brightmoor Consulting', 'Ferncrest Labs']
  },
  {
    id: 'backend', title: 'Backend Developer', icon: '⬡', category: 'Software Engineering',
    summary: 'Build reliable APIs, databases, authentication and application services.',
    skills: ['Node.js', 'Java', 'Spring Boot', 'Python', 'Django REST', 'SQL', 'Redis', 'Docker'],
    interests: ['systems', 'data', 'problem-solving', 'performance'],
    strengths: ['logic', 'reliability', 'analysis', 'problem-solving'],
    roadmap: ['Programming depth', 'HTTP & API design', 'Relational databases', 'Authentication & authorization', 'Caching & background jobs', 'Testing & security', 'Docker & cloud deployment', 'System design fundamentals'],
    projects: ['Payments API', 'Inventory service', 'Authentication service'],
    companies: ['Velvetgrid Systems', 'Saltmarsh Software', 'Tallgrass Payments', 'Quillstack Cloud', 'Larkspur Data']
  },
  {
    id: 'ai', title: 'AI / ML Engineer', icon: '✦', category: 'Artificial Intelligence',
    summary: 'Build intelligent systems with machine learning, LLMs and production AI workflows.',
    skills: ['Python', 'Machine Learning', 'TensorFlow', 'Data Processing', 'LLMs', 'RAG', 'APIs', 'MLOps'],
    interests: ['ai', 'data', 'research', 'automation'],
    strengths: ['analysis', 'math', 'experimentation', 'problem-solving'],
    roadmap: ['Python for data', 'Statistics & ML fundamentals', 'TensorFlow / deep learning', 'Model evaluation', 'LLMs & prompt engineering', 'RAG & vector search', 'AI APIs & agents', 'Deploy and monitor an AI application'],
    projects: ['Career recommendation engine', 'Document Q&A with RAG', 'AI support agent'],
    companies: ['Pinewhistle AI', 'Ferncrest Labs', 'Larkspur Data', 'Orbitwell Digital', 'Velvetgrid Systems']
  },
  {
    id: 'devops', title: 'Cloud / DevOps Engineer', icon: '☁', category: 'Cloud & Infrastructure',
    summary: 'Automate delivery, cloud infrastructure, reliability and observability.',
    skills: ['Linux', 'AWS', 'Docker', 'Kubernetes', 'GitHub Actions', 'Networking', 'Monitoring', 'Security'],
    interests: ['cloud', 'systems', 'automation', 'performance'],
    strengths: ['reliability', 'automation', 'logic', 'ownership'],
    roadmap: ['Linux & networking', 'Git and shell scripting', 'Docker', 'CI/CD pipelines', 'AWS core services', 'Infrastructure patterns', 'Kubernetes', 'Monitoring, reliability & incident response'],
    projects: ['CI/CD deployment pipeline', 'Containerized microservice stack', 'Cloud monitoring dashboard'],
    companies: ['Quillstack Cloud', 'Velvetgrid Systems', 'Saltmarsh Software', 'Tallgrass Payments', 'Ferncrest Labs']
  },
  {
    id: 'qa', title: 'QA Automation Engineer', icon: '✓', category: 'Quality Engineering',
    summary: 'Protect product quality with automated tests, API checks and CI pipelines.',
    skills: ['JavaScript', 'Python', 'Unit Testing', 'Integration Testing', 'API Testing', 'API Clients', 'CI/CD', 'Performance Testing'],
    interests: ['quality', 'automation', 'problem-solving', 'products'],
    strengths: ['detail', 'analysis', 'reliability', 'communication'],
    roadmap: ['Testing fundamentals', 'Unit testing', 'Integration & API testing', 'Browser automation', 'Test design & reporting', 'Performance testing', 'CI integration', 'Build a complete automation framework'],
    projects: ['API regression suite', 'E2E web automation', 'Performance test dashboard'],
    companies: ['Copperline Studio', 'Saltmarsh Software', 'Brightmoor Consulting', 'Ferncrest Labs', 'Orbitwell Digital']
  },
  {
    id: 'data', title: 'Data Analyst', icon: '▥', category: 'Data',
    summary: 'Turn raw data into useful business insights and decision-ready dashboards.',
    skills: ['Spreadsheets', 'SQL', 'Python', 'Statistics', 'Data Cleaning', 'Visualization', 'BI Dashboards', 'Communication'],
    interests: ['data', 'business', 'analysis', 'research'],
    strengths: ['analysis', 'communication', 'detail', 'logic'],
    roadmap: ['Spreadsheet analysis', 'SQL', 'Statistics', 'Python / pandas', 'Data cleaning', 'Visualization', 'Dashboard storytelling', 'Portfolio case studies'],
    projects: ['Sales dashboard', 'Customer cohort analysis', 'Marketing performance report'],
    companies: ['Larkspur Data', 'Brightmoor Consulting', 'Emberfield Media', 'Pinewhistle AI', 'Tallgrass Payments']
  },
  {
    id: 'digital', title: 'Digital Marketing Specialist', icon: '↗', category: 'Marketing',
    summary: 'Grow brands through performance marketing, content, SEO and analytics.',
    skills: ['SEO', 'Search Ads', 'Social Ads', 'Analytics', 'Content Strategy', 'Email Marketing', 'CRO', 'Reporting'],
    interests: ['marketing', 'content', 'business', 'growth'],
    strengths: ['communication', 'creativity', 'analysis', 'strategy'],
    roadmap: ['Marketing fundamentals', 'SEO', 'Content & social strategy', 'Paid acquisition', 'Analytics & attribution', 'CRO', 'Reporting', 'Build 3 campaign case studies'],
    projects: ['SEO growth case study', 'Paid ads funnel', 'Marketing analytics dashboard'],
    companies: ['Emberfield Media', 'Orbitwell Digital', 'Copperline Studio', 'Brightmoor Consulting', 'Larkspur Data']
  }
];


const plans = [
  {
    id: 'free', name: 'Starter', price: 0, currency: 'USD', cadence: 'forever',
    badge: 'Free', description: 'Explore career matching and core planning tools.',
    features: ['Career path matching', 'Skills-gap snapshot', 'Basic resume feedback', 'Career roadmap preview']
  },
  {
    id: 'pro', name: 'CareerPilot Pro', price: 19, currency: 'USD', cadence: 'month',
    badge: 'Most Popular', description: 'Full career workspace for active job preparation.',
    features: ['Everything in Starter', 'Unlimited resume analysis', 'Mock interview coaching', 'Job application tracker', 'Readiness reporting']
  },
  {
    id: 'accelerator', name: 'Career Accelerator', price: 59, currency: 'USD', cadence: 'one-time',
    badge: 'Job-Ready Pack', description: 'A portfolio-focused upgrade for intensive career preparation.',
    features: ['Everything in Pro', 'Portfolio evidence checklist', 'Advanced interview practice', 'CV / profile readiness plan', 'Career readiness certificate']
  }
];

const readUsers = () => { try { return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8')); } catch { return []; } };
const writeUsers = (users) => fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
const readPayments = () => { try { return JSON.parse(fs.readFileSync(PAYMENTS_FILE, 'utf8')); } catch { return []; } };
const writePayments = (payments) => fs.writeFileSync(PAYMENTS_FILE, JSON.stringify(payments, null, 2));
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, createdAt: u.createdAt, progress: u.progress || {}, applicationCount: (u.applications || []).length, subscription: u.subscription || { planId: 'free', planName: 'Starter', status: 'active' } });

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}
function verifyPassword(password, salt, hash) {
  const candidate = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(hash, 'hex');
  return candidate.length === stored.length && crypto.timingSafeEqual(candidate, stored);
}
function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const userId = sessions.get(token);
  if (!userId) return res.status(401).json({ error: 'Authentication required' });
  const user = readUsers().find(u => u.id === userId);
  if (!user) return res.status(401).json({ error: 'Session expired' });
  req.user = user; req.token = token; next();
}

function optionalAuth(req, _res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const userId = sessions.get(token);
  if (userId) {
    const user = readUsers().find(u => u.id === userId);
    if (user) { req.user = user; req.token = token; }
  }
  next();
}

function calculateReadiness(user) {
  if (!user) return { score: 35, applicationCount: 0, interviewCount: 0, offerCount: 0, progress: {} };
  const progress = user.progress || {};
  const applications = user.applications || [];
  let score = 35;
  if (progress.careerMatch) score += 12;
  if (progress.skillsGapReviewed) score += 10;
  if (progress.resumeReviewed) score += 16;
  if (progress.interviewPractice) score += 14;
  if (applications.length >= 1) score += 6;
  if (applications.some(a => a.status === 'interview')) score += 5;
  if (applications.some(a => a.status === 'offer')) score += 2;
  return {
    score: Math.min(100, score),
    applicationCount: applications.length,
    interviewCount: applications.filter(a => a.status === 'interview').length,
    offerCount: applications.filter(a => a.status === 'offer').length,
    progress
  };
}

app.get('/api/roles', (_req, res) => res.json(roles));

app.post('/api/auth/register', (req, res) => {
  const { name = '', email = '', password = '' } = req.body || {};
  if (name.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8) {
    return res.status(400).json({ error: 'Enter a valid name, email and password of at least 8 characters.' });
  }
  const users = readUsers();
  if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) return res.status(409).json({ error: 'Email already registered.' });
  const { salt, hash } = hashPassword(password);
  const user = { id: crypto.randomUUID(), name: name.trim(), email: email.toLowerCase(), salt, hash, createdAt: new Date().toISOString(), progress: {}, applications: [] };
  users.push(user); writeUsers(users);
  const token = crypto.randomBytes(24).toString('hex'); sessions.set(token, user.id);
  res.status(201).json({ token, user: publicUser(user) });
});

app.post('/api/auth/login', (req, res) => {
  const { email = '', password = '' } = req.body || {};
  const user = readUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user || !verifyPassword(password, user.salt, user.hash)) return res.status(401).json({ error: 'Invalid email or password.' });
  const token = crypto.randomBytes(24).toString('hex'); sessions.set(token, user.id);
  res.json({ token, user: publicUser(user) });
});

app.get('/api/me', auth, (req, res) => res.json(publicUser(req.user)));
app.post('/api/auth/logout', auth, (req, res) => { sessions.delete(req.token); res.json({ ok: true }); });

app.post('/api/assessment', (req, res) => {
  const { skills = [], interests = [], strengths = [] } = req.body || {};
  const skillSet = skills.map(s => s.toLowerCase());
  const interestSet = interests.map(s => s.toLowerCase());
  const strengthSet = strengths.map(s => s.toLowerCase());
  const ranked = roles.map(role => {
    const skillHits = role.skills.filter(s => skillSet.some(x => s.toLowerCase().includes(x) || x.includes(s.toLowerCase()))).length;
    const interestHits = role.interests.filter(i => interestSet.includes(i)).length;
    const strengthHits = role.strengths.filter(s => strengthSet.includes(s)).length;
    const score = Math.min(98, 48 + skillHits * 6 + interestHits * 8 + strengthHits * 6);
    return { ...role, score, reason: `${interestHits} interest matches, ${strengthHits} strength matches and ${skillHits} relevant current skills.` };
  }).sort((a,b) => b.score - a.score).slice(0, 4);
  res.json(ranked);
});

app.post('/api/skills-gap', (req, res) => {
  const { roleId, currentSkills = [] } = req.body || {};
  const role = roles.find(r => r.id === roleId);
  if (!role) return res.status(404).json({ error: 'Role not found.' });
  const current = currentSkills.map(s => s.toLowerCase());
  const matched = role.skills.filter(skill => current.some(s => skill.toLowerCase().includes(s) || s.includes(skill.toLowerCase())));
  const missing = role.skills.filter(skill => !matched.includes(skill));
  const readiness = Math.round((matched.length / role.skills.length) * 100);
  res.json({ role, matched, missing, readiness });
});

app.post('/api/resume/analyze', (req, res) => {
  const text = String(req.body?.text || '');
  const roleId = req.body?.roleId || 'fullstack';
  const role = roles.find(r => r.id === roleId) || roles[1];
  if (text.trim().length < 80) return res.status(400).json({ error: 'Paste at least a short resume (80+ characters) for analysis.' });
  const lower = text.toLowerCase();
  const sections = ['experience', 'education', 'skills', 'projects'];
  const sectionHits = sections.filter(s => lower.includes(s));
  const keywordHits = role.skills.filter(s => lower.includes(s.toLowerCase()));
  const hasMetrics = /\b\d+(%|\+|k|m|x)?\b/i.test(text);
  const actionVerbs = ['built', 'developed', 'implemented', 'designed', 'improved', 'optimized', 'led', 'created', 'deployed'];
  const verbHits = actionVerbs.filter(v => lower.includes(v));
  let score = 35 + sectionHits.length * 8 + keywordHits.length * 4 + (hasMetrics ? 8 : 0) + Math.min(verbHits.length * 2, 8);
  score = Math.min(96, score);
  const suggestions = [];
  if (sectionHits.length < 4) suggestions.push('Use clear Experience, Projects, Skills and Education sections.');
  if (keywordHits.length < Math.ceil(role.skills.length / 2)) suggestions.push(`Add more role-relevant keywords such as ${role.skills.filter(s => !keywordHits.includes(s)).slice(0,4).join(', ')}.`);
  if (!hasMetrics) suggestions.push('Add measurable results such as performance gains, users served, time saved or conversion improvements.');
  if (verbHits.length < 3) suggestions.push('Start achievement bullets with stronger action verbs such as Built, Developed, Implemented or Optimized.');
  if (text.length > 6000) suggestions.push('Keep the resume concise and prioritize the most relevant experience.');
  res.json({ score, role: role.title, keywordHits, sectionHits, suggestions, verdict: score >= 80 ? 'Strong foundation' : score >= 65 ? 'Competitive with improvements' : 'Needs targeted improvement' });
});

app.get('/api/roadmap/:roleId', (req, res) => {
  const role = roles.find(r => r.id === req.params.roleId);
  if (!role) return res.status(404).json({ error: 'Role not found.' });
  res.json(role);
});

app.post('/api/interview/evaluate', (req, res) => {
  const answer = String(req.body?.answer || '').trim();
  const type = req.body?.type || 'behavioral';
  if (answer.length < 20) return res.json({ score: 35, feedback: ['Answer is too short. Add context, your actions and the result.'] });
  let score = 50;
  const feedback = [];
  if (answer.length > 120) score += 12; else feedback.push('Add more useful detail while staying concise.');
  if (/\b(result|improved|increased|reduced|saved|achieved|delivered)\b/i.test(answer)) score += 12; else feedback.push('Finish with a measurable or concrete result.');
  if (/\b(i|my|we)\b/i.test(answer)) score += 8;
  if (/\b(because|therefore|so that|trade-off|considered)\b/i.test(answer)) score += 8; else if (type === 'technical') feedback.push('Explain your reasoning and trade-offs, not only the final answer.');
  if (/\b\d+(%|x|k|m)?\b/i.test(answer)) score += 10; else feedback.push('Use a number or metric when possible.');
  score = Math.min(94, score);
  if (!feedback.length) feedback.push('Strong structure. Practice delivering the same answer clearly in 60–90 seconds.');
  res.json({ score, feedback });
});


app.post('/api/agent/guide', optionalAuth, (req, res) => {
  const message = String(req.body?.message || '').trim();
  if (message.length < 2) return res.status(400).json({ error: 'Ask the Career Guide Agent a question.' });

  const lower = message.toLowerCase();
  const readiness = calculateReadiness(req.user);
  const apps = req.user?.applications || [];
  const matchedRole = roles.find(role =>
    lower.includes(role.id) || lower.includes(role.title.toLowerCase()) ||
    role.skills.some(skill => lower.includes(skill.toLowerCase()))
  );
  const targetRole = matchedRole || roles.find(r => r.id === 'fullstack');

  let intent = 'next-step';
  if (/which role|career fit|career path|what role|choose.*career|best career|suit me/.test(lower)) intent = 'role-fit';
  else if (/resume|cv|ats|bullet|profile/.test(lower)) intent = 'resume';
  else if (/interview|hr question|technical question|behavioral|star answer/.test(lower)) intent = 'interview';
  else if (/application|apply|job tracker|follow.?up|offer|rejection/.test(lower)) intent = 'applications';
  else if (/skill|learn next|gap|technology|stack/.test(lower)) intent = 'skills';
  else if (/company|companies|employer|recruiter|hiring/.test(lower)) intent = 'company';
  else if (/7 day|week|roadmap|plan|what should i do|next step|guide me/.test(lower)) intent = 'plan';
  else if (/certificate|readiness proof|proof/.test(lower)) intent = 'proof';

  let title = 'Your next best career move';
  let answer = '';
  let steps = [];
  let cta = { label: 'Open Career Tools', target: '#career-tools' };

  if (intent === 'role-fit') {
    title = 'Start with evidence, not job-title guessing';
    answer = req.user
      ? `Your current CareerPilot readiness is ${readiness.score}%. Use Career Match first, then validate the top role with your existing skills and projects before committing to applications.`
      : 'Use Career Match to compare your interests, strengths and current skills. The strongest role is the one where your evidence and interests overlap—not simply the most popular title.';
    steps = ['Complete Career Match with your real current skills', 'Compare the top 2 roles in Skills Gap', 'Choose one primary role for your CV and portfolio', 'Keep one secondary role only if the skill overlap is high'];
    cta = { label: 'Check Career Fit', target: '#assessment' };
  } else if (intent === 'resume') {
    title = `Make your CV prove ${targetRole.title} value`;
    answer = readiness.progress?.resumeReviewed
      ? 'You have already reviewed your resume once. Your next improvement should be stronger proof: measurable outcomes, role-specific keywords and projects that show the skills an employer is screening for.'
      : 'Before applying at scale, run your CV through Resume Intelligence and align the top half of the page to one target role.';
    steps = [`Use ${targetRole.skills.slice(0,4).join(', ')} naturally where they are true`, 'Turn responsibility bullets into achievement bullets', 'Add numbers, scope, users, speed, revenue or time saved where possible', 'Put the most relevant projects above less relevant education/details'];
    cta = { label: 'Open Resume AI', target: '#career-tools' };
  } else if (intent === 'interview') {
    title = readiness.interviewCount ? `Prepare for your ${readiness.interviewCount} active interview${readiness.interviewCount>1?'s':''}` : 'Build interview confidence before the invite arrives';
    answer = readiness.interviewCount
      ? `You already have ${readiness.interviewCount} application${readiness.interviewCount>1?'s':''} at interview stage. Prioritize company-specific stories and role-specific technical practice now.`
      : 'Practice before you need it. Strong candidates usually have a small library of reusable stories for ownership, conflict, problem solving, impact and failure/learning.';
    steps = ['Prepare 5 STAR stories with concrete outcomes', `Review the core ${targetRole.title} skill list`, 'Practice a 60–90 second introduction', 'Research the company product, customers and recent priorities'];
    cta = { label: 'Practice Interview', target: '#career-tools' };
  } else if (intent === 'applications') {
    title = 'Run your job search like a pipeline';
    answer = req.user
      ? `You currently have ${readiness.applicationCount} tracked application${readiness.applicationCount===1?'':'s'}, ${readiness.interviewCount} in interview and ${readiness.offerCount} offer${readiness.offerCount===1?'':'s'}. Focus on quality applications and scheduled follow-ups rather than sending the same CV everywhere.`
      : 'Sign in to use the application tracker. Treat each opportunity as a pipeline item with a target role, tailored CV, follow-up date and interview notes.';
    steps = ['Save only roles that match your target direction', 'Tailor the CV to the job requirements before applying', 'Track application and follow-up status', 'Record interview questions so each interview improves the next one'];
    cta = { label: 'Open Job Tracker', target: '#job-tracker' };
  } else if (intent === 'skills') {
    title = `Prioritize the skills that unlock ${targetRole.title} roles`;
    answer = `For ${targetRole.title}, do not try to learn everything at once. Build depth around a small employable core, then prove it in a project.`;
    steps = [`Core focus: ${targetRole.skills.slice(0,4).join(', ')}`, `Next layer: ${targetRole.skills.slice(4,7).join(', ') || 'testing, deployment and collaboration'}`, `Build: ${targetRole.projects[0]}`, 'Add the project to GitHub and explain your technical decisions in the README'];
    cta = { label: 'Analyze Skill Gap', target: '#career-tools' };
  } else if (intent === 'company') {
    title = `Research employers for ${targetRole.title} opportunities`;
    answer = `Use company research to focus your applications. For ${targetRole.title}, the fictional CareerPilot practice employers include ${targetRole.companies.slice(0,5).join(', ')}. Compare their role requirements, products and interview patterns.`;
    steps = ['Read 5–10 recent role descriptions for recurring skills', 'Note repeated keywords and responsibilities', 'Research the company product and customer', 'Prepare a specific answer for “Why this company?”'];
    cta = { label: 'Explore Company Fit', target: '#company-fit' };
  } else if (intent === 'proof') {
    title = 'Use readiness proof as a planning artifact';
    answer = `Your CareerPilot readiness score is ${readiness.score}%. The platform certificate documents completed preparation milestones, but employers will still care most about your projects, experience, CV evidence and interview performance.`;
    steps = ['Complete role fit and skills-gap review', 'Finish resume and interview preparation', 'Track real application activity', 'Use the readiness certificate as supporting portfolio evidence—not as a replacement for experience'];
    cta = { label: 'View Readiness Proof', target: '#career-proof' };
  } else if (intent === 'plan') {
    title = 'A focused 7-day career sprint';
    const firstGap = !readiness.progress?.careerMatch ? 'Day 1: complete Career Match and choose one target role' : 'Day 1: confirm one primary target role and collect 5 matching job descriptions';
    const resumeDay = !readiness.progress?.resumeReviewed ? 'Day 3: tailor your CV and quantify at least 3 achievement bullets' : 'Day 3: create a stronger role-specific CV variant';
    steps = [firstGap, 'Day 2: run Skills Gap and pick the top 2 missing skills to prove', resumeDay, 'Day 4: improve one portfolio project and README', 'Day 5: practice 3 interview answers', 'Day 6: research 5 employers and tailor applications', 'Day 7: apply selectively and update your job tracker'];
    answer = `Your current readiness score is ${readiness.score}%. This plan prioritizes the next evidence employers need rather than adding random courses.`;
    cta = { label: 'Start With Career Match', target: '#assessment' };
  } else {
    title = 'I can guide your next career action';
    answer = `Your current readiness is ${readiness.score}%. Ask me about choosing a role, skill gaps, CV improvements, interviews, company research, applications or a 7-day plan.`;
    steps = ['Tell me the role you are targeting', 'Tell me the skills or projects you already have', 'Ask what to improve before applying', 'Use the suggested CareerPilot tool to complete that action'];
  }

  if (req.user) {
    const users = readUsers();
    const idx = users.findIndex(u => u.id === req.user.id);
    if (idx !== -1) {
      users[idx].progress = { ...(users[idx].progress || {}), agentGuided: true };
      writeUsers(users);
    }
  }

  res.json({
    intent, title, answer, steps, cta,
    context: {
      signedIn: Boolean(req.user),
      name: req.user?.name || null,
      readiness: readiness.score,
      applicationCount: readiness.applicationCount,
      interviewCount: readiness.interviewCount,
      targetRole: targetRole.title
    },
    note: 'Career Guide Agent provides planning guidance based on CareerPilot data. It does not guarantee jobs or submit applications on your behalf.'
  });
});

app.post('/api/progress', auth, (req, res) => {
  const { key, value } = req.body || {};
  if (!key) return res.status(400).json({ error: 'Progress key required.' });
  const users = readUsers();
  const idx = users.findIndex(u => u.id === req.user.id);
  users[idx].progress = { ...(users[idx].progress || {}), [key]: value };
  writeUsers(users);
  res.json({ progress: users[idx].progress });
});


const APPLICATION_STATUSES = ['saved', 'applied', 'interview', 'offer'];

app.get('/api/applications', auth, (req, res) => {
  const apps = (req.user.applications || []).slice().sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
  res.json(apps);
});

app.post('/api/applications', auth, (req, res) => {
  const { company = '', role = '', location = '', status = 'saved' } = req.body || {};
  if (company.trim().length < 2 || role.trim().length < 2) return res.status(400).json({ error: 'Enter both a company and role.' });
  if (!APPLICATION_STATUSES.includes(status)) return res.status(400).json({ error: 'Choose a valid application stage.' });
  const users = readUsers();
  const idx = users.findIndex(u => u.id === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'User not found.' });
  const now = new Date().toISOString();
  const application = {
    id: crypto.randomUUID(), company: company.trim(), role: role.trim(), location: location.trim(), status,
    createdAt: now, updatedAt: now
  };
  users[idx].applications = Array.isArray(users[idx].applications) ? users[idx].applications : [];
  users[idx].applications.push(application);
  writeUsers(users);
  res.status(201).json(application);
});

app.patch('/api/applications/:id', auth, (req, res) => {
  const { status } = req.body || {};
  if (!APPLICATION_STATUSES.includes(status)) return res.status(400).json({ error: 'Choose a valid application stage.' });
  const users = readUsers();
  const idx = users.findIndex(u => u.id === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'User not found.' });
  const apps = Array.isArray(users[idx].applications) ? users[idx].applications : [];
  const appIdx = apps.findIndex(a => a.id === req.params.id);
  if (appIdx === -1) return res.status(404).json({ error: 'Application not found.' });
  apps[appIdx] = { ...apps[appIdx], status, updatedAt: new Date().toISOString() };
  users[idx].applications = apps;
  writeUsers(users);
  res.json(apps[appIdx]);
});

app.delete('/api/applications/:id', auth, (req, res) => {
  const users = readUsers();
  const idx = users.findIndex(u => u.id === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'User not found.' });
  const apps = Array.isArray(users[idx].applications) ? users[idx].applications : [];
  const next = apps.filter(a => a.id !== req.params.id);
  if (next.length === apps.length) return res.status(404).json({ error: 'Application not found.' });
  users[idx].applications = next;
  writeUsers(users);
  res.json({ ok: true });
});

app.get('/api/readiness', auth, (req, res) => {
  res.json(calculateReadiness(req.user));
});


app.get('/api/plans', (_req, res) => res.json(plans));

app.get('/api/payments', auth, (req, res) => {
  const history = readPayments()
    .filter(p => p.userId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(history);
});

app.post('/api/payments/checkout', auth, (req, res) => {
  const { planId = '' } = req.body || {};
  const plan = plans.find(p => p.id === planId);
  if (!plan || plan.id === 'free') return res.status(400).json({ error: 'Choose a paid plan.' });
  const paymentMethod = 'Demo card ending 4242';

  // Portfolio demo only: nothing is charged and no payment details are collected.
  const payment = {
    id: `CP-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
    userId: req.user.id,
    planId: plan.id,
    planName: plan.name,
    amount: plan.price,
    currency: plan.currency,
    paymentMethod,
    status: 'paid-demo',
    createdAt: new Date().toISOString()
  };
  const payments = readPayments();
  payments.push(payment);
  writePayments(payments);

  const users = readUsers();
  const idx = users.findIndex(u => u.id === req.user.id);
  if (idx !== -1) {
    users[idx].subscription = {
      planId: plan.id,
      planName: plan.name,
      status: 'active-demo',
      purchasedAt: payment.createdAt,
      cadence: plan.cadence
    };
    writeUsers(users);
  }
  res.status(201).json({ payment, user: publicUser(users[idx] || req.user), demo: true });
});

app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.listen(PORT, () => console.log(`CareerPilot AI (portfolio demo by Sabahat Atta) running at http://localhost:${PORT}`));
