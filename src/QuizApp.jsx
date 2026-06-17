import { useState, useEffect, useCallback } from "react";

// ── helpers ──────────────────────────────────────────────────────────────────
const STORAGE_KEY = "quizapp_state";

function decode(str) {
  const txt = document.createElement("textarea");
  txt.innerHTML = str;
  return txt.value;
}

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function clearState() {
  localStorage.removeItem(STORAGE_KEY);
}

// ── constants ─────────────────────────────────────────────────────────────────
const CATEGORIES = [
  { id: "", label: "Semua Kategori" },
  { id: "9", label: "Pengetahuan Umum" },
  { id: "10", label: "Hiburan: Buku" },
  { id: "11", label: "Hiburan: Film" },
  { id: "12", label: "Hiburan: Musik" },
  { id: "15", label: "Hiburan: Video Game" },
  { id: "17", label: "Sains & Alam" },
  { id: "18", label: "Sains: Komputer" },
  { id: "19", label: "Sains: Matematika" },
  { id: "20", label: "Mitologi" },
  { id: "21", label: "Olahraga" },
  { id: "22", label: "Geografi" },
  { id: "23", label: "Sejarah" },
];

const DIFFICULTIES = [
  { id: "", label: "Semua Tingkat" },
  { id: "easy", label: "Mudah" },
  { id: "medium", label: "Sedang" },
  { id: "hard", label: "Sulit" },
];

