import React, { useEffect, useState } from "react";

// Single-file React app. Uses localStorage for persistence.
export default function App() {
  const [users, setUsers] = useState(() => JSON.parse(localStorage.getItem("ssm_users") || "[]"));
  const [currentUser, setCurrentUser] = useState(() => JSON.parse(localStorage.getItem("ssm_currentUser") || "null"));
  const [teams, setTeams] = useState(() => JSON.parse(localStorage.getItem("ssm_teams") || "[]"));
  const [players, setPlayers] = useState(() => JSON.parse(localStorage.getItem("ssm_players") || "[]"));
  const [openMatches, setOpenMatches] = useState(() => JSON.parse(localStorage.getItem("ssm_openMatches") || "[]"));
  const [history, setHistory] = useState(() => JSON.parse(localStorage.getItem("ssm_history") || "[]"));
  const [quizRecords, setQuizRecords] = useState(() => JSON.parse(localStorage.getItem("ssm_quizRecords") || "[]"));

  useEffect(() => { localStorage.setItem("ssm_users", JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem("ssm_currentUser", JSON.stringify(currentUser)); }, [currentUser]);
  useEffect(() => { localStorage.setItem("ssm_teams", JSON.stringify(teams)); }, [teams]);
  useEffect(() => { localStorage.setItem("ssm_players", JSON.stringify(players)); }, [players]);
  useEffect(() => { localStorage.setItem("ssm_openMatches", JSON.stringify(openMatches)); }, [openMatches]);
  useEffect(() => { localStorage.setItem("ssm_history", JSON.stringify(history)); }, [history]);
  useEffect(() => { localStorage.setItem("ssm_quizRecords", JSON.stringify(quizRecords)); }, [quizRecords]);

  // Auth
  const signup = (username, password) => {
    if (!username || !password) return alert("Provide username & password");
    if (users.find(u => u.username === username)) return alert("Username taken");
    const u = { id: Date.now(), username, password, points: 0 };
    setUsers(prev => [...prev, u]);
    setCurrentUser(u);
  };
  const login = (username, password) => {
    const u = users.find(x => x.username === username && x.password === password);
    if (!u) return alert("Invalid credentials");
    setCurrentUser(u);
  };
  const logout = () => setCurrentUser(null);

  // Teams and players
  const createTeam = (name, school) => {
    if (!currentUser) return alert("Login required");
    const t = { id: Date.now(), name, school, ownerId: currentUser.id };
    setTeams(prev => [...prev, t]);
  };
  const addPlayer = (teamId, playerName, position, jersey) => {
    const p = { id: Date.now(), teamId, playerName, position, jersey };
    setPlayers(prev => [...prev, p]);
  };

  // Open match request
  const postOpenMatch = (teamId, date, time, venue, notes) => {
    const m = { id: Date.now(), teamId, date, time, venue, notes };
    setOpenMatches(prev => [...prev, m]);
  };

  // Accept fixture
  const acceptMatch = (matchId, acceptingTeamId) => {
    const match = openMatches.find(m => m.id === matchId);
    if (!match) return;
    // create scheduled match in history with null result
    const record = {
      id: Date.now(),
      homeTeamId: match.teamId,
      awayTeamId: acceptingTeamId,
      date: match.date,
      time: match.time,
      venue: match.venue,
      notes: match.notes,
      result: null
    };
    setHistory(prev => [...prev, record]);
    setOpenMatches(prev => prev.filter(m => m.id !== matchId));
  };

  // Record match result
  const recordResult = (recordId, homeScore, awayScore) => {
    setHistory(prev => prev.map(r => r.id === recordId ? { ...r, result: { homeScore, awayScore } } : r));
  };

  // Compute team season summary
  const teamSummary = (teamId) => {
    const matches = history.filter(h => h.homeTeamId === teamId || h.awayTeamId === teamId).filter(m => m.result);
    let wins = 0, losses = 0, draws = 0;
    matches.forEach(m => {
      const isHome = m.homeTeamId === teamId;
      const teamScore = isHome ? m.result.homeScore : m.result.awayScore;
      const oppScore = isHome ? m.result.awayScore : m.result.homeScore;
      if (teamScore > oppScore) wins++;
      else if (teamScore < oppScore) losses++;
      else draws++;
    });
    return { matchesPlayed: matches.length, wins, losses, draws };
  };

  // Quiz (10 questions)
  const quizQuestions = [
    { q: "How many players are on a standard soccer team on the field?", a: ["9", "10", "11", "12"], correct: 2 },
    { q: "How long is a standard professional basketball game (quarters)?", a: ["4x12 min", "4x10 min", "2x20 min", "4x8 min"], correct: 0 },
    { q: "How many players play in a doubles tennis match for one side?", a: ["1", "2", "3", "4"], correct: 1 },
    { q: "In football (soccer), what is awarded for a handball inside the penalty area?", a: ["Corner", "Indirect free kick", "Penalty", "Goal kick"], correct: 2 },
    { q: "How many bases are there in baseball?", a: ["3", "4", "2", "5"], correct: 1 },
    { q: "In volleyball, how many points to normally win a set (most common)?", a: ["15", "21", "25", "30"], correct: 2 },
    { q: "How long is an Olympic swimming pool (long course)?", a: ["25m", "50m", "100m", "200m"], correct: 1 },
    { q: "What is a 'hat-trick' in soccer?", a: ["Three assists", "Three goals by one player", "Three fouls", "Three saves"], correct: 1 },
    { q: "In chess, which piece moves in an L-shape?", a: ["Bishop", "Knight", "Rook", "Queen"], correct: 1 },
    { q: "How many players on the court for one team in basketball?", a: ["5", "6", "7", "4"], correct: 0 }
  ];

  const takeQuiz = (answers) => {
    if (!currentUser) return alert("Login required");
    let score = 0;
    answers.forEach((ansIdx, i) => { if (ansIdx === quizQuestions[i].correct) score++; });
    const rec = { id: Date.now(), userId: currentUser.id, score, outOf: quizQuestions.length, date: new Date().toISOString() };
    setQuizRecords(prev => [...prev, rec]);
    // update user points
    setUsers(prev => prev.map(u => u.id === currentUser.id ? { ...u, points: (u.points || 0) + score } : u));
    // refresh currentUser
    setCurrentUser(prev => prev ? { ...prev, points: (prev.points || 0) + score } : prev);
  };

  // Minimal UI
  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-5xl mx-auto bg-white shadow rounded p-6">
        <header className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">School Sports Matchmaker</h1>
          <div>
            {currentUser ? (
              <div className="flex items-center gap-4">
                <div>{currentUser.username} (Pts: {currentUser.points || 0})</div>
                <button className="px-3 py-1 bg-red-500 text-white rounded" onClick={logout}>Logout</button>
              </div>
            ) : (
              <Auth signup={signup} login={login} />
            )}
          </div>
        </header>

        <main className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <section className="md:col-span-2">
            <Marketplace
              teams={teams}
              openMatches={openMatches}
              postOpenMatch={postOpenMatch}
              acceptMatch={acceptMatch}
              currentUser={currentUser}
            />

            <div className="mt-6">
              <TeamRegistry
                teams={teams}
                createTeam={createTeam}
                players={players}
                addPlayer={addPlayer}
                currentUser={currentUser}
              />
            </div>

            <div className="mt-6">
              <Quiz
                questions={quizQuestions}
                takeQuiz={takeQuiz}
                currentUser={currentUser}
              />
            </div>
          </section>

          <aside>
            <HistoryAndDashboard
              teams={teams}
              history={history}
              recordResult={recordResult}
              teamSummary={teamSummary}
              players={players}
            />

            <div className="mt-6">
              <PlayerDirectory players={players} teams={teams} />
            </div>

            <div className="mt-6">
              <QuizRecords quizRecords={quizRecords} users={users} />
            </div>
          </aside>
        </main>
      </div>
    </div>
  );
}

