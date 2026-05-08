import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Activity, AlertTriangle, BarChart3, Fingerprint, KeyRound, Lock, Radar, Shield, UserPlus, Zap } from "lucide-react";
import { Area, AreaChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import "./style.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const PHRASE = "secure access with typeguard";

async function api(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || "Request failed");
  return json;
}

function Shell({ page, setPage, children }) {
  const isLoggedIn = localStorage.getItem("typeguard_user");

  useEffect(() => {
    if (
      (page === "dashboard" || page === "threats") &&
      !isLoggedIn
    ) {
      setPage("login");
    }
  }, [page, isLoggedIn, setPage]);

  const nav = [
    ["home", "Home", Shield],
    ["signup", "Enroll", UserPlus],
    ["login", "Login", KeyRound],

    ...(isLoggedIn
      ? [
          ["dashboard", "Dashboard", BarChart3],
          ["threats", "Threat Center", AlertTriangle],
        ]
      : []),
  ];

  return (
    <div className="app-shell">
      <div className="bg-orb orb-a" />
      <div className="bg-orb orb-b" />

      <header className="topbar">
        <button className="brand" onClick={() => setPage("home")}>
          <Fingerprint size={30} />
          <span>TYPEGUARD X</span>
        </button>

        <nav>
          {nav.map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setPage(id)}
              className={page === id ? "active" : ""}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </nav>

        {isLoggedIn && (
          <button
            className="btn secondary"
            onClick={() => {
              localStorage.removeItem("typeguard_user");
              setPage("login");
            }}
          >
            Logout
          </button>
        )}
      </header>

      <main>{children}</main>
    </div>
  );
}

function GlassCard({ children, className = "" }) { return <section className={`glass ${className}`}>{children}</section>; }
function CTA({ children, onClick, secondary=false, type="button" }) { return <button type={type} onClick={onClick} className={secondary?"btn secondary":"btn"}>{children}</button>; }

function Home({ setPage }) {
  const stats = [["99.9%","Detection Rate"],["<10ms","Response Time"],["24/7","Global Vigilance"],["500M+","Identities Secured"]];
  const features = [
    [Fingerprint,"Adaptive Behavioral DNA","Build a typing identity using speed, rhythm, delays and error patterns."],
    [Radar,"Risk Scoring","Compare every login attempt against the user’s stored typing profile."],
    [AlertTriangle,"Threat Center","Monitor suspicious attempts, blocked logins and high-risk sessions."],
    [Zap,"Intruder Simulation","Demo a realistic attacker mismatch and access denied flow."],
  ];
  return <>
    <section className="hero">
      <div className="hero-text">
        <p className="eyebrow">Adaptive Behavioral Identity Engine</p>
        <h1>Security that recognizes <span>how you type.</span></h1>
        <p className="hero-copy">TYPEGUARD X adds keystroke biometric verification over traditional password login, generating a risk score from typing behavior.</p>
        <div className="actions"><CTA onClick={() => setPage("signup")}>Get Started</CTA><CTA secondary onClick={() => setPage("login")}>View Demo</CTA></div>
      </div>
      <GlassCard className="hero-panel">
        <div className="scan-ring"><Fingerprint size={72}/></div>
        <div className="terminal">
          <p><span>AUTH_ENGINE</span> ONLINE</p><p><span>DNA_CAPTURE</span> ACTIVE</p><p><span>RISK_MODEL</span> READY</p>
        </div>
      </GlassCard>
    </section>
    <section className="stats">{stats.map(([n,l])=><GlassCard key={l}><h3>{n}</h3><p>{l}</p></GlassCard>)}</section>
    <section className="feature-grid">{features.map(([Icon,t,d])=><GlassCard key={t}><Icon className="feature-icon"/><h3>{t}</h3><p>{d}</p></GlassCard>)}</section>
  </>;
}

