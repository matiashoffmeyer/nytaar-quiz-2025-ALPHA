import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Users, Play, Trophy, Smartphone, Monitor, ChevronRight, CheckCircle2, Zap, Trash2, Timer, Star, RefreshCcw, Award, FlaskConical } from 'lucide-react';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "";
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// --- LAYOUT KOMPONENT ---
const MainLayout = ({ children, quizMode }) => (
  <div className={`min-h-screen text-slate-100 font-sans transition-colors duration-500 flex flex-col ${quizMode === 'test' ? 'bg-slate-900 border-t-8 border-amber-500' : 'bg-[#0f172a] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/40 via-slate-900 to-slate-900'}`}>
    {quizMode === 'test' && <div className="bg-amber-500 text-black font-black text-center text-xs py-1">TEST MODE (DEV)</div>}
    <div className="w-full max-w-md md:max-w-4xl mx-auto p-4 md:p-6 flex-grow flex flex-col">
      {children}
    </div>
  </div>
);

const QuizApp = () => {
  const [view, setView] = useState('landing');
  const [role, setRole] = useState(null);
  const [roomCode] = useState('NYTÅR2025');
  const [playerName, setPlayerName] = useState('');
  const [players, setPlayers] = useState([]);
  const [gameState, setGameState] = useState({ status: 'lobby', current_question: 0, question_started_at: null, quiz_mode: 'real' });
  const [hasAnswered, setHasAnswered] = useState(false);

  // --- DATA ---
  const testQuestions = [
    { q: "TEST 1: Virker knapperne?", o: ["Ja", "Nej", "Måske", "Ved ikke"], a: 0 },
    { q: "TEST 2: Hvad hedder Matias' kat?", o: ["Plet", "Mina", "Speck", "Felix"], a: 2 }
  ];

  const realQuestions = [
    { q: "Hvilken dansk pengeseddel blev endeligt udfaset i 2025?", o: ["100-kronesedlen", "200-kronesedlen", "500-kronesedlen", "1.000-kronesedlen"], a: 3 },
    { q: "Hvilken berygtet rockerklub blev ved landsretten endeligt opløst i 2025?", o: ["Hells Angels", "Bandidos", "Satudarah", "Loyal To Familia"], a: 1 },
    { q: "Hvor blev fri abort endeligt indført i løbet af 2025?", o: ["Grønland", "Færøerne", "Island", "Polen"], a: 1 },
    { q: "Hvilken stor dansk virksomhed annoncerede store massefyringer i efteråret 2025?", o: ["Maersk", "Novo Nordisk", "DSV", "Ørsted"], a: 1 },
    { q: "Hvem fik i 2025 præget sit portræt på de nye danske mønter?", o: ["Dronning Margrethe", "Kong Frederik X", "Kronprins Christian", "Holger Danske"], a: 1 },
    { q: "Hvilket politisk parti kæmpede med bopælspligt-debatter og dårlige målinger i 2025?", o: ["Moderaterne", "Frie Grønne", "Liberal Alliance", "Danmarksdemokraterne"], a: 1 },
    { q: "Hvilket ord blev i 2025 udråbt som den vigtigste 'standard' på sociale medier?", o: ["Filter-free", "Autenticitet", "AI-genereret", "Short-form"], a: 1 },
    { q: "Hvilken platform oplevede for første gang et markant fald i daglig brugertid i 2025?", o: ["TikTok", "YouTube", "Instagram", "LinkedIn"], a: 1 },
    { q: "Hvad dækker trenden 'Deep Screen' over, som blev populær i 2025?", o: ["VR-briller", "3D-reklamer på storby-skærme", "AI-dybdepsykologi", "Nye iPhone-skærme"], a: 1 },
    { q: "Hvilken AI-model vandt i 2025 guld ved den Internationale Matematiske Olympiade?", o: ["ChatGPT-5", "Claude 3", "Gemini", "Llama 4"], a: 2 },
    { q: "Hvilken bølge ramte SoMe i 2025 under navnet 'I'm a Survivor'?", o: ["Fitness-trend", "Prepping & overlevelse", "Reality-show", "Genbrugsmode"], a: 1 },
    { q: "Hvad blev det vigtigste fokus for brands på SoMe i 2025?", o: ["Virale hits", "Ægte fællesskaber", "Billige priser", "Celebrity endorsements"], a: 1 },
    { q: "Hvad er undertitlen på Klovn sæson 10, der kørte i 2025?", o: ["Den sidste dans", "3. verdenskrig", "Caspers bryllup", "Frank som far"], a: 1 },
    { q: "Hvilken DR-serie handlede om et mumificeret spædbarn fundet på Frederiksberg?", o: ["Generationer", "Huset", "Arvingerne", "Borgen"], a: 0 },
    { q: "I hvilket land foregår 'The White Lotus' sæson 3 (2025)?", o: ["Japan", "Thailand", "Grækenland", "Italien"], a: 1 },
    { q: "Hvilken serie vendte tilbage på Apple TV+ med fokus på 'Innies' og 'Outies'?", o: ["Ted Lasso", "Severance", "The Morning Show", "Foundation"], a: 1 },
    { q: "Hvilken julekalender satte seerekord i december 2025?", o: ["Tidsrejsen 2", "Valdes Jul", "Nissebanden", "The Julekalender"], a: 1 },
    { q: "Hvilken stor streamingtjeneste overhalede Netflix i Danmark i 3. kvartal 2025?", o: ["Disney+", "TV 2 Play", "HBO Max", "Viaplay"], a: 1 },
    { q: "Hvilket dyreorgan blev i 2025 testet succesfuldt til transplantation i mennesker?", o: ["Abehjerte", "Griseorgan", "3D-printet lunge", "Syntetisk lever"], a: 1 },
    { q: "Hvilken teknologi ligger i bunden (AFVENT) på Kommunernes Teknologiradar 2025?", o: ["Droner", "Kvantecomputing", "AI Voicebots", "Cloud"], a: 1 },
    { q: "Hvilket 42 år gammelt matematisk problem løste ChatGPT i 2025?", o: ["P vs NP", "Ramsey-problemet", "ABC-formlen", "Fermats sidste sætning"], a: 1 },
    { q: "Hvilken videnskab fik det største gennembrud i 2025 ifølge Videnskab.dk?", o: ["Rumfart", "Grøn energi", "Kræftforskning", "Kloning"], a: 1 },
    { q: "En ny menneskeart fik i 2025 et 'ansigt' via et kranie i Kina - hvilken?", o: ["Neandertaler", "Denisova-mennesket", "Homo Erectus", "Hobbit-mennesket"], a: 1 },
    { q: "Hvad blev 'årets gadget' i 2025?", o: ["Smart-ring", "AI-briller uden skærm", "Foldbar tablet", "Holografisk telefon"], a: 1 },
    { q: "Hvad åbnede på Papirøen (Refshaleøen) i København i 2025?", o: ["Nyt Opera-hus", "Vandkulturhuset", "En indendørs skibakke", "Et luksusfængsel"], a: 1 },
    { q: "Hvilket land ville Donald Trump (igen) købe i 2025?", o: ["Island", "Grønland", "Norge", "Sverige"], a: 1 },
    { q: "Hvilken by var start-by for det nye cykelløb 'Copenhagen Sprint' i 2025?", o: ["Hillerød", "Roskilde", "Køge", "Malmø"], a: 1 },
    { q: "Hvor blev EM i 3x3 basket afholdt i september 2025?", o: ["Rådhuspladsen", "Ofelia Plads", "Parken", "Bella Center"], a: 1 },
    { q: "Hvilken type 'fartøjer' lukkede Billund Lufthavn i flere timer i 2025?", o: ["Balloner", "Droner", "UFO'er", "Private jets"], a: 1 },
    { q: "Hvad handlede debatten om i dybhavet i 2025?", o: ["Plastiksuppe", "Minedrift efter metaller", "Ubåds-turisme", "Internetkabler"], a: 1 }
  ];

  const activeData = gameState.quiz_mode === 'test' ? testQuestions : realQuestions;

  // --- SUPABASE & LOGIC ---
  useEffect(() => {
    if (!SUPABASE_URL) return;
    const fetchInitialData = async () => {
      const { data: pData } = await supabase.from('players').select('*').order('score', { ascending: false });
      if (pData) setPlayers(pData);
      const { data: rData } = await supabase.from('quiz_rooms').select('*').eq('room_code', roomCode).single();
      if (rData) setGameState({ status: rData.status, current_question: rData.current_question, question_started_at: rData.question_started_at, quiz_mode: rData.quiz_mode || 'real' });
    };
    fetchInitialData();
    const roomSub = supabase.channel('room_updates').on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'quiz_rooms' }, (payload) => {
      setGameState({ status: payload.new.status, current_question: payload.new.current_question, question_started_at: payload.new.question_started_at, quiz_mode: payload.new.quiz_mode || 'real' });
      if (payload.new.status === 'active') setHasAnswered(false);
    }).subscribe();
    const playerSub = supabase.channel('player_updates').on('postgres_changes', { event: '*', schema: 'public', table: 'players' }, async (payload) => {
      if (payload.eventType === 'DELETE' && role === 'player') window.location.reload();
      const { data } = await supabase.from('players').select('*').order('score', { ascending: false });
      setPlayers(data || []);
    }).subscribe();
    return () => { supabase.removeChannel(roomSub); supabase.removeChannel(playerSub); };
  }, [roomCode, role]);

  const submitAnswer = async (idx) => {
    if (hasAnswered || gameState.status !== 'active') return;
    setHasAnswered(true);
    if (idx === activeData[gameState.current_question]?.a) {
      const secondsPassed = (new Date() - new Date(gameState.question_started_at)) / 1000;
      const speedBonus = Math.max(0, Math.floor(10 - secondsPassed));
      const me = players.find(p => p.name === playerName);
      if (me) await supabase.from('players').update({ score: (me.score || 0) + 10 + speedBonus, correct_count: (me.correct_count || 0) + 1, total_bonus: (me.total_bonus || 0) + speedBonus }).eq('id', me.id);
    }
  };

  const updateGameStatus = async (status, idx = 0) => {
    if (idx >= activeData.length && status === 'active') status = 'finished';
    const payload = { status, current_question: Math.min(idx, activeData.length - 1) };
    if (status === 'active') payload.question_started_at = new Date().toISOString();
    await supabase.from('quiz_rooms').update(payload).eq('room_code', roomCode);
  };

  const fullReset = async () => {
    if (!window.confirm("ER DU SIKKER? Sletter alt!")) return;
    const { data: room } = await supabase.from('quiz_rooms').select('id').eq('room_code', roomCode).single();
    if (room) {
      await supabase.from('players').delete().eq('room_id', room.id);
      await updateGameStatus('lobby', 0);
    }
  };

  const toggleMode = async () => {
    const newMode = gameState.quiz_mode === 'real' ? 'test' : 'real';
    if (!window.confirm(`Skift til ${newMode === 'real' ? 'RIGTIG (30 spg)' : 'TEST (2 spg)'}?`)) return;
    await supabase.from('quiz_rooms').update({ quiz_mode: newMode, current_question: 0, status: 'lobby' }).eq('room_code', roomCode);
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!playerName.trim()) return;
    const { data: room } = await supabase.from('quiz_rooms').select('id').eq('room_code', roomCode).single();
    if (room) { await supabase.from('players').insert([{ name: playerName, score: 0, room_id: room.id }]); setRole('player'); setView('game'); }
  };

  if (view === 'landing') {
    return (
      <MainLayout quizMode={gameState.quiz_mode}>
        <div className="flex-grow flex flex-col items-center justify-center text-center">
          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-pink-600 to-purple-600 rounded-full blur opacity-75 animate-pulse"></div>
            <div className="relative bg-slate-900 rounded-full p-4 mb-6"><Zap className="text-amber-400" size={64} fill="currentColor" /></div>
          </div>
          <h1 className="text-6xl font-black mb-10 italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-500 drop-shadow-lg">NYTÅRS<br/>BATTLE</h1>
          
          <div className="w-full space-y-4">
            <button onClick={() => { setRole('host'); setView('game'); }} className="w-full bg-slate-800/50 text-indigo-200 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 border border-slate-700 hover:bg-slate-700 transition-all">
              <Monitor size={20} /> Start som Vært
            </button>
            <div className="flex items-center gap-2">
               <input type="text" placeholder="Dit navn..." className="flex-grow p-4 rounded-2xl bg-slate-800 border-2 border-slate-700 text-white font-bold outline-none focus:border-amber-400 transition-colors" value={playerName} onChange={(e) => setPlayerName(e.target.value)} />
               <button onClick={handleJoin} className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white p-4 rounded-2xl font-black shadow-lg shadow-emerald-900/50 active:scale-95 transition-all"><ChevronRight size={24} /></button>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  const currentQ = activeData[gameState.current_question];

  return (
    <MainLayout quizMode={gameState.quiz_mode}>
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6 bg-slate-800/50 p-4 rounded-2xl backdrop-blur-sm border border-slate-700/50">
        <div className="font-black text-xl italic text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">QUIZ'25</div>
        <div className="flex items-center gap-3">
          {role === 'host' && <button onClick={fullReset} className="text-rose-400 p-2"><Trash2 size={20} /></button>}
          <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-xl font-bold text-sm border border-slate-700"><Users size={14} className="text-indigo-400" /> {players.length}</div>
        </div>
      </div>

      {/* LOBBY */}
      {gameState.status === 'lobby' && (
        <div className="flex-grow flex flex-col text-center">
          <h2 className="text-4xl font-black mb-2 text-white">Lobbyen er åben!</h2>
          <p className="text-slate-400 mb-8 text-sm">Find jeres pladser...</p>
          
          {role === 'host' && (
            <button onClick={toggleMode} className="mb-8 mx-auto text-xs font-bold bg-slate-800 px-4 py-2 rounded-full border border-slate-600 text-slate-400">{gameState.quiz_mode === 'test' ? "Skift til PROD" : "Skift til TEST"}</button>
          )}

          <div className="grid grid-cols-2 gap-3 mb-8 overflow-y-auto max-h-[50vh] p-2">
            {players.map((p, i) => (
              <div key={i} className="bg-slate-800 p-3 rounded-xl border border-slate-700 flex items-center justify-between animate-in zoom-in">
                <span className="font-bold text-slate-200 truncate text-sm">{p.name}</span>
                <span className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]"></span>
              </div>
            ))}
          </div>
          
          {role === 'host' && (
            <button onClick={() => updateGameStatus('active')} className="mt-auto w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-6 rounded-3xl font-black text-2xl shadow-xl shadow-indigo-900/50 hover:scale-[1.02] transition-transform active:scale-95 flex items-center justify-center gap-3">
              START <Play fill="currentColor" size={24} />
            </button>
          )}
        </div>
      )}

      {/* GAME ACTIVE */}
      {gameState.status === 'active' && currentQ && (
        <div className="flex-grow flex flex-col">
          <div className="text-center mb-6">
            <span className="inline-block bg-slate-800 text-indigo-300 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase mb-4 border border-slate-700">Spørgsmål {gameState.current_question + 1} / {activeData.length}</span>
            <h2 className="text-2xl md:text-4xl font-black leading-tight text-white drop-shadow-sm">{currentQ.q}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-grow content-center">
            {currentQ.o.map((opt, i) => (
              role === 'player' ? (
                <button 
                  key={i} 
                  disabled={hasAnswered} 
                  onClick={() => submitAnswer(i)} 
                  className={`relative p-6 rounded-2xl text-xl font-bold text-left transition-all border-b-4 active:border-b-0 active:translate-y-1 touch-manipulation ${hasAnswered ? 'bg-slate-800 border-slate-900 text-slate-500' : 'bg-slate-700 border-slate-900 hover:bg-slate-600 text-white active:bg-indigo-600'}`}
                >
                  {opt}
                </button>
              ) : (
                <div key={i} className="bg-slate-800 p-6 rounded-2xl text-xl font-bold text-center border-b-4 border-slate-900 text-slate-300">{opt}</div>
              )
            ))}
          </div>

          {role === 'host' && <button onClick={() => updateGameStatus('showing_answer', gameState.current_question)} className="mt-6 w-full bg-amber-500 text-black py-4 rounded-2xl font-black text-xl shadow-lg">SE SVAR</button>}
          {role === 'player' && hasAnswered && <div className="mt-4 text-center text-indigo-400 font-bold animate-pulse">Svar modtaget... 🤞</div>}
        </div>
      )}

      {/* SHOWING ANSWER */}
      {gameState.status === 'showing_answer' && currentQ && (
        <div className="flex-grow flex flex-col items-center justify-center text-center">
          <div className="mb-8 relative">
             <div className="absolute inset-0 bg-emerald-500 blur-2xl opacity-20 rounded-full"></div>
             <CheckCircle2 size={80} className="relative text-emerald-400 mx-auto mb-4" />
             <div className="bg-emerald-500 text-black p-8 rounded-3xl text-3xl font-black shadow-2xl rotate-1 mx-4">{currentQ.o[currentQ.a]}</div>
          </div>

          <div className="w-full bg-slate-800/80 rounded-2xl p-4 border border-slate-700 backdrop-blur-md">
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3 text-left">Top 3 lige nu</h3>
            {players.slice(0, 3).map((p, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-slate-700/50 last:border-0">
                 {/* FIX: Venstre side (rank + navn) */}
                 <div className="flex items-center gap-3 overflow-hidden">
                    <span className="font-bold text-slate-400 w-4">{i + 1}.</span>
                    <span className="font-bold text-slate-200 truncate">{p.name}</span>
                 </div>
                 {/* FIX: Højre side (score) med padding */}
                 <div className="font-black text-indigo-400 pl-4 whitespace-nowrap">
                    {p.score} pts
                 </div>
              </div>
            ))}
          </div>

          {role === 'host' && <button onClick={() => updateGameStatus('active', gameState.current_question + 1)} className="mt-8 w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-xl flex items-center justify-center gap-2">NÆSTE <ChevronRight /></button>}
        </div>
      )}

      {/* RESULTS */}
      {gameState.status === 'finished' && (
        <div className="flex-grow flex flex-col">
          <div className="text-center mb-8">
             <Trophy size={64} className="mx-auto text-amber-400 mb-2 drop-shadow-[0_0_15px_rgba(251,191,36,0.5)]" />
             <h2 className="text-4xl font-black text-white italic">RESULTATER</h2>
          </div>

          <div className="space-y-3 mb-8">
            {players.map((p, i) => (
              <div key={i} className={`relative flex items-center p-4 rounded-2xl border-b-4 ${i===0 ? 'bg-amber-500 text-black border-amber-700' : 'bg-slate-800 border-slate-900 text-slate-200'}`}>
                <div className={`w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-xl font-black text-lg mr-4 ${i===0?'bg-black/20 text-black':'bg-slate-900 text-slate-500'}`}>{i+1}</div>
                <div className="flex-grow min-w-0">
                  <div className="text-xl font-black truncate">{p.name}</div>
                  <div className={`text-[10px] font-bold uppercase leading-tight mt-1 ${i===0?'text-amber-900':'text-slate-500'}`}>
                     Svarede rigtigt på {p.correct_count || 0} spørgsmål og hentede {p.total_bonus || 0} point på hastighed.
                  </div>
                </div>
                <div className="text-3xl font-black ml-2">{p.score}</div>
                {i===0 && <div className="absolute -top-2 -right-1 bg-white text-black text-[10px] font-black px-2 py-0.5 rounded-full shadow-sm animate-bounce">VINDER!</div>}
              </div>
            ))}
          </div>

          <div className="bg-slate-800/50 p-4 rounded-xl text-xs text-slate-400 border border-slate-700 mt-auto">
             <span className="block font-bold text-slate-300 mb-1">🤓 Sådan fik I point:</span>
             10 point pr. rigtigt svar + op til 10 bonuspoint for hastighed.
          </div>
          
          {role === 'host' && (
            <button onClick={fullReset} className="mt-6 text-rose-500 text-xs font-bold uppercase flex items-center justify-center gap-2 py-4">
               <RefreshCcw size={14} /> Nulstil alt
            </button>
          )}
        </div>
      )}
    </MainLayout>
  );
};

export default QuizApp;