// ── CSS ───────────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg:        #0B0F1A;
    --surface:   #141926;
    --card:      #1C2333;
    --border:    #2A3347;
    --indigo:    #6366F1;
    --indigo2:   #818CF8;
    --emerald:   #10B981;
    --rose:      #F43F5E;
    --amber:     #F59E0B;
    --text:      #F1F5F9;
    --muted:     #94A3B8;
    --radius:    16px;
    --radius-sm: 10px;
  }

  body {
    font-family: 'Plus Jakarta Sans', sans-serif;
    background: var(--bg);
    color: var(--text);
    min-height: 100vh;
  }

  /* ── Layout ── */
  .app-wrap {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px 16px;
    background:
      radial-gradient(ellipse 60% 40% at 70% 10%, rgba(99,102,241,.18) 0%, transparent 60%),
      radial-gradient(ellipse 50% 50% at 10% 90%, rgba(16,185,129,.10) 0%, transparent 60%),
      var(--bg);
  }

  .panel {
    width: 100%;
    max-width: 520px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 24px;
    padding: 36px 32px;
    box-shadow: 0 24px 64px rgba(0,0,0,.5);
  }

  /* ── Logo / Branding ── */
  .logo-row {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 28px;
  }
  .logo-icon {
    width: 38px; height: 38px;
    background: linear-gradient(135deg, var(--indigo), var(--indigo2));
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    font-size: 18px;
  }
  .logo-text {
    font-weight: 800;
    font-size: 18px;
    letter-spacing: -.3px;
  }
  .logo-text span { color: var(--indigo2); }

  /* ── Typography ── */
  h1 { font-size: 26px; font-weight: 800; letter-spacing: -.4px; line-height: 1.2; margin-bottom: 6px; }
  h2 { font-size: 20px; font-weight: 700; margin-bottom: 4px; }
  .subtitle { color: var(--muted); font-size: 14px; margin-bottom: 28px; }

  /* ── Form ── */
  .field { margin-bottom: 16px; }
  .field label { display: block; font-size: 13px; font-weight: 600; color: var(--muted); text-transform: uppercase; letter-spacing: .6px; margin-bottom: 7px; }
  .field input, .field select {
    width: 100%;
    background: var(--card);
    border: 1.5px solid var(--border);
    border-radius: var(--radius-sm);
    color: var(--text);
    font-family: inherit;
    font-size: 15px;
    padding: 11px 14px;
    outline: none;
    transition: border-color .2s;
    appearance: none;
  }
  .field input:focus, .field select:focus { border-color: var(--indigo); }
  .field input::placeholder { color: var(--muted); }

  .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

  /* ── Buttons ── */
  .btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    font-family: inherit; font-size: 15px; font-weight: 700;
    border: none; cursor: pointer; border-radius: var(--radius-sm);
    padding: 12px 20px; transition: all .18s; width: 100%;
  }
  .btn-primary {
    background: linear-gradient(135deg, var(--indigo), var(--indigo2));
    color: #fff;
    box-shadow: 0 4px 16px rgba(99,102,241,.35);
  }
  .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 6px 24px rgba(99,102,241,.5); }
  .btn-primary:active { transform: translateY(0); }
  .btn-ghost {
    background: var(--card);
    color: var(--muted);
    border: 1.5px solid var(--border);
  }
  .btn-ghost:hover { color: var(--text); border-color: var(--indigo); }
  .btn-danger {
    background: rgba(244,63,94,.15);
    color: var(--rose);
    border: 1.5px solid rgba(244,63,94,.3);
  }
  .btn-danger:hover { background: rgba(244,63,94,.25); }

  /* ── Resume banner ── */
  .resume-banner {
    background: rgba(99,102,241,.12);
    border: 1.5px solid rgba(99,102,241,.3);
    border-radius: var(--radius-sm);
    padding: 14px 16px;
    margin-bottom: 20px;
    display: flex; align-items: flex-start; gap: 12px;
  }
  .resume-banner .icon { font-size: 20px; flex-shrink: 0; margin-top: 1px; }
  .resume-banner p { font-size: 13px; color: var(--muted); line-height: 1.5; }
  .resume-banner p strong { color: var(--indigo2); display: block; margin-bottom: 2px; }
  .resume-btns { display: flex; gap: 8px; margin-top: 10px; }
  .resume-btns .btn { width: auto; padding: 8px 14px; font-size: 13px; }

  /* ── Progress bar ── */
  .progress-row {
    display: flex; justify-content: space-between; align-items: center;
    margin-bottom: 8px;
  }
  .progress-label { font-size: 13px; font-weight: 600; color: var(--muted); }
  .progress-track {
    height: 5px; background: var(--card); border-radius: 99px;
    overflow: hidden; margin-bottom: 24px;
  }
  .progress-fill {
    height: 100%;
    background: linear-gradient(90deg, var(--indigo), var(--indigo2));
    border-radius: 99px;
    transition: width .4s ease;
  }

  /* ── Timer ── */
  .timer-ring {
    display: flex; flex-direction: column; align-items: center;
    margin-bottom: 24px;
  }
  .timer-circle {
    position: relative; width: 90px; height: 90px;
  }
  .timer-circle svg { transform: rotate(-90deg); }
  .timer-circle .track { fill: none; stroke: var(--card); stroke-width: 6; }
  .timer-circle .fill  { fill: none; stroke-width: 6; stroke-linecap: round; transition: stroke-dashoffset .9s linear, stroke .4s; }
  .timer-num {
    position: absolute; inset: 0;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    font-family: 'JetBrains Mono', monospace;
    font-size: 20px; font-weight: 600;
    line-height: 1;
  }
  .timer-num small { font-size: 10px; color: var(--muted); font-family: inherit; margin-top: 2px; }

  /* ── Stats strip ── */
  .stats-strip {
    display: flex; gap: 10px; margin-bottom: 24px;
  }
  .stat-pill {
    flex: 1; background: var(--card); border: 1.5px solid var(--border);
    border-radius: var(--radius-sm); padding: 10px 12px; text-align: center;
  }
  .stat-pill .val { font-size: 20px; font-weight: 800; }
  .stat-pill .lbl { font-size: 11px; color: var(--muted); margin-top: 2px; }
  .stat-pill.indigo .val { color: var(--indigo2); }
  .stat-pill.emerald .val { color: var(--emerald); }
  .stat-pill.rose .val { color: var(--rose); }

  /* ── Question card ── */
  .q-meta { font-size: 12px; color: var(--muted); margin-bottom: 12px; display: flex; gap: 8px; }
  .badge {
    display: inline-block; padding: 3px 9px; border-radius: 99px;
    font-size: 11px; font-weight: 700; letter-spacing: .3px;
    text-transform: uppercase;
  }
  .badge-easy   { background: rgba(16,185,129,.15); color: var(--emerald); }
  .badge-medium { background: rgba(245,158,11,.15);  color: var(--amber); }
  .badge-hard   { background: rgba(244,63,94,.15);   color: var(--rose); }
  .badge-cat    { background: rgba(99,102,241,.15);  color: var(--indigo2); }

  .q-text {
    font-size: 17px; font-weight: 600; line-height: 1.55;
    margin-bottom: 22px; color: var(--text);
  }

  /* ── Options ── */
  .options { display: flex; flex-direction: column; gap: 10px; }
  .option {
    background: var(--card);
    border: 1.5px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 13px 16px;
    cursor: pointer;
    font-size: 15px; font-weight: 500;
    color: var(--text);
    display: flex; align-items: center; gap: 12px;
    transition: all .15s;
    text-align: left;
  }
  .option:hover:not(:disabled) { border-color: var(--indigo); background: rgba(99,102,241,.08); }
  .option .opt-letter {
    width: 28px; height: 28px; border-radius: 8px; flex-shrink: 0;
    background: var(--border);
    display: flex; align-items: center; justify-content: center;
    font-size: 12px; font-weight: 700; font-family: 'JetBrains Mono', monospace;
    transition: all .15s;
  }
  .option.correct { border-color: var(--emerald); background: rgba(16,185,129,.12); }
  .option.correct .opt-letter { background: var(--emerald); color: #fff; }
  .option.wrong   { border-color: var(--rose);    background: rgba(244,63,94,.12); }
  .option.wrong .opt-letter   { background: var(--rose);    color: #fff; }
  .option:disabled { cursor: default; }

  /* ── Results ── */
  .result-hero {
    text-align: center; padding: 8px 0 24px;
  }
  .result-emoji { font-size: 56px; margin-bottom: 12px; }
  .score-big {
    font-size: 52px; font-weight: 800;
    background: linear-gradient(135deg, var(--indigo2), var(--emerald));
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    line-height: 1;
  }
  .score-denom { font-size: 22px; color: var(--muted); font-weight: 600; }
  .result-label { font-size: 18px; font-weight: 700; margin-top: 6px; }
  .result-sub   { font-size: 13px; color: var(--muted); margin-top: 4px; }
  .divider { border: none; border-top: 1.5px solid var(--border); margin: 24px 0; }
  .btn-row { display: flex; gap: 10px; margin-top: 20px; }
  .btn-row .btn { flex: 1; }

  /* ── Loading / Error ── */
  .loading-wrap { text-align: center; padding: 24px 0; }
  .spinner {
    width: 38px; height: 38px;
    border: 3.5px solid var(--border);
    border-top-color: var(--indigo);
    border-radius: 50%;
    animation: spin .7s linear infinite;
    margin: 0 auto 14px;
  }
  @keyframes spin { to { transform: rotate(360deg); } }
  .error-box {
    background: rgba(244,63,94,.1); border: 1.5px solid rgba(244,63,94,.3);
    border-radius: var(--radius-sm); padding: 14px; margin-top: 16px;
    font-size: 14px; color: var(--rose); text-align: center;
  }

  @media (max-width: 480px) {
    .panel { padding: 28px 20px; }
    h1 { font-size: 22px; }
  }
`;

// ══════════════════════════════════════════════════════════════════════════════
export default function QuizApp() {
  const [screen, setScreen] = useState("login"); // login | setup | loading | quiz | result
  const [user, setUser] = useState({ name: "", pass: "" });
  const [loginErr, setLoginErr] = useState("");
  const [loggedUser, setLoggedUser] = useState(null);

  // setup
  const [setup, setSetup] = useState({ amount: 10, category: "", difficulty: "", minutes: 5 });

  // quiz state
  const [questions, setQuestions]   = useState([]);
  const [current, setCurrent]       = useState(0);
  const [answers, setAnswers]       = useState([]);   // { chosen, correct }[]
  const [options, setOptions]       = useState([]);   // shuffled for current q
  const [chosen, setChosen]         = useState(null);
  const [timeLeft, setTimeLeft]     = useState(0);
  const [totalTime, setTotalTime]   = useState(0);
  const [loadError, setLoadError]   = useState("");

  const [savedState, setSavedState] = useState(null);

  // ── on mount: check resume ──────────────────────────────────────────────────
  useEffect(() => {
    const s = loadState();
    if (s) setSavedState(s);
  }, []);

  // ── inject CSS ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const el = document.createElement("style");
    el.textContent = css;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);

  // ── timer ───────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (screen !== "quiz" || chosen !== null) return;
    if (timeLeft <= 0) { finishQuiz(); return; }
    const id = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(id);
  });

  // ── persist on quiz screen ──────────────────────────────────────────────────
  useEffect(() => {
    if (screen === "quiz") {
      saveState({ loggedUser, setup, questions, current, answers, timeLeft, totalTime });
    }
  }, [screen, current, answers, timeLeft]);

  // ── shuffle options when question changes ───────────────────────────────────
  useEffect(() => {
    if (screen === "quiz" && questions[current]) {
      const q = questions[current];
      setOptions(shuffle([q.correct_answer, ...q.incorrect_answers]));
      setChosen(null);
    }
  }, [current, screen]);

  // ── helpers ─────────────────────────────────────────────────────────────────
  const finishQuiz = useCallback(() => {
    clearState();
    setScreen("result");
  }, []);

  function handleLogin() {
    if (!user.name.trim()) { setLoginErr("Nama tidak boleh kosong."); return; }
    if (!user.pass.trim()) { setLoginErr("Kata sandi tidak boleh kosong."); return; }
    setLoggedUser(user.name.trim());
    setLoginErr("");
    setScreen("setup");
  }

  async function startQuiz() {
    setLoadError("");
    setScreen("loading");
    let url = `https://opentdb.com/api.php?amount=${setup.amount}&type=multiple`;
    if (setup.category)   url += `&category=${setup.category}`;
    if (setup.difficulty) url += `&difficulty=${setup.difficulty}`;
    try {
      const res  = await fetch(url);
      const data = await res.json();
      if (data.response_code !== 0 || !data.results?.length) {
        setLoadError("Tidak cukup soal untuk pengaturan ini. Coba ubah kategori atau tingkat.");
        setScreen("setup"); return;
      }
      const secs = setup.minutes * 60;
      setQuestions(data.results);
      setCurrent(0);
      setAnswers([]);
      setChosen(null);
      setTimeLeft(secs);
      setTotalTime(secs);
      setScreen("quiz");
    } catch {
      setLoadError("Gagal mengambil soal. Periksa koneksi internet.");
      setScreen("setup");
    }
  }

  function resumeQuiz() {
    const s = savedState;
    setLoggedUser(s.loggedUser);
    setSetup(s.setup);
    setQuestions(s.questions);
    setCurrent(s.current);
    setAnswers(s.answers);
    setTimeLeft(s.timeLeft);
    setTotalTime(s.totalTime);
    setSavedState(null);
    setScreen("quiz");
  }

  function dismissResume() {
    clearState();
    setSavedState(null);
  }

  function handleAnswer(opt) {
    if (chosen) return;
    setChosen(opt);
    const correct = questions[current].correct_answer;
    const newAnswers = [...answers, { chosen: opt, correct }];
    setAnswers(newAnswers);
    setTimeout(() => {
      if (current + 1 >= questions.length) finishQuiz();
      else setCurrent(c => c + 1);
    }, 900);
  }

  function restartToSetup() {
    clearState();
    setQuestions([]); setAnswers([]); setCurrent(0);
    setChosen(null); setTimeLeft(0);
    setScreen("setup");
  }

  // ── derived ─────────────────────────────────────────────────────────────────
  const correctCount  = answers.filter(a => a.chosen === a.correct).length;
  const wrongCount    = answers.filter(a => a.chosen !== a.correct).length;
  const answeredCount = answers.length;
  const pct           = questions.length ? Math.round((current / questions.length) * 100) : 0;

  function timerColor() {
    const ratio = timeLeft / totalTime;
    if (ratio > .4) return "var(--indigo2)";
    if (ratio > .2) return "var(--amber)";
    return "var(--rose)";
  }

  function timerDash() {
    const r = 36, circ = 2 * Math.PI * r;
    const offset = circ * (1 - timeLeft / totalTime);
    return { circ, offset };
  }

  function resultEmoji() {
    const r = correctCount / questions.length;
    if (r >= .9) return "🏆";
    if (r >= .7) return "🎉";
    if (r >= .5) return "👍";
    return "💪";
  }

  function resultLabel() {
    const r = correctCount / questions.length;
    if (r >= .9) return "Luar Biasa!";
    if (r >= .7) return "Bagus Sekali!";
    if (r >= .5) return "Cukup Baik!";
    return "Tetap Semangat!";
  }

  const LETTERS = ["A", "B", "C", "D"];

  // ── screens ──────────────────────────────────────────────────────────────────

  // LOGIN
  if (screen === "login") return (
    <div className="app-wrap">
      <div className="panel">
        <div className="logo-row">
          <div className="logo-icon">🧠</div>
          <div className="logo-text">Kuis<span>Pintar</span></div>
        </div>

        {savedState && (
          <div className="resume-banner">
            <span className="icon">💾</span>
            <div>
              <p><strong>Sesi kuis ditemukan!</strong>
                Soal {savedState.current + 1}/{savedState.questions.length} — sisa waktu {Math.floor(savedState.timeLeft / 60)}:{String(savedState.timeLeft % 60).padStart(2, "0")}
              </p>
              <div className="resume-btns">
                <button className="btn btn-primary" style={{fontSize:12,padding:"7px 12px"}} onClick={resumeQuiz}>Lanjutkan</button>
                <button className="btn btn-ghost"  style={{fontSize:12,padding:"7px 12px"}} onClick={dismissResume}>Abaikan</button>
              </div>
            </div>
          </div>
        )}

        <h1>Masuk ke Akun</h1>
        <p className="subtitle">Mulai tantang dirimu dengan kuis seru!</p>

        <div className="field">
          <label>Nama Pengguna</label>
          <input placeholder="Contoh: Budi" value={user.name}
            onChange={e => setUser({ ...user, name: e.target.value })}
            onKeyDown={e => e.key === "Enter" && handleLogin()} />
        </div>
        <div className="field" style={{marginBottom:20}}>
          <label>Kata Sandi</label>
          <input type="password" placeholder="••••••••" value={user.pass}
            onChange={e => setUser({ ...user, pass: e.target.value })}
            onKeyDown={e => e.key === "Enter" && handleLogin()} />
        </div>

        {loginErr && <div className="error-box" style={{marginBottom:14}}>{loginErr}</div>}

        <button className="btn btn-primary" onClick={handleLogin}>
          Masuk & Mulai →
        </button>
      </div>
    </div>
  );

  // SETUP
  if (screen === "setup") return (
    <div className="app-wrap">
      <div className="panel">
        <div className="logo-row">
          <div className="logo-icon">🧠</div>
          <div className="logo-text">Kuis<span>Pintar</span></div>
        </div>
        <h1>Atur Kuis</h1>
        <p className="subtitle">Halo, <strong style={{color:"var(--indigo2)"}}>{loggedUser}</strong>! Sesuaikan kuis sesuai keinginanmu.</p>

        <div className="row-2">
          <div className="field">
            <label>Jumlah Soal</label>
            <input type="number" min={1} max={50} value={setup.amount}
              onChange={e => setSetup({ ...setup, amount: +e.target.value })} />
          </div>
          <div className="field">
            <label>Waktu (menit)</label>
            <input type="number" min={1} max={60} value={setup.minutes}
              onChange={e => setSetup({ ...setup, minutes: +e.target.value })} />
          </div>
        </div>

        <div className="field">
          <label>Kategori</label>
          <select value={setup.category} onChange={e => setSetup({ ...setup, category: e.target.value })}>
            {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>

        <div className="field" style={{marginBottom:24}}>
          <label>Tingkat Kesulitan</label>
          <select value={setup.difficulty} onChange={e => setSetup({ ...setup, difficulty: e.target.value })}>
            {DIFFICULTIES.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
          </select>
        </div>

        {loadError && <div className="error-box" style={{marginBottom:16}}>{loadError}</div>}

        <button className="btn btn-primary" onClick={startQuiz}>
          Mulai Kuis 🚀
        </button>
      </div>
    </div>
  );

  // LOADING
  if (screen === "loading") return (
    <div className="app-wrap">
      <div className="panel">
        <div className="loading-wrap">
          <div className="spinner" />
          <p style={{color:"var(--muted)",fontSize:14}}>Mengambil soal dari OpenTDB…</p>
        </div>
      </div>
    </div>
  );

  // QUIZ
  if (screen === "quiz" && questions[current]) {
    const q = questions[current];
    const { circ, offset } = timerDash();
    const diffLabel = { easy:"Mudah", medium:"Sedang", hard:"Sulit" }[q.difficulty] || q.difficulty;
    const diffClass = `badge badge-${q.difficulty}`;

    return (
      <div className="app-wrap">
        <div className="panel">
          {/* stats strip */}
          <div className="stats-strip">
            <div className="stat-pill indigo">
              <div className="val">{questions.length}</div>
              <div className="lbl">Total Soal</div>
            </div>
            <div className="stat-pill">
              <div className="val">{answeredCount}</div>
              <div className="lbl">Dikerjakan</div>
            </div>
            <div className="stat-pill emerald">
              <div className="val">{correctCount}</div>
              <div className="lbl">Benar</div>
            </div>
            <div className="stat-pill rose">
              <div className="val">{wrongCount}</div>
              <div className="lbl">Salah</div>
            </div>
          </div>

          {/* progress */}
          <div className="progress-row">
            <span className="progress-label">Soal {current + 1} / {questions.length}</span>
            <span className="progress-label">{pct}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{width: pct + "%"}} />
          </div>

          {/* timer */}
          <div className="timer-ring">
            <div className="timer-circle">
              <svg width="90" height="90" viewBox="0 0 90 90">
                <circle className="track" cx="45" cy="45" r="36" />
                <circle className="fill" cx="45" cy="45" r="36"
                  stroke={timerColor()}
                  strokeDasharray={circ}
                  strokeDashoffset={offset}
                />
              </svg>
              <div className="timer-num">
                {String(Math.floor(timeLeft / 60)).padStart(2, "0")}:{String(timeLeft % 60).padStart(2, "0")}
                <small>sisa waktu</small>
              </div>
            </div>
          </div>

          {/* question */}
          <div className="q-meta">
            <span className={diffClass}>{diffLabel}</span>
            <span className="badge badge-cat">{decode(q.category)}</span>
          </div>
          <p className="q-text">{decode(q.question)}</p>

          {/* options */}
          <div className="options">
            {options.map((opt, i) => {
              let cls = "option";
              if (chosen) {
                if (opt === q.correct_answer) cls += " correct";
                else if (opt === chosen && opt !== q.correct_answer) cls += " wrong";
              }
              return (
                <button key={i} className={cls} disabled={!!chosen}
                  onClick={() => handleAnswer(opt)}>
                  <span className="opt-letter">{LETTERS[i]}</span>
                  {decode(opt)}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // RESULT
  if (screen === "result") return (
    <div className="app-wrap">
      <div className="panel">
        <div className="logo-row">
          <div className="logo-icon">🧠</div>
          <div className="logo-text">Kuis<span>Pintar</span></div>
        </div>

        <div className="result-hero">
          <div className="result-emoji">{resultEmoji()}</div>
          <div>
            <span className="score-big">{correctCount}</span>
            <span className="score-denom"> / {questions.length}</span>
          </div>
          <p className="result-label">{resultLabel()}</p>
          <p className="result-sub">Hei {loggedUser}, ini hasil kuismu!</p>
        </div>

        <hr className="divider" />

        <div className="stats-strip">
          <div className="stat-pill">
            <div className="val">{answeredCount}</div>
            <div className="lbl">Dijawab</div>
          </div>
          <div className="stat-pill emerald">
            <div className="val">{correctCount}</div>
            <div className="lbl">Benar</div>
          </div>
          <div className="stat-pill rose">
            <div className="val">{wrongCount}</div>
            <div className="lbl">Salah</div>
          </div>
          <div className="stat-pill indigo">
            <div className="val">{questions.length - answeredCount}</div>
            <div className="lbl">Terlewat</div>
          </div>
        </div>

        <div className="btn-row">
          <button className="btn btn-primary" onClick={restartToSetup}>
            🔄 Main Lagi
          </button>
          <button className="btn btn-ghost" onClick={() => { clearState(); setLoggedUser(null); setScreen("login"); }}>
            Keluar
          </button>
        </div>
      </div>
    </div>
  );

  return null;
}