function useTypingCapture() {
  const [typedText, setTypedText] = useState("");
  const [start, setStart] = useState(null);
  const [end, setEnd] = useState(null);
  const [backspaces, setBackspaces] = useState(0);
  const metrics = useMemo(() => {
    const s = start || Date.now()/1000;
    const e = end || Date.now()/1000;
    const elapsed = Math.max(e - s, 1);
    const chars = typedText.length;
    const wpm = chars ? Math.round(((chars/5)/(elapsed/60))*10)/10 : 0;
    const avg_delay = chars ? Math.round((elapsed/chars)*10000)/10000 : 0;
    const error_rate = chars ? Math.round((backspaces/(chars+backspaces))*100) : 0;
    return { wpm, avg_delay, error_rate, start_time: s, end_time: e };
  }, [typedText, start, end, backspaces]);
  function onChange(e){ if(!start) setStart(Date.now()/1000); setTypedText(e.target.value); setEnd(Date.now()/1000); }
  function onKeyDown(e){ if(e.key === "Backspace") setBackspaces(b=>b+1); }
  return { typedText, setTypedText, metrics, onChange, onKeyDown };
}

function TypingBox({ capture }) {
  return <div className="typing-box">
    <p className="phrase">Type phrase: <b>{PHRASE}</b></p>
    <textarea value={capture.typedText} onChange={capture.onChange} onKeyDown={capture.onKeyDown} placeholder="Start typing the verification phrase..." />
    <div className="mini-metrics"><span>WPM: {capture.metrics.wpm}</span><span>Delay: {capture.metrics.avg_delay}s</span><span>Error: {capture.metrics.error_rate}%</span></div>
  </div>
}

function Signup({ setPage }) {
  const cap = useTypingCapture();
  const [form, setForm] = useState({ username:"", password:"", mode:"relaxed" });
  const [msg, setMsg] = useState(null);
  async function submit(e){
    e.preventDefault(); setMsg({type:"info", text:"Creating behavioral profile..."});
    try {
      const res = await api("/api/signup", {method:"POST", body: JSON.stringify({...form, typed_text: cap.typedText, start_time: cap.metrics.start_time, end_time: cap.metrics.end_time})});
      setMsg({type:"success", text: res.message}); setTimeout(()=>setPage("login"), 900);
    } catch(err){ setMsg({type:"error", text: err.message}); }
  }
  return <section className="auth-layout">
    <div><p className="eyebrow">STEP 02 / 04</p><h1>Typing DNA Enrollment</h1><p>Create your behavioral biometric profile using a verified typing sample.</p></div>
    <GlassCard className="auth-card"><form onSubmit={submit}>
      <label>Username<input required value={form.username} onChange={e=>setForm({...form, username:e.target.value})}/></label>
      <label>Password<input required type="password" value={form.password} onChange={e=>setForm({...form, password:e.target.value})}/></label>
      <label>Mode<select value={form.mode} onChange={e=>setForm({...form, mode:e.target.value})}><option value="strict">Strict</option><option value="relaxed">Relaxed</option><option value="temporary">Temporary</option></select></label>
      <TypingBox capture={cap}/><CTA type="submit">Create Profile</CTA>{msg && <p className={`message ${msg.type}`}>{msg.text}</p>}
    </form></GlassCard>
  </section>
}

function Login({ setPage }) {
  const cap = useTypingCapture();
  const [form, setForm] = useState({ username:"", password:"" });
  const [result, setResult] = useState(null);
  async function submit(e){
    e.preventDefault(); setResult({message:"Running behavioral analysis..."});
    try {
      const res = await api("/api/login", {method:"POST", body: JSON.stringify({...form, typed_text: cap.typedText, start_time: cap.metrics.start_time, end_time: cap.metrics.end_time})});
      setResult(res);

if (res.success) {
  localStorage.setItem(
    "typeguard_user",
    JSON.stringify({
      username: form.username,
      score: res.score,
      status: res.status,
    })
  );

  setTimeout(() => setPage("dashboard"), 800);
}
    } catch(err){ setResult({success:false, risk_level:"HIGH", score:0, message:err.message}); }
  }
  return <section className="auth-layout"><div><p className="eyebrow">Secure Access</p><h1>Authenticate with your typing rhythm.</h1><p>Password + behavioral biometrics create a stronger login signal.</p></div>
    <GlassCard className="auth-card"><form onSubmit={submit}>
      <label>Username<input required value={form.username} onChange={e=>setForm({...form, username:e.target.value})}/></label>
      <label>Password<input required type="password" value={form.password} onChange={e=>setForm({...form, password:e.target.value})}/></label>
      <TypingBox capture={cap}/><CTA type="submit">Authenticate</CTA>
      {result && <div className={`result ${result.risk_level || ""}`}><h3>{result.score ?? "--"}%</h3><p>{result.status || "Analyzing"}</p><small>{result.message}</small></div>}
    </form></GlassCard></section>
}

