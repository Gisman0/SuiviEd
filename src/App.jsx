import React, { useState, useEffect } from 'react';
import { 
  BookOpen, Brain, Clock, ChevronRight, CheckCircle2, 
  AlertCircle, Bot, Camera, ScanLine, GraduationCap, 
  Timer, RotateCcw, Lock, Send, XCircle, LayoutDashboard,
  BarChart3, User, Database
} from 'lucide-react';
import './App.css';

const App = () => {
  const [view, setView] = useState('welcome'); 
  const [activeSubject, setActiveSubject] = useState(null);
  const [activeTab, setActiveTab] = useState('student');
  const [isScanning, setIsScanning] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  
  // State pour Mémorisation (HG/SVT)
  const [memoStep, setMemoStep] = useState(0); 
  const [timeLeft, setTimeLeft] = useState(30);
  const [isGameOver, setIsGameOver] = useState(false);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [collectedNumbers, setCollectedNumbers] = useState([]);
  const [shuffledWords, setShuffledWords] = useState([]);
  const [orderedWords, setOrderedWords] = useState([]);
  const [isLocked, setIsLocked] = useState(false);

  // State pour Calcul (Maths/PCT)
  const [chatStep, setChatStep] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [chatHistory, setChatHistory] = useState([]);

  const subjects = [
    { id: 'maths', name: 'Mathématiques', type: 'calcul', icon: <BookOpen className="w-5 h-5" />, topic: 'Les Dérivées' },
    { id: 'pct', name: 'PCT', type: 'calcul', icon: <GraduationCap className="w-5 h-5" />, topic: 'Poussée d\'Archimède' },
    { id: 'hg', name: 'Histoire-Géo', type: 'memo', icon: <Brain className="w-5 h-5" />, topic: 'Décolonisation' },
    { id: 'svt', name: 'SVT', type: 'memo', icon: <RotateCcw className="w-5 h-5" />, topic: 'La Mitose' },
  ];

  const lessonData = {
    hg: [
      { text: "La conférence de Brazzaville a eu lieu en 1944", id: 42 },
      { text: "L'ONU proclame le droit des peuples à disposer d'eux-mêmes", id: 17 }
    ],
    svt: [
      { text: "La mitose permet la division d'une cellule mère en deux filles", id: 23 },
      { text: "L'interphase est la période de réplication de l'ADN", id: 56 }
    ]
  };

  // Timer pour les matières à mémoriser
  useEffect(() => {
    let timer;
    if (activeSubject?.type === 'memo' && (memoStep === 1 || memoStep === 2) && timeLeft > 0 && !isGameOver) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft === 0 && !isGameOver && activeSubject?.type === 'memo') {
      handleFailure();
    }
    return () => clearInterval(timer);
  }, [timeLeft, memoStep, isGameOver, activeSubject]);

  const handleFailure = () => {
    setIsGameOver(true);
    setIsLocked(true);
  };

  const startSubject = (subject) => {
    setActiveSubject(subject);
    setScanComplete(false);
    setIsGameOver(false);
    setIsLocked(false);
    setMemoStep(0);
    setChatStep(0);
    
    if (subject.type === 'calcul') {
      const intro = subject.id === 'maths' 
        ? "Prêt pour les Maths ? Qu'est-ce que le professeur a abordé en classe aujourd'hui ?(Repondez Les dérivés pour la simulation)"
        : "Salut ! Ton programme PCT est prêt. Quelle est la notion exacte que vous avez étudiée à l'école ce matin ?(Repondez Poussée d'Archimède pour la simulation)";
      setChatHistory([{ role: 'assistant', content: intro }]);
      setView('chat-eval');
    } else {
      setView('memory-scan');
    }
  };

  const handleScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setScanComplete(true);
      if (activeSubject.type === 'memo') {
        setTimeout(() => startMemoStep1(0), 1000);
      } else {
        // Pour les calculs, après le scan final on va au rapport
        setTimeout(() => setView('report'), 2000);
      }
    }, 3500); // Scan un peu plus long pour laisser le temps de lire le feedback IA
  };

  // Logique Mémorisation
  const startMemoStep1 = (index) => {
    const sentence = lessonData[activeSubject.id][index].text;
    const words = sentence.split(' ').sort(() => Math.random() - 0.5);
    setShuffledWords(words);
    setOrderedWords([]);
    setCurrentSentenceIndex(index);
    setTimeLeft(30);
    setMemoStep(1);
    setView('memory-game');
  };

  const addWord = (word, index) => {
    const newOrdered = [...orderedWords, word];
    setOrderedWords(newOrdered);
    const newShuffled = shuffledWords.filter((_, i) => i !== index);
    setShuffledWords(newShuffled);

    if (newShuffled.length === 0) {
      const result = newOrdered.join(' ');
      if (result === lessonData[activeSubject.id][currentSentenceIndex].text) {
        const num = lessonData[activeSubject.id][currentSentenceIndex].id;
        setCollectedNumbers([...collectedNumbers, num]);
        if (currentSentenceIndex < lessonData[activeSubject.id].length - 1) {
          setTimeout(() => startMemoStep1(currentSentenceIndex + 1), 1000);
        } else {
          setTimeout(() => { setMemoStep(2); setTimeLeft(30); }, 1000);
        }
      } else {
        handleFailure();
      }
    }
  };

  // Logique Chat Calcul (Socratique avec Micro-exercices)
  const handleChat = () => {
    if (!userInput.trim()) return;
    const currentInput = userInput;
    const newHistory = [...chatHistory, { role: 'user', content: userInput }];
    setChatHistory(newHistory);
    setUserInput('');
    
    setTimeout(() => {
      let aiResponse = "";
      if (activeSubject.id === 'maths') {
        if (chatStep === 0) {
          aiResponse = `D'accord, donc tu as abordé "${currentInput}". Avant d'aller plus loin, dis-moi avec tes propres mots, à quoi ça sert concrètement ?`;
          setChatStep(1);
        } else if (chatStep === 1) {
          aiResponse = "L'idée est là mais incomplète (Note d'école évaluée 📉). Faisons un micro-exercice pour t'aider à mieux comprendre : si f(x) = 5x, quelle est sa dérivée f'(x) ?";
          setChatStep(2);
        } else if (chatStep === 2) {
          aiResponse = "Exactement, c'est 5 ! (Micro-exercice 1 validé ✅). On complique un peu : si on a f(x) = x², que devient l'exposant lors de la dérivation ?";
          setChatStep(3);
        } else if (chatStep === 3) {
          aiResponse = "Parfait, ça devient 2x ! Tu as compris la logique. Ta compréhension avec l'IA est maintenant très solide 📈. On passe à l'exercice pratique final pour valider tout le raisonnement sur papier.";
          setChatStep(4);
          setTimeout(() => setView('calcul-exercise'), 3500);
        }
      } else if (activeSubject.id === 'pct') {
        if (chatStep === 0) {
          aiResponse = `D'accord, la leçon du jour portait sur "${currentInput}". Super ! Pour voir ce que tu as retenu, explique-moi le principe de base avec tes mots.`;
          setChatStep(1);
        } else if (chatStep === 1) {
          aiResponse = "C'est l'idée, mais la forme compte (Note d'école évaluée 📉). Faisons un premier micro-exercice : Quelle est la formule exacte de la poussée d'Archimède ?";
          setChatStep(2);
        } else if (chatStep === 2) {
          aiResponse = "Super (Pa = ρ.V.g) ✅. Deuxième micro-exercice : Si on double le volume immergé de l'objet, que devient la force de poussée ?";
          setChatStep(3);
        } else if (chatStep === 3) {
          aiResponse = "Elle double aussi, excellent ! Tu maîtrises la théorie maintenant 📈. Prends ton cahier, on passe à l'exercice de synthèse pour voir ton raisonnement de calcul.";
          setChatStep(4);
          setTimeout(() => setView('calcul-exercise'), 3500);
        }
      }
      setChatHistory([...newHistory, { role: 'assistant', content: aiResponse }]);
    }, 1500);
  };

  // --- RENDU DES VUES ---

  const WelcomeView = () => (
    <div className="welcome-view">
      <div className="welcome-view__hero">
        <GraduationCap className="welcome-view__hero-icon" />
      </div>
      <h1 className="welcome-view__title">EduSuivi</h1>
      <p className="welcome-view__subtitle">Es-tu vraiment prêt ? Si oui, commençons...!</p>
      <button onClick={() => setView('planning')} className="button button--primary button--large">
        COMMENCER MA SESSION
      </button>
    </div>
  );

  const PlanningView = () => (
    <div className="planning-view">
      <div className="planning-view__header">
        <h2 className="planning-view__title">Programme du soir</h2>
        <span className="badge badge--brand"><Database className="badge__icon" /> Config. Répétiteur chargée</span>
      </div>
      <div className="subject-grid">
        {subjects.map((s) => (
          <button key={s.id} type="button" onClick={() => startSubject(s)} className="subject-card">
            <div className="subject-card__main">
              <div className="subject-card__icon">{s.icon}</div>
              <div>
                <h3 className="subject-card__title">{s.name}</h3>
                <p className="subject-card__meta">{s.type === 'calcul' ? 'Tutorat + Exercice + Scan' : 'Examen Mémoire Strict'}</p>
              </div>
            </div>
            <ChevronRight className="subject-card__arrow" />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="app-root">
      <style>{`
        @keyframes scan-line { 0% { top: 0%; opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { top: 100%; opacity: 0; } }
        .animate-scan-line { animation: scan-line 2s linear infinite; }
      `}</style>

      <nav className="app-nav">
        <button type="button" className="app-nav__brand" onClick={() => setView('welcome')}>
          <div className="app-nav__brand-icon"><GraduationCap className="app-nav__brand-icon-svg" /></div>
          <span className="app-nav__brand-title">EDUSUIVI <span className="app-nav__brand-highlight">PRO</span></span>
        </button>
        {(activeSubject?.type === 'memo' && (memoStep === 1 || memoStep === 2)) && (
          <div className="app-nav__timer">
            <Timer className={`app-nav__timer-icon ${timeLeft < 10 ? 'app-nav__timer-icon--warning animate-pulse' : ''}`} />
            <span className={`app-nav__timer-value ${timeLeft < 10 ? 'app-nav__timer-value--warning' : ''}`}>{timeLeft}s</span>
          </div>
        )}
      </nav>

      <main className="app-main">
        {view === 'welcome' && <WelcomeView />}
        {view === 'planning' && <PlanningView />}
        
        {/* VUE CHAT POUR MATHS/PCT */}
        {view === 'chat-eval' && (
          <div className="chat-panel">
            <div className="chat-panel__header">
              <span className="chat-panel__title">IA Tutorat : {activeSubject.name}</span>
              <span className="badge badge--light">Étape 1 : Diagnostic & Compréhension</span>
            </div>
            <div className="chat-panel__history">
              {chatHistory.map((m, i) => (
                <div key={i} className={`chat-message ${m.role === 'user' ? 'chat-message--user' : 'chat-message--assistant'}`}>
                  <div className="chat-message__bubble">
                    {m.content}
                  </div>
                </div>
              ))}
            </div>
            <div className="chat-input-row">
              <input type="text" value={userInput} onChange={(e) => setUserInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleChat()} className="chat-input" placeholder="Rédige ta réponse ici..." disabled={chatStep >= 4} />
              <button onClick={handleChat} disabled={chatStep >= 4} className="button button--icon"><Send className="icon-small" /></button>
            </div>
          </div>
        )}

        {/* EXERCICE DE CALCUL (MATHS/PCT) */}
        {view === 'calcul-exercise' && (
          <div className="exercise-panel">
             <div className="badge badge--warning">Étape 2 : Épreuve Manuscrite</div>
             <h2 className="exercise-panel__title">Exercice Général de Synthèse</h2>
             
             <div className="exercise-panel__brief">
               <h3 className="exercise-panel__brief-title">Problème à résoudre :</h3>
               {activeSubject.id === 'maths' ? (
                 <ul className="space-y-3">
                   <li>1. Soit f(x) = 2x³ - 5x + 3. Calcule sa dérivée f'(x).</li>
                   <li>2. Trouve les racines de la dérivée.</li>
                   <li>3. Déduis-en les extremums locaux de la fonction f.</li>
                 </ul>
               ) : (
                 <ul className="space-y-3">
                   <li>1. Un corps en plomb de 2kg est immergé dans l'eau douce (ρ=1000 kg/m³).</li>
                   <li>2. Calcule le volume du corps (ρ_plomb = 11340 kg/m³).</li>
                   <li>3. Calcule la Poussée d'Archimède s'exerçant sur lui et détermine s'il coule.</li>
                 </ul>
               )}
             </div>
             
             <div className="alert-card alert-card--warning">
               ⚠️ Résous ce problème sur ton cahier ou ton tableau avec tout le raisonnement.
             </div>
             <button onClick={() => setView('memory-scan')} className="button button--dark button--full button--icon-left"><Camera /> SCANNER MON CAHIER / TABLEAU</button>
          </div>
        )}

        {/* SCAN POUR TOUS (HG/SVT ou MATHS/PCT final) */}
        {view === 'memory-scan' && (
          <div className="scanner-panel">
            <h2 className="scanner-panel__title">{activeSubject.type === 'memo' ? 'Étape 0 : Scan Leçon' : 'Validation de la Logique'}</h2>
            
            <div className="scan-board">
              {activeSubject.type === 'calcul' && !isScanning && !scanComplete && (
                <div className="scan-board__preview">
                   <p className="scan-board__preview-text">f'(x) = 6x² - 5...</p>
                   <p className="scan-board__preview-caption">[Simulation de brouillon d'élève]</p>
                </div>
              )}

              {isScanning ? (
                <div className="scan-board__overlay">
                  <div className="scan-board__line" />
                  <div className="scan-board__overlay-content">
                    <ScanLine className="scan-board__icon" />
                    {activeSubject.type === 'calcul' ? (
                      <div className="scan-board__status-card">
                        <p>Vérification de l'écriture manuscrite...</p>
                        <p>Extraction du raisonnement étape par étape...</p>
                      </div>
                    ) : (
                      <p className="scan-board__status-card">Analyse de la leçon...</p>
                    )}
                  </div>
                </div>
              ) : scanComplete ? (
                <div className="scan-board__done">
                  <CheckCircle2 className="scan-board__done-icon" />
                  <span className="scan-board__done-text">Analyse Terminée</span>
                </div>
              ) : (
                <Camera className="scan-board__camera-icon" />
              )}
            </div>

            {!scanComplete && (
              <button disabled={isScanning} onClick={handleScan} className="button button--primary button--full">
                {isScanning ? "IA AU TRAVAIL..." : "LANCER L'ANALYSE IA"}
              </button>
            )}
          </div>
        )}

        {/* JEU DE MEMOIRE (HG/SVT) */}
        {view === 'memory-game' && (
          <div className="memory-game">
            {isLocked ? (
              <div className="memory-game__locked-card">
                <XCircle className="memory-game__locked-icon" />
                <h2 className="memory-game__locked-title">ÉCHEC ET VERROUILLAGE</h2>
                <p className="memory-game__locked-copy">"Retourne réviser ton cahier. Une seule tentative restante après révision."</p>
                <button onClick={() => window.location.reload()} className="button button--text">SORTIR</button>
              </div>
            ) : memoStep === 1 ? (
              <div className="memory-game__stage memory-game__stage--rebuild">
                <h3 className="memory-game__subtitle">Reconstruction Phrase {currentSentenceIndex+1}</h3>
                <div className="memory-game__target">
                  {orderedWords.map((w, i) => <span key={i} className="memory-game__token">{w}</span>)}
                </div>
                <div className="memory-game__choices">
                  {shuffledWords.map((w, i) => <button key={i} onClick={() => addWord(w, i)} className="button button--pill">{w}</button>)}
                </div>
              </div>
            ) : (
              <div className="memory-game__stage memory-game__stage--review">
                <div className="memory-game__summary-card">
                  <h3>Classement Chronologique</h3>
                  <p>Entre l'ordre des numéros notés sur ton cahier.</p>
                </div>
                <div className="memory-game__numbers-grid">
                  {collectedNumbers.map((n, i) => <div key={i} className="memory-game__number-card">{n}</div>)}
                </div>
                <button onClick={() => setView('report')} className="button button--dark button--full">VALIDER L'ORDRE FINAL</button>
              </div>
            )}
          </div>
        )}

        {/* VUE RAPPORT (Adaptée selon la matière) */}
        {view === 'report' && (
          <div className="report-panel">
            <div className="report-panel__hero">
              <div className="report-panel__hero-icon"><CheckCircle2 className="report-panel__hero-icon-svg" /></div>
              <h2 className="report-panel__title">Session {activeSubject.name} Validée</h2>
            </div>

            {activeSubject.type === 'calcul' ? (
              <div className="report-panel__card report-panel__card--summary">
                <span className="report-panel__badge">Bilan d'Apprentissage</span>
                
                <div className="report-panel__score-row">
                  <div className="report-panel__score-block report-panel__score-block--weak">
                    <div className="report-panel__score-value">08/20</div>
                    <div className="report-panel__score-label">Compréhension École<br/>(Sans IA)</div>
                  </div>
                  <div className="report-panel__score-divider"><ChevronRight className="report-panel__score-arrow" /></div>
                  <div className="report-panel__score-block report-panel__score-block--strong">
                    <div className="report-panel__score-value">18/20</div>
                    <div className="report-panel__score-label">Compréhension Finale<br/>(Avec IA)</div>
                  </div>
                </div>

                <div className="report-panel__notes">
                  <div className="report-panel__note report-panel__note--primary">
                    <Bot className="report-panel__note-icon" />
                    <p>L'élève est rentré avec des notions floues. Les micro-exercices ont permis de consolider la règle de base (note augmentée à 14).</p>
                  </div>
                  <div className="report-panel__note report-panel__note--success">
                    <ScanLine className="report-panel__note-icon" />
                    <p>L'analyse du cahier certifie que l'écriture est manuscrite. Le raisonnement pour trouver les extremums est cohérent (note finale à 18/20).</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="report-panel__card report-panel__card--strict">
                <h3 className="report-panel__section-title">Résumé de l'Examen Strict</h3>
                <div className="report-panel__summary-list">
                  <div className="report-panel__summary-row">
                    <span>Reconstruction de phrases</span>
                    <span className="report-panel__summary-status">Parfaite (2/2)</span>
                  </div>
                  <div className="report-panel__summary-row">
                    <span>Classement Chronologique</span>
                    <span className="text-green-600">Validé</span>
                  </div>
                  <div className="report-panel__summary-row report-panel__summary-row--final">
                    <span>Statut global</span>
                    <span className="badge badge--success">COURS ACQUIS</span>
                  </div>
                </div>
              </div>
            )}

            <button className="button button--dark button--full report-panel__submit">
              TRANSMETTRE AU RÉPÉTITEUR <Send className="icon-small" />
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;