function Auth({ signup, login }) {
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  return (
    <div className="flex gap-2">
      <input className="border p-1" placeholder="username" value={u} onChange={e => setU(e.target.value)} />
      <input className="border p-1" placeholder="password" value={p} onChange={e => setP(e.target.value)} />
      <button className="px-2 py-1 bg-green-500 text-white rounded" onClick={() => signup(u, p)}>Sign up</button>
      <button className="px-2 py-1 bg-blue-600 text-white rounded" onClick={() => login(u, p)}>Login</button>
    </div>
  );
}

function Marketplace({ teams, openMatches, postOpenMatch, acceptMatch, currentUser }) {
  const [teamId, setTeamId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [venue, setVenue] = useState("");
  const [notes, setNotes] = useState("");

  return (
    <div className="p-4 border rounded">
      <h2 className="font-semibold">Match Marketplace</h2>
      <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-2">
        <select className="border p-1" value={teamId} onChange={e => setTeamId(e.target.value)}>
          <option value="">Select your team</option>
          {teams.map(t => <option key={t.id} value={t.id}>{t.name} - {t.school}</option>)}
        </select>
        <input className="border p-1" type="date" value={date} onChange={e => setDate(e.target.value)} />
        <input className="border p-1" type="time" value={time} onChange={e => setTime(e.target.value)} />
      </div>
      <div className="mt-2 flex gap-2">
        <input className="flex-1 border p-1" placeholder="Venue" value={venue} onChange={e => setVenue(e.target.value)} />
        <input className="flex-1 border p-1" placeholder="Notes" value={notes} onChange={e => setNotes(e.target.value)} />
        <button className="px-3 bg-indigo-600 text-white rounded" onClick={() => {
          if (!currentUser) return alert('Login required');
          if (!teamId || !date || !time || !venue) return alert('Fill fields');
          postOpenMatch(teamId, date, time, venue, notes);
          setDate(''); setTime(''); setVenue(''); setNotes('');
        }}>Post</button>
      </div>

      <div className="mt-4">
        <h3 className="font-medium">Open Match Requests</h3>
        {openMatches.length === 0 && <div className="text-sm">No open matches</div>}
        <ul className="space-y-2 mt-2">
          {openMatches.map(m => (
            <li key={m.id} className="p-2 border rounded flex justify-between items-center">
              <div>
                <div className="font-semibold">{teams.find(t => t.id === m.teamId)?.name || 'Unknown'}</div>
                <div className="text-sm">{m.date} {m.time} @ {m.venue}</div>
                <div className="text-xs">{m.notes}</div>
              </div>
              <div className="flex gap-2">
                <select className="border p-1" onChange={(e) => { const acceptId = e.target.value; if (acceptId) acceptMatch(m.id, acceptId); }}>
                  <option value="">Accept as...</option>
                  {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function TeamRegistry({ teams, createTeam, players, addPlayer, currentUser }) {
  const [name, setName] = useState("");
  const [school, setSchool] = useState("");
  const [selTeam, setSelTeam] = useState("");
  const [pname, setPname] = useState("");
  const [pos, setPos] = useState("");
  const [jersey, setJersey] = useState("");
  return (
    <div className="p-4 border rounded">
      <h2 className="font-semibold">Teams & Players</h2>
      <div className="mt-2 grid grid-cols-1 md:grid-cols-3 gap-2">
        <input className="border p-1" placeholder="Team name" value={name} onChange={e => setName(e.target.value)} />
        <input className="border p-1" placeholder="School" value={school} onChange={e => setSchool(e.target.value)} />
        <button className="px-3 bg-green-600 text-white rounded" onClick={() => { if (!currentUser) return alert('Login'); if (!name || !school) return alert('fill'); createTeam(name, school); setName(''); setSchool(''); }}>Create Team</button>
      </div>

      <div className="mt-4">
        <h3 className="font-medium">Add Player</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mt-2">
          <select className="border p-1" value={selTeam} onChange={e => setSelTeam(e.target.value)}>
            <option value="">Select team</option>
            {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <input className="border p-1" placeholder="Player name" value={pname} onChange={e => setPname(e.target.value)} />
          <input className="border p-1" placeholder="Position" value={pos} onChange={e => setPos(e.target.value)} />
          <div className="flex gap-2">
            <input className="border p-1" placeholder="Jersey#" value={jersey} onChange={e => setJersey(e.target.value)} />
            <button className="px-3 bg-indigo-600 text-white rounded" onClick={() => { if (!selTeam || !pname) return alert('select team & name'); addPlayer(selTeam, pname, pos, jersey); setPname(''); setPos(''); setJersey(''); }}>Add</button>
          </div>
        </div>

        <div className="mt-3">
          <h4 className="font-medium">Teams</h4>
          <ul className="space-y-2 mt-2">
            {teams.map(t => (
              <li key={t.id} className="p-2 border rounded">
                <div className="font-semibold">{t.name} - {t.school}</div>
                <div className="text-sm">Players: {players.filter(p => p.teamId === t.id).length}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function HistoryAndDashboard({ teams, history, recordResult, teamSummary, players }) {
  const [sel, setSel] = useState("");
  const [homeScore, setHomeScore] = useState(0);
  const [awayScore, setAwayScore] = useState(0);
  return (
    <div className="p-4 border rounded">
      <h2 className="font-semibold">History & Dashboard</h2>
      <div className="mt-3">
        <h3 className="font-medium">Record Result</h3>
        <div className="flex gap-2 mt-2">
          <select className="border p-1" value={sel} onChange={e => setSel(e.target.value)}>
            <option value="">Select match</option>
            {history.map(h => (
              <option key={h.id} value={h.id}>{teams.find(t => t.id === h.homeTeamId)?.name || 'Unknown'} vs {teams.find(t => t.id === h.awayTeamId)?.name || 'Unknown'} on {h.date}</option>
            ))}
          </select>
          <input className="border p-1 w-16" type="number" value={homeScore} onChange={e => setHomeScore(Number(e.target.value))} />
          <input className="border p-1 w-16" type="number" value={awayScore} onChange={e => setAwayScore(Number(e.target.value))} />
          <button className="px-2 bg-blue-600 text-white rounded" onClick={() => { if (!sel) return alert('select match'); recordResult(Number(sel), Number(homeScore), Number(awayScore)); setSel(''); }}>Save</button>
        </div>
      </div>

      <div className="mt-4">
        <h3 className="font-medium">Season Logs</h3>
        <ul className="space-y-2 mt-2">
          {history.map(h => (
            <li key={h.id} className="p-2 border rounded">
              <div className="font-semibold">{teams.find(t => t.id === h.homeTeamId)?.name || 'Unknown'} vs {teams.find(t => t.id === h.awayTeamId)?.name || 'Unknown'}</div>
              <div className="text-sm">{h.date} {h.time} @ {h.venue}</div>
              <div className="text-sm">Result: {h.result ? `${h.result.homeScore} - ${h.result.awayScore}` : 'Pending'}</div>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4">
        <h3 className="font-medium">Team Summaries</h3>
        <ul className="space-y-2 mt-2">
          {teams.map(t => {
            const s = teamSummary(t.id);
            return (
              <li key={t.id} className="p-2 border rounded">
                <div className="font-semibold">{t.name}</div>
                <div className="text-sm">Played: {s.matchesPlayed} | W: {s.wins} L: {s.losses} D: {s.draws}</div>
                <div className="text-xs">Players: {players.filter(p => p.teamId === t.id).map(p => p.playerName).join(', ')}</div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function PlayerDirectory({ players, teams }) {
  return (
    <div className="p-4 border rounded">
      <h2 className="font-semibold">Player Registry</h2>
      <ul className="mt-2 space-y-2">
        {players.map(p => (
          <li key={p.id} className="p-2 border rounded">
            <div className="font-semibold">{p.playerName} ({p.position})</div>
            <div className="text-sm">Team: {teams.find(t => t.id === p.teamId)?.name || 'Unknown'} | Jersey: {p.jersey}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Quiz({ questions, takeQuiz, currentUser }) {
  const [answers, setAnswers] = useState(Array(questions.length).fill(null));
  return (
    <div className="p-4 border rounded">
      <h2 className="font-semibold">Sportsmanship & Rules Quiz</h2>
      <div className="mt-2 text-sm">10 questions. Login to save your score.</div>
      <ol className="mt-3 space-y-3 list-decimal pl-6">
        {questions.map((q, i) => (
          <li key={i} className="space-y-1">
            <div>{q.q}</div>
            <div className="flex gap-2 flex-wrap">
              {q.a.map((opt, j) => (
                <label key={j} className="text-sm">
                  <input type="radio" name={`q${i}`} checked={answers[i] === j} onChange={() => { const c = [...answers]; c[i] = j; setAnswers(c); }} /> {opt}
                </label>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-3">
        <button className="px-3 py-1 bg-indigo-600 text-white rounded" onClick={() => { if (answers.some(a => a === null)) return alert('Answer all questions'); takeQuiz(answers); setAnswers(Array(questions.length).fill(null)); }}>Submit Quiz</button>
      </div>
    </div>
  );
}

function QuizRecords({ quizRecords, users }) {
  return (
    <div className="p-4 border rounded">
      <h3 className="font-medium">Quiz Records</h3>
      <ul className="mt-2 space-y-2 text-sm">
        {quizRecords.map(r => (
          <li key={r.id} className="border p-2 rounded">
            <div>{users.find(u => u.id === r.userId)?.username || 'Unknown'} scored {r.score}/{r.outOf}</div>
            <div className="text-xs">{new Date(r.date).toLocaleString()}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