function Dashboard() {
  const [data, setData] = useState(null);
  useEffect(()=>{ api("/api/dashboard").then(setData).catch(()=>setData(null)); }, []);
  const history = (data?.risk_history || [90,88,94,91,93]).map((v,i)=>({name:`#${i+1}`, score:v}));
  return <section><div className="page-head"><p className="eyebrow">Command Center</p><h1>Security Overview</h1></div>
    <div className="stats"><GlassCard><h3>{data?.summary?.trust_score ?? 92}%</h3><p>Trust Score</p></GlassCard><GlassCard><h3>{data?.summary?.users ?? 1}</h3><p>Enrolled Users</p></GlassCard><GlassCard><h3>{data?.summary?.high_risk_attempts ?? 0}</h3><p>High Risk</p></GlassCard></div>
    <div className="dashboard-grid"><GlassCard className="chart"><h2>Risk Score Trend</h2><ResponsiveContainer width="100%" height={260}><AreaChart data={history}><defs><linearGradient id="risk" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#00d4ff" stopOpacity={0.6}/><stop offset="95%" stopColor="#00d4ff" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="#223"/><XAxis dataKey="name" stroke="#94a3b8"/><YAxis stroke="#94a3b8"/><Tooltip/><Area type="monotone" dataKey="score" stroke="#00d4ff" fill="url(#risk)"/></AreaChart></ResponsiveContainer></GlassCard>
    <GlassCard><h2>Typing DNA</h2><div className="dna-list"><p>Rhythm Stability <b>High</b></p><p>Error Signature <b>Low</b></p><p>Cadence Profile <b>Consistent</b></p><p>Adaptive Confidence <b>91%</b></p></div></GlassCard></div>
  </section>
}

function Threats() {
  const [threats, setThreats] = useState([]); const [sim, setSim] = useState(null);
  useEffect(()=>{ api("/api/threats").then(r=>setThreats(r.threats||[])).catch(()=>{}); }, [sim]);
  async function simulate(){ const r = await api("/api/simulate-attack", {method:"POST"}); setSim(r); }
  const trend = [88,85,61,40,18].map((score,i)=>({name:i+1, score}));
  return <section><div className="page-head"><p className="eyebrow">Threat Detection Center</p><h1>Intruder Monitoring</h1></div>
  <div className="dashboard-grid"><GlassCard><h2>Attack Simulation</h2><p>Trigger a demo mismatch to show access denied behaviour.</p><CTA onClick={simulate}>Simulate Attack</CTA>{sim && <div className="result HIGH"><h3>{sim.score}%</h3><p>{sim.status}</p><small>{sim.message}</small></div>}</GlassCard>
  <GlassCard className="chart"><h2>Mismatch Spike</h2><ResponsiveContainer width="100%" height={240}><LineChart data={trend}><CartesianGrid strokeDasharray="3 3" stroke="#223"/><XAxis dataKey="name" stroke="#94a3b8"/><YAxis stroke="#94a3b8"/><Tooltip/><Line type="monotone" dataKey="score" stroke="#ff4d6d" strokeWidth={3}/></LineChart></ResponsiveContainer></GlassCard></div>
  <div className="threat-list">{threats.map((t,i)=><GlassCard key={t.id || i} className="threat"><AlertTriangle/><div><b>{t.username}</b><p>{t.message}</p></div><span>{t.risk_level}</span></GlassCard>)}</div></section>
}

function App(){ const [page,setPage] = useState("home"); const pages = {home:<Home setPage={setPage}/>, signup:<Signup setPage={setPage}/>, login:<Login setPage={setPage}/>, dashboard:<Dashboard/>, threats:<Threats/>}; return <Shell page={page} setPage={setPage}>{pages[page]}</Shell> }

createRoot(document.getElementById("root")).render(<App />);
