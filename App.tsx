/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, Play, BookOpen, Volume2, VolumeX, Shield, Swords, 
  Ship, Award, Trophy, ArrowRight, Check, X, RotateCcw, 
  HelpCircle, GraduationCap, Coins, Hourglass, Landmark, 
  Beer, Flame, Hammer, Eye, ChevronRight, Compass, FlameKindling
} from "lucide-react";
import { sounds } from "./audio";

// --- TYPES ---
type GameId = 'game1' | 'game2' | 'game3' | 'game4' | 'game5' | 'game6';

interface GameMetadata {
  id: GameId;
  title: string;
  original3DGame: string;
  year: string;
  genre: string;
  difficulty: 'Fácil' | 'Medio' | 'Difícil';
  emoji: string;
  description: string;
  grammarTheme: string;
}

interface SandboxState {
  verb: string;
  pronoun: string;
  tense: 'perfecto' | 'imperfecto';
}

// --- CONSTANTS & GRAMMAR DATA ---
const GAMES: GameMetadata[] = [
  {
    id: 'game1',
    title: 'Escape de El Dorado',
    original3DGame: 'Pedro de Ramírez: Tomb Runner 3D',
    year: '2001',
    genre: 'Acción 3D de evasión',
    difficulty: 'Fácil',
    emoji: '🤠',
    description: '¡Una esfera de oro rodante persigue a Pedro! Clasifica los marcadores de tiempo rápidamente para evitar los abismos.',
    grammarTheme: 'Diferencia de marcadores (Antes vs Hoy)'
  },
  {
    id: 'game2',
    title: 'La Taberna "Conquistador Ebrio"',
    original3DGame: 'Tales of Ramírez: Secret of Tavern 3D',
    year: '2004',
    genre: 'Simulador de Diálogos Piratas',
    difficulty: 'Fácil',
    emoji: '🍺',
    description: '¡Pedro se muere de sed! Une las piezas de madera para formar las terminaciones de verbos regulares y ganar una sangría fría.',
    grammarTheme: 'Conjugación de verbos regulares (-ar, -er, -ir)'
  },
  {
    id: 'game3',
    title: 'Duelo de Espadas con Don Álvaro',
    original3DGame: 'Ramírez Arena: Fencing Tournament 3D',
    year: '2003',
    genre: 'Combate 3D de esgrima',
    difficulty: 'Medio',
    emoji: '⚔️',
    description: '¡Don Álvaro te acusa de mentiroso! Detén sus estocadas eligiendo los escudos con formas de Imperfecto y Perfecto a toda velocidad.',
    grammarTheme: 'Reconocimiento auditivo de formas verbales'
  },
  {
    id: 'game4',
    title: 'La Maldición del Galeón de Oro',
    original3DGame: 'Ramírez & Blackbeard: Sea Battles 3D',
    year: '2005',
    genre: 'Supervivencia naval en tiempo real',
    difficulty: 'Medio',
    emoji: '⛵',
    description: '¡La armada real está bombardeando el galeón! Repara las velas eligiendo los participios irregulares correctos.',
    grammarTheme: 'Participios irregulares (Perfecto) y verbos (Imperfecto)'
  },
  {
    id: 'game5',
    title: 'El Templo del Sol en Chichén Itzá',
    original3DGame: 'Ramírez: Indiana Mysteries 3D',
    year: '2002',
    genre: 'Aventura 3D de exploración',
    difficulty: 'Difícil',
    emoji: '🗿',
    description: 'Los glifos mayas guardan el secreto del oro eterno. Elige Perfecto e Imperfecto en el relato de Pedro para abrir la tumba de oro.',
    grammarTheme: 'Uso contextual de tiempos pasados (Hábitos vs Hechos terminados)'
  },
  {
    id: 'game6',
    title: 'El Tribunal de Sevilla',
    original3DGame: 'Spanish Justice: Phoenix Ramírez 3D',
    year: '2006',
    genre: 'Simulador judicial dramático',
    difficulty: 'Difícil',
    emoji: '⚖️',
    description: '¡Te juzgan por piratería! Encuentra y corrige los graves fallos gramaticales en la coartada de Pedro antes de la sentencia final.',
    grammarTheme: 'Corrección de errores y auditoría de tiempos verbales pasados'
  }
];

const HABER_CONJUGATIONS = {
  yo: 'he',
  tú: 'has',
  él: 'ha',
  nosotros: 'hemos',
  vosotros: 'habéis',
  ellos: 'han'
};

const VERB_SANDBOX_TEMPLATES: Record<string, {
  arerir: 'ar' | 'er' | 'ir';
  meaning: string;
  perfectoPart: string;
  imperfectoEnding: string; // root + this for ending of yo
  imperfectoIrregular?: string[]; // yo, tu, el, nos, vos, ellos
}> = {
  hablar: { arerir: 'ar', meaning: 'hablar con alguien', perfectoPart: 'hablado', imperfectoEnding: 'aba' },
  comer: { arerir: 'er', meaning: 'ingerir alimentos', perfectoPart: 'comido', imperfectoEnding: 'ía' },
  vivir: { arerir: 'ir', meaning: 'habitar o existir', perfectoPart: 'vivido', imperfectoEnding: 'ía' },
  ser: { arerir: 'er', meaning: 'ser (esencia permanente)', perfectoPart: 'sido', imperfectoEnding: '', imperfectoIrregular: ['era', 'eras', 'era', 'éramos', 'erais', 'eran'] },
  ir: { arerir: 'ir', meaning: 'moverse de un lado a otro', perfectoPart: 'ido', imperfectoEnding: '', imperfectoIrregular: ['iba', 'ibas', 'iba', 'íbamos', 'ibais', 'iban'] },
  ver: { arerir: 'er', meaning: 'percibir con los ojos', perfectoPart: 'visto', imperfectoEnding: '', imperfectoIrregular: ['veía', 'veías', 'veía', 'veíamos', 'veíais', 'veían'] },
  hacer: { arerir: 'er', meaning: 'realizar o fabricar algo', perfectoPart: 'hecho', imperfectoEnding: 'ía' },
  escribir: { arerir: 'ir', meaning: 'plasmar palabras con letras', perfectoPart: 'escrito', imperfectoEnding: 'ía' }
};

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<'menu' | 'intro' | 'playing' | 'completed' | 'summary'>('menu');
  const [activeGame, setActiveGame] = useState<GameMetadata | null>(null);
  const [totalScore, setTotalScore] = useState<number>(() => {
    return parseInt(localStorage.getItem('pedro_total_score') || '0', 10);
  });
  const [completedGames, setCompletedGames] = useState<GameId[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('pedro_completed_games') || '[]');
    } catch {
      return [];
    }
  });

  const [soundMuted, setSoundMuted] = useState<boolean>(() => {
    return localStorage.getItem('pedro_sound_muted') === 'true';
  });

  const [showJournal, setShowJournal] = useState<boolean>(false);
  
  // Custom Game States
  const [gameScore, setGameScore] = useState<number>(0);
  const [gameStep, setGameStep] = useState<number>(0);
  const [gameLives, setGameLives] = useState<number>(3);
  const [gameFeedback, setGameFeedback] = useState<{ status: 'correct' | 'wrong' | 'idle', message: string }>({ status: 'idle', message: '' });

  // Sandbox State inside the Journal
  const [sandbox, setSandbox] = useState<SandboxState>({
    verb: 'hablar',
    pronoun: 'yo',
    tense: 'perfecto'
  });

  // Background Music Sequencer State
  const [musicPlaying, setMusicPlaying] = useState<boolean>(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const synthIntervalRef = useRef<any>(null);

  useEffect(() => {
    localStorage.setItem('pedro_total_score', totalScore.toString());
  }, [totalScore]);

  useEffect(() => {
    localStorage.setItem('pedro_completed_games', JSON.stringify(completedGames));
  }, [completedGames]);

  useEffect(() => {
    sounds.setMuted(soundMuted);
    localStorage.setItem('pedro_sound_muted', soundMuted ? 'true' : 'false');
  }, [soundMuted]);

  // Handle auto browser audio blockages gracefully
  const toggleMuteAll = () => {
    sounds.playCoin();
    setSoundMuted(!soundMuted);
  };

  // Fun background synthesizer sequencer (8-step Sea Shanty minor loop in Web Audio)
  const togglePirateMusic = () => {
    if (musicPlaying) {
      if (synthIntervalRef.current) clearInterval(synthIntervalRef.current);
      setMusicPlaying(false);
      return;
    }

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      audioContextRef.current = ctx;

      // Am, Dm, E7, Am chord progression notes
      const melody = [
        220, 261.63, 329.63, 220, // Am notes (A2, C3, E3, A2)
        293.66, 349.23, 440, 293.66, // Dm notes (D3, F3, A3, D3)
        246.94, 311.13, 392.00, 493.88, // E7 notes (B2, D#3, G3, B3)
        220, 329.63, 440, 523.25 // Am resolution (A2, E3, A3, C4)
      ];
      
      let step = 0;
      setMusicPlaying(true);

      synthIntervalRef.current = setInterval(() => {
        if (soundMuted) return;
        
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const baseGain = ctx.createGain();
        
        // Soft volume to not annoy
        baseGain.gain.setValueAtTime(0.015, now);
        baseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

        // Classic retro triangle wave (feels very retro pirate game)
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(melody[step % melody.length], now);
        
        osc.connect(baseGain);
        baseGain.connect(ctx.destination);
        
        osc.start(now);
        osc.stop(now + 0.4);
        
        step++;
      }, 500);

    } catch (e) {
      console.warn("Synth initialization failed", e);
    }
  };

  useEffect(() => {
    return () => {
      if (synthIntervalRef.current) clearInterval(synthIntervalRef.current);
    };
  }, []);

  // --- PEDRO CHAR EXPRESSION MANAGER ---
  // returns appropriate visual emojis and color states representing Pedro de Ramirez's funny 3D character mood
  const getPedroExpression = () => {
    if (currentScreen === 'menu') {
      return {
        face: "🥴",
        label: "Pedro presumido",
        quote: "¡Hola! ¡Pasa, amigo! ¡Mira las portadas de mis 6 grandes obras maestras de los videojuegos en 3D! ¡Elige cualquier juego y comenzaremos las lecciones de español al son de los doblones de oro!",
        bg: "from-amber-600/30 to-yellow-600/10",
        eyes: "rotate-0"
      };
    }
    if (showJournal) {
      return {
        face: "🧐",
        label: "Pedro Catedrático",
        quote: "¡Por mi sombrero, la gramática es más fácil que quitarle el ron a los esqueletos piratas! ¡Gira mi Conjugador Interactivo para entenderlo todo!",
        bg: "from-blue-600/30 to-indigo-600/10",
        eyes: "scale-105"
      };
    }
    if (currentScreen === 'completed') {
      return {
        face: "🤠",
        label: "Pedro Triunfador",
        quote: "¡Formidable! ¡Mis viejos discos de 3D brillan de nuevo con oro! Has ganado una montaña de doblones españoles. ¡El Inquisidor se muerde los codos!",
        bg: "from-emerald-600/30 to-teal-600/10",
        eyes: "animate-bounce"
      };
    }
    if (gameFeedback.status === 'correct') {
      return {
        face: "😎",
        label: "Pedro Orgulloso",
        quote: "¡Olé! ¡Eso ha sido endemoniadamente filigrano! ¡Mi espada de oro no brillaba tanto desde las guerras del Caribe!",
        bg: "from-green-600/30 to-emerald-600/10",
        eyes: "scale-110"
      };
    }
    if (gameFeedback.status === 'wrong') {
      return {
        face: "😱",
        label: "Pedro en Pánico",
        quote: "¡Ay de mí! ¡Caramba! ¡El peligro está cerca! ¡Mis bigotes tiemblan de miedo! ¡Revisa la chuleta en el Diario!",
        bg: "from-rose-600/30 to-red-600/10",
        eyes: "animate-shake"
      };
    }
    
    // Default by Game context
    if (activeGame) {
      switch(activeGame.id) {
        case 'game1':
          return { face: "🏃", label: "Pedro Fugitivo", quote: "¡Madre mía! ¡Esa roca de piedra parece muy pesada! ¡Rápido, clasifica las palabras!", bg: "from-amber-600/30 to-yellow-600/10", eyes: "animate-pulse" };
        case 'game2':
          return { face: "🤤", label: "Pedro Sediento", quote: "¡La Señora Teresa es muy severa, pero su paella huele divina! ¡Ayúdame a formular la terminación correcta!", bg: "from-orange-600/30 to-amber-600/10", eyes: "animate-bounce" };
        case 'game3':
          return { face: "😡", label: "Pedro Rebelde", quote: "¡Don Álvaro cree que digo tonterías! ¡Elige el escudo correcto: Imperfecto o Perfecto!", bg: "from-cyan-600/30 to-teal-600/10", eyes: "rotate-6" };
        case 'game4':
          return { face: "⚓", label: "Pedro Capitán", quote: "¡Agujero a babor! ¡Coge las tablas con los participios irregulares y tapa la brecha!", bg: "from-sky-600/30 to-blue-600/10", eyes: "animate-pulse" };
        case 'game5':
          return { face: "🕵️", label: "Pedro Arqueólogo", quote: "Las paredes de este templo antiguo están escritas con mis grandes hazañas pasadas. ¡Restaura los tiempos verbales para resolver el código!", bg: "from-purple-600/30 to-fuchsia-600/10", eyes: "scale-95" };
        case 'game6':
          return { face: "👨‍⚖️", label: "Pedro Acusado", quote: "¡Señoría! Yo no robé el barco, yo solo... ¡lo tomé prestado para dar una vuelta! ¡Abogado, señáleles los errores en el testimonio!", bg: "from-slate-600/30 to-zinc-600/10", eyes: "translate-y-1" };
      }
    }
    return {
      face: "😉",
      label: "Pedro Ramírez",
      quote: "Siempre estoy listo para ayudar a los jóvenes caballeros a aprender español. ¡Dale rápido al inicio!",
      bg: "from-amber-600/30 to-yellow-600/10",
      eyes: ""
    };
  };

  const currentPedro = getPedroExpression();

  // --- RESTART GAME PROCESS ---
  const launchGameIntro = (game: GameMetadata) => {
    sounds.playCoin();
    setActiveGame(game);
    setCurrentScreen('intro');
    // reset game scores
    setGameScore(0);
    setGameStep(0);
    setGameLives(3);
    setGameFeedback({ status: 'idle', message: '' });
  };

  const startPlayingGame = () => {
    sounds.playJump();
    setCurrentScreen('playing');
    setGameStep(0);
    setGameScore(0);
    setGameLives(3);
    setGameFeedback({ status: 'idle', message: '' });
  };

  const handleLevelFinished = (isVictory: boolean, earnedDoubloons: number) => {
    if (isVictory) {
      sounds.playFanfare();
      setTotalScore(prev => prev + earnedDoubloons);
      if (activeGame && !completedGames.includes(activeGame.id)) {
        setCompletedGames(prev => [...prev, activeGame.id]);
      }
      setCurrentScreen('completed');
    } else {
      sounds.playError();
      setGameFeedback({
        status: 'wrong',
        message: '¡Caramba! Has agotado todas las vidas. ¡Pero no te rindas, lee el Diario de Pedro de Ramírez e inténtalo de nuevo!'
      });
      // stay on game screen or show fail modal but we keep playing screen with Retry button
    }
  };

  // --- INDIVIDUAL MINI-GAME HANDLERS & QUESTIONS ---

  // --- GAME 1 DATA (El Dorado Sorting) ---
  const game1Cards = [
    { text: 'Antes(imperf)', answer: 'imperfecto', tip: 'Indica repetición y hábito en el pasado lejano.' },
    { text: 'Hoy', answer: 'perfecto', tip: 'El período de tiempo incluye el día de hoy.' },
    { text: 'Esta semana', answer: 'perfecto', tip: 'Intervalo de tiempo reciente, conectado al presente.' },
    { text: 'Siempre', answer: 'imperfecto', tip: 'Hábito constante en el pasado.' },
    { text: 'Últimamente', answer: 'perfecto', tip: 'Habla de acontecimientos recientes y repetitivos.' },
    { text: 'De pequeño', answer: 'imperfecto', tip: 'Marcador temporal para describir un periodo de la infancia.' },
    { text: 'Este año', answer: 'perfecto', tip: 'El año no ha terminado, incluye el tiempo actual.' },
    { text: 'Todos los lunes', answer: 'imperfecto', tip: 'Rutina regular del pasado.' }
  ];

  const handleGame1Answer = (selected: 'perfecto' | 'imperfecto') => {
    if (gameFeedback.status !== 'idle') return;
    const currentCard = game1Cards[gameStep];
    const isCorrect = currentCard.answer === selected;

    if (isCorrect) {
      sounds.playJump();
      sounds.playCoin();
      setGameScore(prev => prev + 10);
      setGameFeedback({ status: 'correct', message: `¡Sí! El marcador "${currentCard.text}" pertenece a ${selected === 'perfecto' ? 'Pretérito Perfecto' : 'Pretérito Imperfecto'}.` });
    } else {
      sounds.playError();
      setGameLives(prev => prev - 1);
      setGameFeedback({ status: 'wrong', message: `¡Uy! En realidad, "${currentCard.text}" es indicador de ${currentCard.answer === 'perfecto' ? 'Pretérito Perfecto' : 'Pretérito Imperfecto'}.` });
    }

    setTimeout(() => {
      setGameFeedback({ status: 'idle', message: '' });
      if (gameLives - (isCorrect ? 0 : 1) <= 0) {
        handleLevelFinished(false, 0);
      } else if (gameStep + 1 >= game1Cards.length) {
        handleLevelFinished(true, 50);
      } else {
        setGameStep(prev => prev + 1);
      }
    }, 2800);
  };

  // --- GAME 2 DATA (Tavern Build - Syllabus) ---
  const game2Questions = [
    {
      sentence: 'Esta tarde nosotros ________ (comer) una deliciosa paella.',
      tense: 'perfecto',
      correctParts: ['hemos', 'comido'],
      options: ['hemos', 'comido', 'habíamos', 'comía', 'has', 'comiendo'],
      tip: 'Los tiempos del Perfecto se construyen usando "haber" + participio en -ido.'
    },
    {
      sentence: 'Antes Pedro ________ (vivir) en una pequeña choza de madera.',
      tense: 'imperfecto',
      correctParts: ['vivía'],
      options: ['vivía', 'vivías', 'ha vivido', 'vivido', 'vivía', 'vivíamos'],
      tip: '"Antes" requiere Imperfecto. Para verbos en -ir, la terminación es "ía" para yo/él.'
    },
    {
      sentence: '¿Tú ________ (hablar) con el barman esta mañana?',
      tense: 'perfecto',
      correctParts: ['has', 'hablado'],
      options: ['he', 'has', 'hablado', 'hablaba', 'hablabas', 'hablado'],
      tip: 'Para el pronombre "tú", el verbo auxiliar es "has", y el participio es "hablado".'
    },
    {
      sentence: 'De niños, vosotros siempre ________ (beber) jugo de piña.',
      tense: 'imperfecto',
      correctParts: ['bebíais'],
      options: ['bebíamos', 'bebíais', 'bebían', 'habéis bebido', 'bebía'],
      tip: '"De niños" indica acción regular en pasado, la forma de vosotros es "bebíais".'
    }
  ];

  const [selectedTokens, setSelectedTokens] = useState<string[]>([]);

  const handleGame2TokenClick = (token: string) => {
    if (gameFeedback.status !== 'idle') return;
    
    // Toggle token selection
    let nextTokens;
    if (selectedTokens.includes(token)) {
      nextTokens = selectedTokens.filter(t => t !== token);
    } else {
      nextTokens = [...selectedTokens, token];
    }
    setSelectedTokens(nextTokens);
    sounds.playCoin();
  };

  const handleGame2Submit = () => {
    if (gameFeedback.status !== 'idle') return;
    const currentQ = game2Questions[gameStep];
    
    // Check if selected tokens exactly match the correct ones (regardless of order, but order is usually nicer. Let's do sort comparison or exact array contents)
    const isCorrect = currentQ.correctParts.length === selectedTokens.length &&
                      currentQ.correctParts.every(part => selectedTokens.includes(part));

    if (isCorrect) {
      sounds.playSuccess();
      setGameScore(prev => prev + 15);
      setGameFeedback({ status: 'correct', message: '¡Excelente! ¡El tónico se ha preparado según la receta gramatical perfecta!' });
    } else {
      sounds.playError();
      setGameLives(prev => prev - 1);
      setGameFeedback({ status: 'wrong', message: `¡Ay de mí, señor! La respuesta correcta era: "${currentQ.correctParts.join(' ')}". La Señora Teresa no está contenta.` });
    }

    setTimeout(() => {
      setSelectedTokens([]);
      setGameFeedback({ status: 'idle', message: '' });
      if (gameLives - (isCorrect ? 0 : 1) <= 0) {
        handleLevelFinished(false, 0);
      } else if (gameStep + 1 >= game2Questions.length) {
        handleLevelFinished(true, 60);
      } else {
        setGameStep(prev => prev + 1);
      }
    }, 3200);
  };


  // --- GAME 3 DATA (Fencing Duel shield selection) ---
  const game3Phrases = [
    { phrase: '¡Este mes hemos ganado tres batallas!', tense: 'perfecto', explain: 'Hemos ganado = Perfecto (este mes no ha terminado)' },
    { phrase: '¡Antes yo cruzaba los mares con orgullo!', tense: 'imperfecto', explain: 'Cruzaba = Imperfecto (acción habitual en el pasado)' },
    { phrase: '¿Alguna vez has buscado tesoros en Cuba?', tense: 'perfecto', explain: 'Has buscado = Perfecto (experiencia de vida general)' },
    { phrase: 'Mi barco viejo tenía velas rojas.', tense: 'imperfecto', explain: 'Tenía = Imperfecto (descripción de estado en pasado)' },
    { phrase: '¡Hoy don Álvaro ha perdido su brújula!', tense: 'perfecto', explain: 'Ha perdido = Perfecto (acción realizada hoy)' },
    { phrase: 'De joven yo no sabía nada de piratería.', tense: 'imperfecto', explain: 'Sabía = Imperfecto (estado mental o conocimiento habitual)' },
    { phrase: '¡Esta tarde habéis tomado mi mapa!', tense: 'perfecto', explain: 'Habéis tomado = Perfecto (acción de esta tarde)' }
  ];

  const handleGame3Shield = (selected: 'perfecto' | 'imperfecto') => {
    if (gameFeedback.status !== 'idle') return;
    const currentP = game3Phrases[gameStep];
    const isCorrect = currentP.tense === selected;

    if (isCorrect) {
      sounds.playSwordClash();
      setGameScore(prev => prev + 10);
      setGameFeedback({ status: 'correct', message: `¡Bloqueo! ¡Has parado el ataque! ${currentP.explain}` });
    } else {
      sounds.playError();
      setGameLives(prev => prev - 1);
      setGameFeedback({ status: 'wrong', message: `¡Clash! ¡Has recibido una estocada! En realidad, aquí es: ${currentP.explain}` });
    }

    setTimeout(() => {
      setGameFeedback({ status: 'idle', message: '' });
      if (gameLives - (isCorrect ? 0 : 1) <= 0) {
        handleLevelFinished(false, 0);
      } else if (gameStep + 1 >= game3Phrases.length) {
        handleLevelFinished(true, 70);
      } else {
        setGameStep(prev => prev + 1);
      }
    }, 2800);
  };

  // --- GAME 4 DATA (Irregular Ship Sails Planks) ---
  const game4Questions = [
    {
      sentence: 'Esta mañana Pedro de Ramírez _________ (hacer) una tontería.',
      variants: ['ha hecho', 'ha hacido', 'hacía', 'hizo'],
      correct: 'ha hecho',
      note: 'Hacer tiene un participio irregular: hecho. Por lo tanto, "ha hecho".'
    },
    {
      sentence: 'Antes nosotros siempre _________ (ser) muy amigos con el mar.',
      variants: ['hemos sido', 'eramos', 'éramos', 'íbamos'],
      correct: 'éramos',
      note: '"Antes" requiere Imperfecto. Ser tiene la forma irregular "éramos" (¡con acento escrito!).'
    },
    {
      sentence: '¡Mira! El pirata del barco vecino ya _________ (abrir) el cofre.',
      variants: ['ha abrido', 'ha abierto', 'abría', 'abre'],
      correct: 'ha abierto',
      note: 'Tiempo Perfecto. El verbo abrir tiene un participio irregular: abierto.'
    },
    {
      sentence: 'Cuando Pedro era pequeño, él _________ (ir) a menudo a la adivina.',
      variants: ['iba', 'ibas', 'ha ido', 'veía'],
      correct: 'iba',
      note: 'Para "Pedro" (él) en Imperfecto, la forma irregular es "iba" del verbo ir.'
    },
    {
      sentence: 'Pedro y Juan, ¿_________ (escribir) la carta al rey esta semana?',
      variants: ['habéis escrito', 'habéis escribido', 'escribíais', 'hemos escrito'],
      correct: 'habéis escrito',
      note: '"Esta semana" es de Perfecto. Escribir tiene el participio escrito.'
    }
  ];

  const handleGame4Variant = (variant: string) => {
    if (gameFeedback.status !== 'idle') return;
    const currentQ = game4Questions[gameStep];
    const isCorrect = currentQ.correct === variant;

    if (isCorrect) {
      sounds.playSuccess();
      setGameScore(prev => prev + 15);
      setGameFeedback({ status: 'correct', message: `¡Excelente! ¡La tabla encaja y tapa el agujero! ${currentQ.note}` });
    } else {
      sounds.playError();
      setGameLives(prev => prev - 1);
      setGameFeedback({ status: 'wrong', message: `¡Caramba! ¡El agua está entrando! La opción correcta es: "${currentQ.correct}". ${currentQ.note}` });
    }

    setTimeout(() => {
      setGameFeedback({ status: 'idle', message: '' });
      if (gameLives - (isCorrect ? 0 : 1) <= 0) {
        handleLevelFinished(false, 0);
      } else if (gameStep + 1 >= game4Questions.length) {
        handleLevelFinished(true, 80);
      } else {
        setGameStep(prev => prev + 1);
      }
    }, 3200);
  };

  // --- GAME 5 DATA (Chichen Itza Mayan Code Text Passage) ---
  const game5Questions = [
    {
      label: 'Tabla 1 (Sobre la infancia de Pedro)',
      sentence: 'Cuando yo era niño, siempre _____ (soñar) con excavar ruinas.',
      options: ['he soñado', 'soñaba', 'sueño'],
      correct: 'soñaba',
      explain: 'Hábito repetitivo de la infancia en pasado -> Imperfecto.'
    },
    {
      label: 'Tabla 2 (La atmósfera del templo)',
      sentence: 'El templo _____ (ser) muy misterioso y tenebroso en el pasado.',
      options: ['ha sido', 'era', 'fui'],
      correct: 'era',
      explain: 'Descripción del entorno en el pasado -> Imperfecto.'
    },
    {
      label: 'Tabla 3 (Éxito del equipo hoy)',
      sentence: 'Pero esta mañana mis amigos y yo finalmente _____ (encontrar) el portal tridimensional.',
      options: ['hemos encontrado', 'encontrábamos', 'encontramos'],
      correct: 'hemos encontrado',
      explain: 'Acción realizada esta mañana (esta mañana) -> Pretérito Perfecto.'
    },
    {
      label: 'Tabla 4 (El caso de la llave sagrada)',
      sentence: '¡Mira! Yo ya _____ (poner) la llave de esmeralda en el altar.',
      options: ['he puesto', 'ponía', 'puesto'],
      correct: 'he puesto',
      explain: 'La palabra "ya" indica Perfecto reciente con participio irregular puesto.'
    },
    {
      label: 'Tabla 5 (Comparación del viejo Pedro)',
      sentence: 'Antes yo _____ (ver) fantasmas cada mañana, pero hoy soy valiente.',
      options: ['he visto', 'veía', 'visto'],
      correct: 'veía',
      explain: 'Hábito anterior "Antes veía" -> Imperfecto.'
    }
  ];

  const handleGame5Option = (option: string) => {
    if (gameFeedback.status !== 'idle') return;
    const currentQ = game5Questions[gameStep];
    const isCorrect = currentQ.correct === option;

    if (isCorrect) {
      sounds.playSuccess();
      setGameScore(prev => prev + 20);
      setGameFeedback({ status: 'correct', message: `¡El jeroglífico antiguo brilla con oro! ${currentQ.explain}` });
    } else {
      sounds.playError();
      setGameLives(prev => prev - 1);
      setGameFeedback({ status: 'wrong', message: `¡Los ídolos no están contentos! Correcto: "${currentQ.correct}". ${currentQ.explain}` });
    }

    setTimeout(() => {
      setGameFeedback({ status: 'idle', message: '' });
      if (gameLives - (isCorrect ? 0 : 1) <= 0) {
        handleLevelFinished(false, 0);
      } else if (gameStep + 1 >= game5Questions.length) {
        handleLevelFinished(true, 90);
      } else {
        setGameStep(prev => prev + 1);
      }
    }, 3200);
  };

  // --- GAME 6 DATA (Courtroom highlight correction) ---
  const game6Alibi = [
    {
      id: 0,
      badText: 'Esta semana yo ROBABA el mapa real del Gobernador.',
      corrected: 'Esta semana yo he robado el mapa real del Gobernador.',
      explanation: '¡El marcador "esta semana" requiere Pretérito Perfecto, no Imperfecto!',
      fixedPlaceholder: 'he robado',
      isError: true
    },
    {
      id: 1,
      badText: 'Antes yo ERA un pirata con mala fama, eso es verdad.',
      corrected: 'Antes yo ERA un pirata con mala fama, eso es verdad.',
      explanation: '¡Todo correcto! "Antes" indica estado habitual en pasado, aquí se necesita Imperfecto.',
      fixedPlaceholder: 'era',
      isError: false
    },
    {
      id: 2,
      badText: 'Esta mañana don Álvaro y yo HEMOS HACIDO las paces con ron.',
      corrected: 'Esta mañana don Álvaro y yo hemos hecho las paces con ron.',
      explanation: '¡La gramática es correcta, pero el participio de hacer es irregular: "hecho", no "hacido"!',
      fixedPlaceholder: 'hemos hecho',
      isError: true
    },
    {
      id: 3,
      badText: 'Hoy yo HABLÉ con la Princesa de España.',
      corrected: 'Hoy yo HE HABLADO con la Princesa de España.',
      explanation: '¡"Hoy" requiere Pretérito Perfecto Compuesto ("he hablado") en el español académico!',
      fixedPlaceholder: 'he hablado',
      isError: true
    },
    {
      id: 4,
      badText: 'De niño mi abuelo me DECÍA que busque la verdad.',
      corrected: 'De niño mi abuelo me DECÍA que busque la verdad.',
      explanation: '¡Todo correcto! La expresión "De niño" combina perfectamente con Imperfecto (decía).',
      fixedPlaceholder: 'decía',
      isError: false
    }
  ];

  // Store which items have been interacted with or checked
  const [solvedErrors, setSolvedErrors] = useState<number[]>([]);
  const [selectedInquisitionPart, setSelectedInquisitionPart] = useState<number | null>(null);

  const handleInquisitionClick = (index: number) => {
    sounds.playCoin();
    setSelectedInquisitionPart(index);
  };

  const handleFixClaim = (isAccuseOfError: boolean) => {
    if (selectedInquisitionPart === null || gameFeedback.status !== 'idle') return;
    const documentPart = game6Alibi[selectedInquisitionPart];
    
    const wasCorrectGuess = documentPart.isError === isAccuseOfError;

    if (wasCorrectGuess) {
      sounds.playSuccess();
      setGameScore(prev => prev + 25);
      setSolvedErrors(prev => [...prev, selectedInquisitionPart]);
      setGameFeedback({
        status: 'correct',
        message: documentPart.isError 
          ? `¡Bravo! ¡Has descubierto la mentira en el alegato! La forma correcta es: "${documentPart.fixedPlaceholder}".` 
          : `¡Correcto! Has confirmado la legitimidad de la frase: "${documentPart.badText}".`
      });
    } else {
      sounds.playError();
      setGameLives(prev => prev - 1);
      setGameFeedback({
        status: 'wrong',
        message: documentPart.isError 
          ? `¡El juez frunce el ceño! Había un gran error en esta frase: "${documentPart.explanation}"` 
          : `¡El juez grita: Objeción denegada! Esta frase es perfectamente correcta.`
      });
    }

    setTimeout(() => {
      setGameFeedback({ status: 'idle', message: '' });
      setSelectedInquisitionPart(null);
      
      const totalDecisionsCount = solvedErrors.length + (wasCorrectGuess ? 1 : 0);
      
      if (gameLives - (wasCorrectGuess ? 0 : 1) <= 0) {
        handleLevelFinished(false, 0);
      } else if (totalDecisionsCount >= 5) {
        handleLevelFinished(true, 100);
      }
    }, 3500);
  };

  // Reset progress entirely to play again
  const handleFullReset = () => {
    sounds.playFanfare();
    if (window.confirm("¿Estás seguro de que quieres restablecer tus logros y doblones de oro?")) {
      setTotalScore(0);
      setCompletedGames([]);
      setCurrentScreen('menu');
      localStorage.removeItem('pedro_total_score');
      localStorage.removeItem('pedro_completed_games');
    }
  };

  // Trigger sound effect on sandbox compile
  const getSandboxOutput = () => {
    const verbObj = VERB_SANDBOX_TEMPLATES[sandbox.verb];
    if (!verbObj) return "";
    
    if (sandbox.tense === 'perfecto') {
      const auxiliary = HABER_CONJUGATIONS[sandbox.pronoun as keyof typeof HABER_CONJUGATIONS];
      const participle = verbObj.perfectoPart;
      return `${auxiliary} ${participle}`;
    } else {
      // Preterito Imperfecto calculation
      if (verbObj.imperfectoIrregular) {
        // Ser, Ir, Ver cases
        const idx = ['yo', 'tú', 'él', 'nosotros', 'vosotros', 'ellos'].indexOf(sandbox.pronoun);
        return verbObj.imperfectoIrregular[idx !== -1 ? idx : 0];
      }
      
      // Regular and and partial helpers
      const pronounIdx = ['yo', 'tú', 'él', 'nosotros', 'vosotros', 'ellos'].indexOf(sandbox.pronoun);
      const isAR = verbObj.arerir === 'ar';
      
      const endingsAR = ['aba', 'abas', 'aba', 'ábamos', 'abais', 'aban'];
      const endingsERIR = ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'];
      
      const ending = isAR ? endingsAR[pronounIdx] : endingsERIR[pronounIdx];
      
      // find verb stem
      const stem = sandbox.verb.slice(0, -2);
      return `${stem}${ending}`;
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2F231B] font-sans flex flex-col selection:bg-[#E67E51] selection:text-white overflow-x-hidden">
      
      {/* HEADER BAR */}
      <header className="sticky top-0 z-40 bg-[#E67E51] text-white border-b border-[#D16238] px-4 py-3 flex items-center justify-between shadow-md">
        <div 
          onClick={() => { sounds.playCoin(); setCurrentScreen('menu'); }} 
          className="flex items-center gap-2 cursor-pointer group"
          id="header-brand"
        >
          <div className="bg-[#D16238] p-2 rounded-lg shadow-inner group-hover:rotate-12 transition-transform duration-300">
            <Compass className="w-5 h-5 text-white stroke-[2.5]" />
          </div>
          <div>
            <h1 className="font-serif text-lg font-black tracking-wider text-white">
              PEDRO DE RAMÍREZ
            </h1>
            <p className="text-[10px] font-mono text-[#FFE6DC] -mt-1 tracking-widest uppercase">
              Spanish Tense Collector 3D
            </p>
          </div>
        </div>

        {/* STATS & QUICK ACTIONS */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 bg-[#D16238] border border-[#B84E27] px-3 py-1.5 rounded-full" id="stats-doubloons">
            <div className="w-5 h-5 rounded-full bg-[#FAF7F0] flex items-center justify-center font-bold text-[#E67E51] shadow-sm text-xs">
              $
            </div>
            <span className="text-sm font-mono text-[#FFF2EB] font-bold">{totalScore}</span>
            <span className="text-[10px] text-[#FFE6DC] font-serif">doblones</span>
          </div>

          {/* Sound, Music, and Library controls */}
          <div className="flex items-center gap-2">
            <button 
              onClick={togglePirateMusic}
              className={`p-2 rounded-lg border text-xs flex items-center gap-1 transition-all ${
                musicPlaying 
                  ? 'bg-white text-[#E67E51] border-white font-bold' 
                  : 'bg-[#D16238] text-[#FFE6DC] border-[#B84E27] hover:bg-[#C0512A]'
              }`}
              title="Música retro de fondo"
              id="btn-music"
            >
              <Flame className={`w-4 h-4 ${musicPlaying ? 'animate-bounce text-[#FFD366]' : ''}`} />
              <span className="hidden md:inline font-mono text-[9px] uppercase tracking-wider">Banda sonora pirata</span>
            </button>

            <button 
              onClick={toggleMuteAll}
              className="p-2 rounded-lg bg-[#D16238] hover:bg-[#C0512A] text-white border border-[#B84E27] transition-colors"
              title={soundMuted ? "Activar sonidos" : "Silenciar sonidos"}
              id="btn-mute"
            >
              {soundMuted ? <VolumeX className="w-4 h-4 text-[#FFB399]" /> : <Volume2 className="w-4 h-4 text-emerald-200" />}
            </button>

            <button 
              onClick={() => { sounds.playCoin(); setShowJournal(!showJournal); }}
              className={`relative px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-all ${
                showJournal 
                  ? 'bg-[#4A7055] text-white font-bold shadow-md border-b-2 border-[#3E5C46]' 
                  : 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
              }`}
              id="btn-journal"
            >
              <BookOpen className="w-4 h-4" />
              <span>Manual de Gramática</span>
              {showJournal && (
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-400 animate-ping" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* GRAMMAR JOURNAL DRAWER (Slides down elegantly) */}
      <AnimatePresence>
        {showJournal && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-[#FAF7F0] border-b-2 border-[#D16238]/30 text-[#2F231B] overflow-hidden shadow-xl relative"
            id="grammar-journal"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(230,126,81,0.05),transparent_50%)] pointer-events-none" />
            <div className="max-w-7xl mx-auto px-6 py-8">
              <div className="flex flex-col lg:flex-row gap-8">
                
                {/* Visual Cheat Sheet Left */}
                <div className="flex-1 space-y-6">
                  <div className="flex items-center gap-3 border-b border-[#E0DBCF] pb-2">
                    <GraduationCap className="w-6 h-6 text-[#E67E51]" />
                    <h3 className="font-serif text-xl tracking-wider text-[#D96B43] font-bold">
                      Pergaminos de Oro de Pedro: Imperfecto vs Perfecto
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* IMPERFECT ZONE */}
                    <div className="bg-[#FDFBF7] border border-[#E0DBCF] p-4 rounded-xl relative shadow-sm">
                      <div className="absolute top-2 right-2 bg-[#E67E51]/10 px-2 py-0.5 rounded text-[9px] font-mono uppercase text-[#D96B43] font-semibold">
                        Descripciones y hábitos
                      </div>
                      <h4 className="font-serif text-[#D96B43] text-base font-bold mb-2">
                        1. Pretérito Imperfecto
                      </h4>
                      <p className="text-xs text-[#5C4D41] leading-relaxed mb-3">
                        Se utiliza para acciones repetitivas, condiciones de fondo en el pasado y descripciones («Antes yo navegaba a menudo en barcos»).
                      </p>
                      
                      <div className="space-y-2 text-xs">
                        <div className="bg-[#FAF7F0] p-2 rounded border border-[#E0DBCF]">
                          <strong className="text-[#D96B43]">Clues (Marcadores):</strong> Antes, Siempre, De niño, Todos los lunes.
                        </div>
                        <div className="bg-[#FAF7F0] p-2 rounded border border-[#E0DBCF]">
                          <strong className="text-[#D96B43]">Terminaciones:</strong>
                          <ul className="list-disc list-inside mt-1 space-y-0.5 text-[#5C4D41]">
                            <li>-AR (hablar): <span className="text-[#E67E51] font-mono font-semibold">-aba, -abas, -aba, -ábamos</span></li>
                            <li>-ER/-IR (comer): <span className="text-[#E67E51] font-mono font-semibold">-ía, -ías, -ía, -íamos</span></li>
                          </ul>
                        </div>
                        <div className="bg-red-50 p-2 rounded border border-red-200 text-red-800">
                          <strong>Solo 3 excepciones:</strong> <span className="font-mono">ser (era), ir (iba), ver (veía)</span>.
                        </div>
                      </div>
                    </div>

                    {/* PERFECT COMPUESTO ZONE */}
                    <div className="bg-[#FDFBF7] border border-[#E0DBCF] p-4 rounded-xl relative shadow-sm">
                      <div className="absolute top-2 right-2 bg-[#4A7055]/10 px-2 py-0.5 rounded text-[9px] font-mono uppercase text-[#4A7055] font-semibold">
                        Relacionado con el Presente
                      </div>
                      <h4 className="font-serif text-[#4A7055] text-base font-bold mb-2">
                        2. Pretérito Perfecto Compuesto
                      </h4>
                      <p className="text-xs text-[#5C4D41] leading-relaxed mb-3">
                        Se usa para eventos completados dentro de un período de tiempo que no ha terminado (hoy, esta semana, toda la vida).
                      </p>

                      <div className="space-y-2 text-xs">
                        <div className="bg-[#FAF7F0] p-2 rounded border border-[#E0DBCF]">
                          <strong className="text-[#4A7055]">Clues (Marcadores):</strong> Hoy, Esta semana, Últimamente, Ya, Nunca.
                        </div>
                        <div className="bg-[#FAF7F0] p-2 rounded border border-[#E0DBCF]">
                          <strong className="text-[#4A7055]">Fórmula:</strong> Haber + Participio (-ado/-ido).
                          <div className="font-mono text-[10px] text-[#6C594C] mt-1">
                            he, has, ha, hemos, habéis, han + hablado/comido
                          </div>
                        </div>
                        <div className="bg-amber-50 p-2 rounded border border-amber-100 text-[#D96B43]">
                          <strong>Participios irregulares:</strong> hacer (hecho), escribir (escrito), abrir (abierto), ver (visto).
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

                {/* SANDBOX CONJUGATOR RIGHT - VERY USEFUL AND COOL */}
                <div className="lg:w-[400px] bg-[#FDFBF7] border border-[#E0DBCF] p-5 rounded-2xl flex flex-col justify-between shadow-sm" id="journal-sandbox">
                  <div>
                    <h3 className="font-serif text-lg text-[#D96B43] mb-3 flex items-center gap-1.5 border-b border-[#EFECE5] pb-1.5">
                      <Sparkles className="w-4 h-4 text-[#E67E51]" />
                      Conjugador Interactivo
                    </h3>
                    <p className="text-xs text-[#6C594C] mb-4 leading-normal">
                      Elige los parámetros y el pergamino mágico mostrará la forma verbal perfecta. ¡Practica aquí!
                    </p>

                    {/* SELECTS CONTAINER */}
                    <div className="space-y-3">
                      <div>
                        <label className="text-[10px] text-[#6C594C] font-mono block mb-1 uppercase tracking-wider font-semibold">1. Pronombre (Sujeto)</label>
                        <div className="grid grid-cols-6 gap-1">
                          {['yo', 'tú', 'él', 'nosotros', 'vosotros', 'ellos'].map((p) => (
                            <button
                              key={p}
                              onClick={() => { sounds.playCoin(); setSandbox(prev => ({ ...prev, pronoun: p })); }}
                              className={"py-1 text-xs font-mono rounded font-medium capitalize border transition-all " + (
                                sandbox.pronoun === p 
                                  ? "bg-[#E67E51] text-white border-[#E67E51] font-bold shadow-sm" 
                                  : "bg-white border-[#E0DBCF] text-[#5C4D41] hover:bg-[#FAF7F0]"
                              )}
                            >
                              {p}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] text-[#6C594C] font-mono block mb-1 uppercase tracking-wider font-semibold">2. Verbo</label>
                        <div className="grid grid-cols-4 gap-1">
                          {Object.keys(VERB_SANDBOX_TEMPLATES).map((v) => (
                            <button
                              key={v}
                              onClick={() => { sounds.playCoin(); setSandbox(prev => ({ ...prev, verb: v })); }}
                              className={"py-1 px-1.5 text-xs font-mono rounded border transition-all truncate " + (
                                sandbox.verb === v 
                                  ? "bg-[#E67E51] text-white border-[#E67E51] font-bold shadow-sm" 
                                  : "bg-white border-[#E0DBCF] text-[#5C4D41] hover:bg-[#FAF7F0]"
                              )}
                              title={v + " (" + VERB_SANDBOX_TEMPLATES[v].meaning + ")"}
                            >
                              {v}
                            </button>
                          ))}
                        </div>
                        <span className="text-[10px] text-[#6C594C] mt-1 block">
                          Significado: <span className="text-[#D96B43] italic">{VERB_SANDBOX_TEMPLATES[sandbox.verb]?.meaning}</span>
                        </span>
                      </div>

                      <div>
                        <label className="text-[10px] text-[#6C594C] font-mono block mb-1 uppercase tracking-wider font-semibold">3. Tiempo verbal</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => { sounds.playCoin(); setSandbox(prev => ({ ...prev, tense: 'perfecto' })); }}
                            className={`py-1.5 rounded text-xs font-serif transition-all border ${
                              sandbox.tense === 'perfecto'
                                ? 'bg-[#4A7055] text-white border-[#4A7055] font-bold shadow-md'
                                : 'bg-white text-[#5C4D41] border-[#E0DBCF] hover:bg-[#FAF7F0]'
                            }`}
                          >
                            Pretérito Perfecto
                          </button>
                          <button
                            onClick={() => { sounds.playCoin(); setSandbox(prev => ({ ...prev, tense: 'imperfecto' })); }}
                            className={`py-1.5 rounded text-xs font-serif transition-all border ${
                              sandbox.tense === 'imperfecto'
                                ? 'bg-[#D96B43] text-white border-[#D96B43] font-bold shadow-md'
                                : 'bg-white text-[#5C4D41] border-[#E0DBCF] hover:bg-[#FAF7F0]'
                            }`}
                          >
                            Pretérito Imperfecto
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* DISPLAY SANDBOX FORMULA */}
                  <div className="mt-5 bg-[#FAF7F0] border-2 border-dashed border-[#E0DBCF] p-4 rounded-xl text-center relative overflow-hidden">
                    <span className="text-[9px] font-mono text-[#6C594C] absolute top-1 left-2 uppercase">Resultado</span>
                    <div className="font-serif text-lg font-bold text-[#D96B43] tracking-wide select-all">
                      {getSandboxOutput()}
                    </div>
                    <p className="text-[10px] text-[#5C4D41] mt-1.5">
                      En español se dice: <span className="italic text-[#E67E51]">"{sandbox.pronoun} {getSandboxOutput()}"</span>
                    </p>
                  </div>
                </div>

              </div>
              
              {/* Close Button Bottom */}
              <div className="mt-6 flex justify-end border-t border-[#E0DBCF] pt-4">
                <button 
                  onClick={() => { sounds.playCoin(); setShowJournal(false); }}
                  className="px-5 py-2 bg-white border border-[#E0DBCF] hover:bg-[#FAF7F0] font-serif text-sm text-[#4A3728] rounded-lg cursor-pointer transition-colors"
                >
                  Cerrar Pergamino ✕
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PEDRO DE RAMÍREZ INTERACTIVE CHARACTER CONTAINER */}
      <section className="bg-[#FAF7F0] border-b border-[#E0DBCF] px-6 py-6" id="pedro-character-bar">
        <div className="max-w-4xl mx-auto bg-white border-2 border-[#E0DBCF] rounded-2xl p-4 flex flex-col md:flex-row items-center gap-6 relative shadow-sm">
          <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-[#FAF7F0] px-2.5 py-0.5 rounded-full border border-[#E0DBCF]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[9px] font-mono text-[#4A7055] font-bold uppercase tracking-widest">{currentPedro.label}</span>
          </div>

          {/* Pedro Interactive Vector Representation with funny 3D-feeling CSS */}
          <div className="relative shrink-0 select-none">
            {/* Ambient Aura */}
            <div className={`absolute -inset-1 rounded-full bg-gradient-to-tr ${currentPedro.bg} blur-xl opacity-20 transition-all duration-500`} />
            
            {/* SVG/CSS Pedro Figure */}
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full border-3 border-[#E67E51] bg-[#FAF7F0] flex items-center justify-center text-5xl cursor-pointer hover:scale-105 active:scale-95 transition-all duration-300 shadow-md">
              {/* Custom SVG elements representing his Explorer Hat overlaying the emoji */}
              <svg className="absolute -top-6 w-20 h-10 overflow-visible text-amber-700 drop-shadow-[0_2px_4px_rgba(0,0,0,0.15)]" viewBox="0 0 100 50">
                {/* Conquistador / Pirate explorer hat */}
                <path d="M10,40 C30,10 70,10 90,40 C100,45 100,50 90,48 C50,30 50,30 10,48 C0,50 0,45 10,40 Z" fill="currentColor"/>
                <path d="M30,30 C50,5 50,5 70,30" stroke="#E67E51" strokeWidth="3" fill="none"/>
                {/* Red plume feather */}
                <path d="M50,15 C45,0 35,-5 32,-8 C35,-2 48,5 47,15" fill="#f43f5e" className="animate-pulse" />
              </svg>
              
              {/* Animated Eyes / Face expression */}
              <div className={`transition-all duration-300 ${currentPedro.eyes}`}>
                {currentPedro.face}
              </div>

              {/* Curled Mustache representation over emoji */}
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 w-14 h-2 bg-[#2F231B] border-t border-neutral-700 rounded-full [transform:rotate(2deg)]">
                <div className="absolute -left-2 -top-1.5 w-4 h-4 rounded-full border-b-2 border-l-2 border-[#2F231B] [transform:rotate(-45deg)]" />
                <div className="absolute -right-2 -top-1.5 w-4 h-4 rounded-full border-b-2 border-r-2 border-[#2F231B] [transform:rotate(45deg)]" />
              </div>
            </div>
          </div>

          <div className="flex-1 text-center md:text-left space-y-2">
            <h4 className="font-serif text-lg font-bold text-[#E67E51] flex items-center justify-center md:justify-start gap-1">
              Don Pedro de Ramírez
              <span className="text-xs text-[#6C594C] font-mono italic">({currentPedro.label})</span>
            </h4>
            <div className="bg-[#FAF7F0] border border-[#E0DBCF] p-3 rounded-xl relative">
              {/* Quote Bubbles decorative */}
              <div className="hidden md:block absolute -left-2 top-6 w-4 h-4 bg-[#FAF7F0] border-b border-l border-[#E0DBCF] rotate-45" />
              <p className="text-xs sm:text-sm text-[#4A3728] font-serif italic leading-relaxed font-light">
                "{currentPedro.quote}"
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN SCREEN AREA */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        
        {/* SCREEN 1: GAMES SELECTION GRID (MENU) */}
        {currentScreen === 'menu' && (
          <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="px-3 py-1 bg-[#E67E51]/10 text-[#D96B43] font-mono text-xs rounded-full border border-[#E67E51]/20 uppercase tracking-widest inline-block font-semibold">
                Elige un juego de aprendizaje
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-black text-[#2F231B] tracking-wide">
                Serie de Oro de Éxitos en 3D de Pedro
              </h2>
              <p className="text-sm text-[#6C594C] leading-relaxed">
                6 divertidos e interactivos simuladores de la época de oro de los 2000 para una inmersión completa en el pasado en español. ¡Desbloquea el título de caballero!
              </p>
            </div>

            {/* SELECTION GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="games-grid">
              {GAMES.map((game, index) => {
                const isCompleted = completedGames.includes(game.id);
                return (
                  <motion.div
                    key={game.id}
                    onClick={() => launchGameIntro(game)}
                    whileHover={{ scale: 1.02 }}
                    className="group relative bg-[#FAF7F0] border-2 border-[#E0DBCF] rounded-2xl overflow-hidden cursor-pointer shadow-sm hover:border-[#E67E51] transition-all duration-300"
                  >
                    {/* Game cover plastic 3D glow */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    
                    {/* Retro PEGI stamp / Badge */}
                    <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
                      <span className="bg-[#2F231B] text-white border border-[#2F231B] px-2 py-0.5 rounded text-[8px] font-mono tracking-widest font-bold uppercase shadow">
                        PEGI 3+
                      </span>
                      {isCompleted && (
                        <span className="bg-[#4A7055] text-white font-bold px-2 py-0.5 rounded text-[8px] font-mono tracking-widest uppercase shadow flex items-center gap-0.5">
                          ✓ MASTER
                        </span>
                      )}
                    </div>

                    <div className="absolute top-3 right-3 z-10">
                      <span className={`px-2.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase shadow border ${
                        game.difficulty === 'Fácil' ? 'bg-[#4A7055]/10 text-[#4A7055] border-[#4A7055]/20' :
                        game.difficulty === 'Medio' ? 'bg-[#E67E51]/10 text-[#D96B43] border-[#E67E51]/10' :
                        'bg-red-50 text-red-600 border-red-100'
                      }`}>
                        {game.difficulty}
                      </span>
                    </div>

                    {/* Cover Art simulation (Vibrant theme box) */}
                    <div className="h-44 bg-gradient-to-b from-[#FAF7F0] to-[#EFECE5] flex flex-col items-center justify-center p-6 relative group-hover:to-[#FAF7F0] transition-colors">
                      <div className="w-16 h-16 rounded-2xl bg-[#FDFBF7] border border-[#E0DBCF] flex items-center justify-center font-bold text-4xl shadow-sm group-hover:rotate-6 transition-transform duration-300">
                        {game.emoji}
                      </div>

                      {/* Cover box text overlay */}
                      <span className="text-[9px] text-[#6C594C] font-serif tracking-widest uppercase mt-4">
                        Original Release • CD-ROM
                      </span>
                      <h4 className="text-sm font-bold text-[#4A3728] text-center uppercase tracking-wide px-3 truncate w-full mt-1 font-serif">
                        {game.original3DGame}
                      </h4>
                    </div>

                    {/* Spine / Game information */}
                    <div className="p-5 space-y-3 bg-[#FAF7F0] relative border-t border-[#E0DBCF]">
                      <div className="space-y-1">
                        <span className="text-[10px] text-[#D96B43] font-mono uppercase tracking-widest font-bold">
                          Juego {index + 1}
                        </span>
                        <h3 className="font-serif text-lg font-bold text-[#2F231B] group-hover:text-[#E67E51] transition-colors">
                          {game.title}
                        </h3>
                      </div>
                      
                      <p className="text-xs text-[#5C4D41] line-clamp-2 h-8 leading-relaxed">
                        {game.description}
                      </p>

                      <div className="pt-3 border-t border-[#E0DBCF] flex items-center justify-between text-[11px] text-[#6C594C]">
                        <span className="font-mono">
                          Año: <span className="text-[#D96B43] font-bold">{game.year}</span>
                        </span>
                        <span className="font-sans italic text-[#5C4D41] text-right truncate pl-2 max-w-[150px]">
                          {game.grammarTheme}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* PROGRESS OVERVIEW & REBOOT */}
            <div className="bg-[#FAF7F0] border-2 border-[#E0DBCF] rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
              <div className="space-y-1.5 text-center sm:text-left">
                <h3 className="font-serif text-xl font-bold text-[#E67E51] flex items-center justify-center sm:justify-start gap-2">
                  <Trophy className="w-5 h-5 text-[#E67E51]" />
                  Tu Fama de Caballero
                </h3>
                <p className="text-xs text-[#5C4D41] max-w-xl">
                  ¡Completa los 6 juegos con medalla de oro para demostrarle tu destreza a la Inquisición! Practicarás verbos regulares, pistas de detectives, señales de duelo y conjugaciones irregulares.
                </p>
              </div>

              <div className="flex flex-col items-center sm:items-end gap-2 shrink-0">
                <span className="text-xs font-mono text-[#D96B43] font-bold">
                  Juegos completados: <strong className="text-base text-[#2F231B] font-black">{completedGames.length} / 6</strong>
                </span>
                
                <div className="flex gap-2">
                  {completedGames.length > 0 && (
                    <button 
                      onClick={handleFullReset}
                      className="px-3 py-1.5 bg-red-50 border border-red-200 hover:bg-red-100 text-red-800 rounded-lg text-xs font-mono transition-colors font-semibold"
                      id="btn-reset-alibi"
                    >
                      Reiniciar marcador
                    </button>
                  )}
                  {completedGames.length === 6 && (
                    <button 
                      onClick={() => { sounds.playFanfare(); setCurrentScreen('summary'); }}
                      className="px-4 py-1.5 bg-[#4A7055] hover:bg-[#3E5C46] text-white font-bold rounded-lg text-xs hover:scale-105 transition-all shadow-sm cursor-pointer"
                    >
                      Mostrar Certificado 🎓
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SCREEN 2: GAME INTRO & STORY (BEFORE PLAYING) */}
        {currentScreen === 'intro' && activeGame && (
          <div className="max-w-3xl mx-auto bg-white border-2 border-[#E0DBCF] rounded-3xl p-6 sm:p-8 space-y-6 shadow-md relative overflow-hidden" id="intro-screen">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#E67E51]/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E0DBCF] pb-4 gap-2">
              <div className="space-y-1">
                <span className="text-xs font-mono text-[#D96B43] uppercase tracking-widest font-semibold">
                  Խաղի մեկնարկը CD-ROM էմուլատորով
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2F231B] flex items-center gap-2">
                  <span className="text-4xl">{activeGame.emoji}</span>
                  {activeGame.title}
                </h2>
              </div>
              <div className="shrink-0 font-mono text-xs">
                <span className="px-3 py-1 bg-[#E67E51]/10 text-[#D96B43] border border-[#E67E51]/20 rounded-full font-semibold">
                  {activeGame.original3DGame}
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-serif text-lg text-[#D96B43] font-bold">
                Արկածի պատմությունը՝
              </h3>
              <p className="text-[#5C4D41] text-sm sm:text-base leading-relaxed">
                {activeGame.description}
              </p>

              <div className="bg-[#FAF7F0] border border-[#E0DBCF] p-5 rounded-2xl space-y-3">
                <h4 className="text-xs font-mono text-[#D96B43] uppercase tracking-wider flex items-center gap-1.5 font-bold">
                  <GraduationCap className="w-4 h-4 text-[#E67E51]" />
                  Դոն Պեդրոյի ուսումնական խորհուրդը՝
                </h4>
                <p className="text-xs sm:text-sm text-[#4A3728] leading-relaxed">
                  Խաղի համակարգողը խորհուրդ է տալիս կրկնել հետևյալ թեման՝ <strong className="text-[#E67E51]">{activeGame.grammarTheme}</strong>:
                  Դուք ցանկացած պահին կարող եք բացել վերևում գտնվող <strong className="text-[#D96B43] font-bold cursor-pointer underline hover:text-[#E67E51]" onClick={() => { sounds.playCoin(); setShowJournal(true); }}>Քերականության տեղեկագիրքը</strong>՝ վերջավորությունները և irregular (անկանոն) ձևերը ստուգելու համար:
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E0DBCF] flex flex-col sm:flex-row items-center gap-4 justify-between">
              <button 
                onClick={() => { sounds.playCoin(); setCurrentScreen('menu'); }}
                className="w-full sm:w-auto px-5 py-2.5 bg-white hover:bg-[#FAF7F0] text-[#5C4D41] border border-[#E0DBCF] rounded-xl text-sm font-serif cursor-pointer transition-colors"
              >
                ← Վերադառնալ խաղերի տուփ
              </button>
              
              <button 
                onClick={startPlayingGame}
                className="w-full sm:w-auto px-8 py-3 bg-[#E67E51] hover:bg-[#D16238] text-white font-bold rounded-xl text-sm font-serif shadow-sm flex items-center justify-center gap-2 cursor-pointer group"
                id="btn-play-game"
              >
                Գործարկել 3D Հիթը
                <Play className="w-4 h-4 fill-current group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        )}

        {/* SCREEN 3: ACTIVE PLAYING MINIGAMES */}
        {currentScreen === 'playing' && activeGame && (
          <div className="space-y-6" id="gameplay-playground">
            
            {/* GAME BOARD TOP BAR (Score, lives, feedback) */}
            <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="text-3xl">{activeGame.emoji}</span>
                <div>
                  <h3 className="font-serif text-base font-bold text-yellow-100">{activeGame.title}</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-amber-500">
                      TEMA ACTUAL: {activeGame.grammarTheme}
                    </span>
                  </div>
                </div>
              </div>

              {/* Lives and Step Indicator */}
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className="text-[9px] font-mono text-zinc-400 uppercase">Paso</div>
                  <div className="font-mono text-sm font-bold text-yellow-200">
                    {gameStep + 1} / {
                      activeGame.id === 'game1' ? game1Cards.length :
                      activeGame.id === 'game2' ? game2Questions.length :
                      activeGame.id === 'game3' ? game3Phrases.length :
                      activeGame.id === 'game4' ? game4Questions.length :
                      activeGame.id === 'game5' ? game5Questions.length :
                      5
                    }
                  </div>
                </div>

                <div className="text-center">
                  <div className="text-[9px] font-mono text-zinc-400 uppercase">Puntos</div>
                  <div className="font-mono text-sm font-bold text-amber-400">{gameScore}</div>
                </div>

                <div className="text-center border-l border-neutral-800 pl-6">
                  <div className="text-[9px] font-mono text-neutral-500 uppercase mb-0.5">Vidas</div>
                  <div className="flex gap-1">
                    {[1, 2, 3].map((heart) => (
                      <span 
                        key={heart} 
                        className={`text-base transition-opacity duration-300 ${heart <= gameLives ? 'opacity-100' : 'opacity-20'}`}
                      >
                        ❤️
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* DYNAMIC ACTIVE MINI-PLAYGROUND RENDERING */}
            <div className="bg-neutral-900 border-2 border-neutral-800 rounded-3xl p-6 sm:p-8 min-h-[400px] relative flex flex-col justify-between overflow-hidden shadow-2xl">
              
              {/* FEEDBACK OVERLAY (Correct or WRONG states) */}
              <AnimatePresence>
                {gameFeedback.status !== 'idle' && (
                  <motion.div 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    className={`absolute inset-x-0 top-0 p-4 text-center text-xs sm:text-sm font-semibold z-10 shadow-md ${
                      gameFeedback.status === 'correct' 
                        ? 'bg-emerald-500/90 text-neutral-950 font-bold' 
                        : 'bg-rose-500/95 text-white'
                    }`}
                  >
                    <div className="max-w-2xl mx-auto flex items-center justify-center gap-2">
                      {gameFeedback.status === 'correct' ? <Check className="w-5 h-5 shrink-0 stroke-[3]" /> : <X className="w-5 h-5 shrink-0 stroke-[3]" />}
                      <span>{gameFeedback.message}</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* GAME 1 UI: ESCAPE EL DORADO ROAD */}
              {activeGame.id === 'game1' && (
                <div className="space-y-8 flex-1 flex flex-col justify-between" id="arena-game1">
                  
                  {/* 3D-feeling lane simulation with SVG animations */}
                  <div className="relative h-28 bg-gradient-to-b from-[#FAF7F0] via-white to-[#EFECE5] rounded-2xl border-2 border-[#E0DBCF] overflow-hidden flex items-end">
                    
                    {/* Grid texture for perspective */}
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(230,126,81,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(230,126,81,0.02)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />
                    
                    {/* rolling ancient boulder */}
                    <div className="absolute left-6 bottom-3 animate-spin text-4xl select-none" style={{ animationDuration: '2s' }}>
                      ⚙️
                    </div>
                    
                    {/* Lane obstacles warning */}
                    <div className="absolute left-[35%] bottom-2 text-xl select-none animate-pulse">
                      🕳️
                    </div>

                    <div className="absolute right-[45%] bottom-2 text-xl select-none">
                      💎
                    </div>

                    {/* Running Pedro with animation */}
                    <div className="absolute left-24 bottom-3 text-4xl select-none animate-bounce">
                      🏃
                    </div>

                    <div className="absolute right-12 bottom-2 text-xs text-[#6C594C] font-mono">
                      EL DORADO EXIT: 340m
                    </div>
                  </div>

                  {/* ACTIVE FLASH CARD */}
                  <div className="text-center space-y-4">
                    <span className="text-[10px] font-mono text-[#6C594C] font-bold uppercase tracking-wider block">¿A qué tiempo corresponde la señal?</span>
                    <div className="inline-block px-10 py-6 bg-white border-2 border-[#E67E51] rounded-2xl shadow-sm">
                      <h4 className="font-serif text-2xl sm:text-3xl font-black text-[#D96B43]">
                        {game1Cards[gameStep]?.text}
                      </h4>
                      <p className="text-[10px] text-[#E67E51] font-mono mt-1.5 uppercase tracking-widest leading-none">
                        Marcador temporal en español
                      </p>
                    </div>
                  </div>

                  {/* BIN CHOICES */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mx-auto w-full">
                    {/* Imperfect Card */}
                    <button
                      onClick={() => handleGame1Answer('imperfecto')}
                      disabled={gameFeedback.status !== 'idle'}
                      className="group p-5 bg-white border-2 border-[#E0DBCF] rounded-2xl hover:border-[#E67E51] transition-all text-left space-y-2 cursor-pointer hover:bg-[#FDFBF7] disabled:opacity-50 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif text-base font-bold text-[#2F231B] group-hover:text-[#E67E51]">
                          Pretérito Imperfecto
                        </span>
                        <span className="text-[10px] font-mono font-bold text-[#D96B43] bg-[#E67E51]/10 px-2 py-0.5 rounded">Pasado / Hábitos</span>
                      </div>
                      <p className="text-xs text-[#5C4D41] leading-normal">
                        Para condiciones de fondo en el pasado, descripciones, hábitos infantiles. Ejemplo: "Antes".
                      </p>
                    </button>

                    {/* Perfecto Card */}
                    <button
                      onClick={() => handleGame1Answer('perfecto')}
                      disabled={gameFeedback.status !== 'idle'}
                      className="group p-5 bg-white border-2 border-[#E0DBCF] rounded-2xl hover:border-[#4A7055] transition-all text-left space-y-2 cursor-pointer hover:bg-[#FDFBF7] disabled:opacity-50 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif text-base font-bold text-[#2F231B] group-hover:text-[#4A7055]">
                          Pretérito Perfecto
                        </span>
                        <span className="text-[10px] font-mono font-bold text-[#4A7055] bg-[#4A7055]/10 px-2 py-0.5 rounded">Completado / Hoy</span>
                      </div>
                      <p className="text-xs text-[#5C4D41] leading-normal">
                        Eventos completados dentro de un periodo de tiempo que incluye el presente. Ejemplo: "Hoy".
                      </p>
                    </button>
                  </div>

                </div>
              )}

              {/* GAME 2 UI: COUGHT IN TAVERN OF SYLLABLES */}
              {activeGame.id === 'game2' && (
                <div className="space-y-6 flex-1 flex flex-col justify-between" id="arena-game2">
                  
                  <div className="space-y-2">
                    <span className="text-xs text-[#D96B43] font-mono font-bold block uppercase">Conversación con la Señora Teresa:</span>
                    <div className="bg-white border-2 border-[#E0DBCF] p-5 rounded-2xl shadow-sm">
                      <p className="text-sm sm:text-base font-medium text-[#2F231B]">
                        {game2Questions[gameStep]?.sentence}
                      </p>
                    </div>
                  </div>

                  {/* BAR SYLLABLES ASSEMBLY AREA */}
                  <div className="space-y-3">
                    <span className="text-[10px] text-[#6C594C] font-mono font-bold block text-center uppercase tracking-wider">
                      ¡PRESIONA LAS TABLILLAS PARA ARMAR LA RESPUESTA:
                    </span>
                    
                    <div className="flex flex-wrap justify-center gap-2">
                      {game2Questions[gameStep]?.options.map((option, idx) => {
                        const isSelected = selectedTokens.includes(option);
                        return (
                          <button
                            key={idx}
                            onClick={() => handleGame2TokenClick(option)}
                            disabled={gameFeedback.status !== 'idle'}
                            className={`px-4 py-2.5 rounded-xl border text-xs font-mono font-bold transition-all transform cursor-pointer ${
                              isSelected 
                                ? 'bg-[#E67E51] text-white border-[#E67E51] scale-105 shadow-sm' 
                                : 'bg-white border-[#E0DBCF] text-[#5C4D41] hover:border-[#E67E51]'
                            }`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>

                    {/* SHOW ASSEMBLED WORDS */}
                    <div className="bg-[#FAF7F0] border border-[#E0DBCF] p-4 rounded-xl min-h-[50px] flex items-center justify-center gap-2 shadow-inner">
                      {selectedTokens.length === 0 ? (
                        <span className="text-xs text-[#8C7A6D] font-mono italic">El pergamino está vacío... arma la respuesta con las palabras de arriba</span>
                      ) : (
                        selectedTokens.map((token, idx) => (
                          <span key={idx} className="bg-[#E67E51] text-white px-3 py-1 rounded font-mono font-extrabold text-xs shadow-sm">
                            {token}
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  {/* SUBMIT FORMULATION */}
                  <div className="flex justify-center">
                    <button
                      onClick={handleGame2Submit}
                      disabled={selectedTokens.length === 0 || gameFeedback.status !== 'idle'}
                      className="px-8 py-2.5 bg-[#4A7055] hover:bg-[#3E5C46] text-white font-bold font-serif rounded-xl text-xs hover:scale-105 transition-all disabled:opacity-40 cursor-pointer shadow-sm"
                    >
                      Entregar a la Señora Teresa en la barra 🍹
                    </button>
                  </div>

                </div>
              )}

              {/* GAME 3 UI: FENCING SHIELD MATCH */}
              {activeGame.id === 'game3' && (
                <div className="space-y-6 flex-1 flex flex-col justify-between" id="arena-game3">
                  
                  {/* Duel background split */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                    
                    {/* Rival speaks */}
                    <div className="bg-[#FDF3F3] border-2 border-[#EFD5D5] p-4 rounded-2xl relative text-center md:text-left shadow-sm">
                      <div className="absolute top-2 right-2 text-[10px] font-mono font-bold text-[#A84A4A] uppercase">Rival Don Álvaro</div>
                      <p className="text-sm font-serif italic text-red-950 mt-2 font-medium">
                        "{game3Phrases[gameStep]?.phrase}"
                      </p>
                      <span className="text-[10px] text-[#A84A4A] font-mono block mt-1 font-semibold">
                        — ¿En qué tiempo verbal está esta frase, ignorante?!
                      </span>
                    </div>

                    {/* Battle stance feedback */}
                    <div className="text-center py-2">
                      <span className="text-3xl animate-bounce inline-block">🤺</span>
                      <span className="text-xs font-mono text-[#6C594C] ml-2 font-semibold">La tensión aumenta...</span>
                    </div>

                  </div>

                  <div className="text-center space-y-1">
                    <span className="text-xs text-[#D96B43] font-mono font-bold block uppercase">ARENA DE COMBATE</span>
                    <p className="text-xs text-[#5C4D41]">¡Elige rápido el escudo de defensa correcto para bloquear el golpe!</p>
                  </div>

                  {/* SHIELD SELECTION BUTTONS */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto w-full">
                    <button
                      onClick={() => handleGame3Shield('imperfecto')}
                      disabled={gameFeedback.status !== 'idle'}
                      className="flex items-center justify-between gap-3 p-4 bg-white border-2 border-[#E0DBCF] hover:border-[#E67E51] rounded-xl cursor-pointer disabled:opacity-50 transition-colors shadow-sm"
                    >
                      <div className="space-y-0.5 text-left">
                        <span className="font-serif text-sm font-bold text-[#2F231B] block">Escudo Imperfecto</span>
                        <span className="text-[11px] text-[#8C7A6D] block font-sans">Regularidad / Descripción del pasado</span>
                      </div>
                      <Shield className="w-8 h-8 text-[#E67E51] stroke-[2]" />
                    </button>

                    <button
                      onClick={() => handleGame3Shield('perfecto')}
                      disabled={gameFeedback.status !== 'idle'}
                      className="flex items-center justify-between gap-3 p-4 bg-white border-2 border-[#E0DBCF] hover:border-[#4A7055] rounded-xl cursor-pointer disabled:opacity-50 transition-colors shadow-sm"
                    >
                      <div className="space-y-0.5 text-left">
                        <span className="font-serif text-sm font-bold text-[#2F231B] block">Escudo Perfecto</span>
                        <span className="text-[11px] text-[#8C7A6D] block font-sans">Relación con el presente hoy</span>
                      </div>
                      <Shield className="w-8 h-8 text-[#4A7055] stroke-[2]" />
                    </button>
                  </div>

                </div>
              )}

              {/* GAME 4 UI: REPAIR GALLEON WITH WOOD PLANKS */}
              {activeGame.id === 'game4' && (
                <div className="space-y-6 flex-1 flex flex-col justify-between" id="arena-game4">
                  
                  {/* Ship sails status */}
                  <div className="bg-white border-2 border-[#E0DBCF] p-4 rounded-xl flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <Ship className="w-10 h-10 text-[#2C6285]" />
                      <div>
                        <h4 className="text-xs font-mono text-[#8C7A6D] font-bold">Galeón de Pedro: «El Pato de Oro»</h4>
                        <span className="text-xs text-[#E67E51] font-serif font-black">Agujero en la vela {gameStep + 1} de {game4Questions.length}</span>
                      </div>
                    </div>
                    <div className="w-20 bg-[#FAF7F0] rounded-full h-2 overflow-hidden border border-[#E0DBCF]">
                      <div className="bg-[#4A7055] h-full" style={{ width: `${(gameStep / game4Questions.length) * 100}%` }} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] text-[#D96B43] font-mono font-bold block uppercase">TRAMO DAÑADO DEL ALIBI DE LA NAVE:</span>
                    <div className="bg-white border-2 border-[#E0DBCF] p-5 rounded-xl shadow-sm">
                      <p className="text-sm font-serif text-[#2F231B] font-medium leading-relaxed">
                        {game4Questions[gameStep]?.sentence}
                      </p>
                    </div>
                  </div>

                  {/* 4 REPAIR WOOD PLANKS */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {game4Questions[gameStep]?.variants.map((v, index) => (
                      <button
                        key={index}
                        onClick={() => handleGame4Variant(v)}
                        disabled={gameFeedback.status !== 'idle'}
                        className="py-4 px-2 text-center bg-white border-2 border-[#E0DBCF] hover:border-[#E67E51] rounded-lg cursor-pointer transform hover:-translate-y-1 transition-all disabled:opacity-50 text-xs font-mono text-[#2F231B] font-extrabold hover:bg-[#FDFBF7] flex flex-col items-center justify-center gap-1 shadow-sm"
                      >
                        <span className="text-lg">🪵</span>
                        <span>{v}</span>
                      </button>
                    ))}
                  </div>

                </div>
              )}

              {/* GAME 5 UI: CHICHEN ITZA TABLETS */}
              {activeGame.id === 'game5' && (
                <div className="space-y-6 flex-1 flex flex-col justify-between" id="arena-game5">
                  
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-[#E67E51]/10 border border-[#E67E51]/20 rounded text-[9px] font-mono text-[#D96B43] uppercase font-bold">
                        {game5Questions[gameStep]?.label}
                      </span>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border-2 border-[#E0DBCF] shadow-sm">
                      <p className="text-sm font-serif leading-relaxed text-[#2F231B] font-semibold">
                        {game5Questions[gameStep]?.sentence}
                      </p>
                    </div>
                  </div>

                  {/* 3 Ancient Stones with rotating labels */}
                  <div className="space-y-3">
                    <span className="text-[10px] text-[#6C594C] font-mono font-bold block text-center uppercase tracking-wider">Elige la losa de piedra correcta:</span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {game5Questions[gameStep]?.options.map((opt, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleGame5Option(opt)}
                          disabled={gameFeedback.status !== 'idle'}
                          className="p-4 bg-white border-2 border-[#E0DBCF] hover:border-[#E17E51] rounded-xl cursor-pointer font-serif text-sm font-bold text-[#2F231B] text-center hover:bg-[#FDFBF7] transition-all shadow-sm"
                        >
                          <div className="text-xl mb-1 text-[#D96B43]">🗿</div>
                          <span>{opt}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                </div>
              )}

              {/* GAME 6 UI: INTERROGATION ERROR RESOLVER */}
              {activeGame.id === 'game6' && (
                <div className="space-y-6 flex-1 flex flex-col justify-between" id="arena-game6">
                  
                  <div className="space-y-1 text-center">
                    <span className="text-xs text-[#D96B43] font-mono font-bold uppercase">Պեդրո դե Ռամիրեսի անձնական ալիբիի փաստաթուղթը՝</span>
                    <p className="text-xs text-[#5C4D41]">
                      Ուսումնասիրեք ներքևի մագաղաթի վրա նշված 5 արտահայտությունները: Սեղմեք դրանցից յուրաքանչյուրի վրա և հաստատեք դատավորին՝ արդյո՞ք այն սխալ է:
                    </p>
                  </div>

                  {/* ALIBI WRITTEN PARCHMENT */}
                  <div className="p-5 bg-[#FCFAF5] border-2 border-[#E0DBCF] rounded-2xl shadow-inner relative max-w-2xl mx-auto w-full">
                    <div className="absolute top-2 right-2 text-[10px] font-mono text-[#8C7A6D] font-bold">📜 ՊԱՇՏՊԱՆՈՒԹՅԱՆ ՃԱՌԸ</div>
                    
                    <div className="space-y-4 pt-3 text-xs sm:text-sm leading-relaxed font-serif text-[#4A3728]">
                      {game6Alibi.map((part, index) => {
                        const isSolved = solvedErrors.includes(index);
                        const isSelected = selectedInquisitionPart === index;
                        
                        return (
                          <div 
                            key={part.id}
                            onClick={() => handleInquisitionClick(index)}
                            className={`p-2.5 rounded-lg border cursor-pointer transition-all ${
                              isSolved 
                                ? 'bg-emerald-500/10 border-[#4A7055] text-emerald-950 opacity-60 line-through' 
                                : isSelected 
                                  ? 'bg-[#E67E51] text-white font-bold border-[#E67E51] shadow-lg' 
                                  : 'bg-white border-2 border-dashed border-[#E3DFD5] hover:border-[#E67E51] text-[#5C4D41] hover:bg-[#FAF7F0]'
                            }`}
                          >
                            <span className="font-mono text-[9px] text-[#D96B43]/80 uppercase block mb-0.5 font-bold">Բաժին {index + 1}՝</span>
                            {part.badText}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* INTERACTIVE SOLVING ACTION (RENDER ONLY IF ONE SELECTED AND NOT SOLVED) */}
                  <div className="min-h-[85px] bg-[#FAF7F0] border border-[#E0DBCF] p-4 rounded-xl flex flex-col items-center justify-center gap-3">
                    {selectedInquisitionPart === null ? (
                      <span className="text-xs text-[#8C7A6D] font-mono italic">
                        Սեղմեք վերևում գտնվող ճառի ցանկացած բաժնի վրա՝ դրա օրինականությունը ստուգելու համար...
                      </span>
                    ) : solvedErrors.includes(selectedInquisitionPart) ? (
                      <span className="text-xs text-[#4A7055] font-mono font-bold">
                        ✓ Այս բաժինը ստուգվել է փաստաբանների կողմից: Դատավորը վավերացրել է ստորագրությունը:
                      </span>
                    ) : (
                      <div className="space-y-2 text-center w-full">
                        <span className="text-xs text-[#D96B43] font-serif font-bold">
                          Ընտրված է {selectedInquisitionPart + 1} բաժինը: Ի՞նչ է հայտարարում պաշտպանությունը:
                        </span>
                        <div className="flex gap-4 justify-center">
                          <button
                            onClick={() => handleFixClaim(true)}
                            disabled={gameFeedback.status !== 'idle'}
                            className="bg-red-50 hover:bg-red-100 text-red-800 border border-red-200 px-4 py-1.5 rounded-lg text-xs font-serif font-bold transition-transform cursor-pointer shadow-sm"
                          >
                            🚨 Այստեղ կա քերականական սխալ:
                          </button>
                          <button
                            onClick={() => handleFixClaim(false)}
                            disabled={gameFeedback.status !== 'idle'}
                            className="bg-emerald-50 hover:bg-emerald-100 text-[#4A7055] border border-emerald-200 px-4 py-1.5 rounded-lg text-xs font-serif font-bold transition-transform cursor-pointer shadow-sm"
                          >
                            🛡️ Արտահայտությունը լիովին ճիշտ է:
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                </div>
              )}

              {/* GAME CONTROLS (Back to Menu in play) */}
              <div className="mt-6 pt-4 border-t border-[#E0DBCF] flex justify-between items-center text-xs">
                <button 
                  onClick={() => { sounds.playCoin(); setCurrentScreen('menu'); }}
                  className="text-[#8C7A6D] hover:text-[#2F231B] font-serif font-semibold cursor-pointer"
                >
                  ← Volver al menú
                </button>
                <span className="text-[#8C7A6D] font-mono text-[10px]">
                  Pedro 3D Engine • v1.4
                </span>
              </div>

            </div>
          </div>
        )}

        {/* SCREEN 4: GAME COMPLETED VICTORY SCREEN */}
        {currentScreen === 'completed' && activeGame && (
          <div className="max-w-2xl mx-auto text-center bg-white border-2 border-[#E0DBCF] rounded-3xl p-8 space-y-6 shadow-md relative overflow-hidden" id="victory-screen">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(230,126,81,0.04),transparent_70%)] pointer-events-none" />
            
            <div className="w-20 h-20 bg-gradient-to-br from-[#FDF8F5] to-[#F3DCD3] border-2 border-[#E67E51] rounded-full flex items-center justify-center font-bold text-[#E67E51] text-4xl shadow-sm mx-auto animate-bounce">
              🏆
            </div>

            <div className="space-y-2">
              <span className="px-3 py-1 bg-[#4A7055]/10 text-[#4A7055] font-mono text-xs rounded-full uppercase tracking-wider font-bold">¡JUEGO COMPLETADO CON ÉXITO!</span>
              <h2 className="font-serif text-3xl font-black text-[#2F231B]">
                {activeGame.title}
              </h2>
              <span className="text-xs text-[#8C7A6D] font-mono block">
                {activeGame.original3DGame}
              </span>
            </div>

            <div className="bg-[#FAF7F0] border border-[#E0DBCF] p-5 rounded-2xl max-w-md mx-auto space-y-3 shadow-inner">
              <div className="flex justify-between items-center text-sm font-mono text-[#5C4D41]">
                <span>Pasos completados:</span>
                <span className="text-[#4A7055] font-extrabold">100%</span>
              </div>
              <div className="flex justify-between items-center text-sm font-mono text-[#5C4D41] border-t border-[#E3DFD5] pt-2">
                <span>Recompensa de Pedro:</span>
                <span className="text-[#D96B43] font-bold flex items-center gap-1">
                  <Coins className="w-4 h-4" />
                  +50 doblones
                </span>
              </div>
              <div className="flex justify-between items-center text-sm font-mono text-[#5C4D41] border-t border-[#E3DFD5] pt-2">
                <span>Tema aprendido:</span>
                <span className="text-xs font-serif text-[#2F231B] font-bold">{activeGame.grammarTheme}</span>
              </div>
            </div>

            <p className="text-[#5C4D41] text-xs sm:text-sm max-w-md mx-auto leading-relaxed">
              «¡Madre mía! ¡Te has ganado esta fama, amigo! Ahora puedo dormir tranquilo en mi camarote tridimensional, sabiendo que mi aliado es un maestro de la gramática!»
            </p>

            <div className="pt-4 flex flex-col sm:flex-row justify-center gap-4">
              <button
                onClick={() => { sounds.playCoin(); setCurrentScreen('menu'); }}
                className="px-6 py-3 bg-[#FAF7F0] hover:bg-[#EFECE5] border border-[#E0DBCF] text-[#6C594C] text-sm font-serif rounded-xl cursor-pointer transition-colors shadow-sm"
              >
                Volver a la caja de juegos
              </button>
              
              {completedGames.length < 6 ? (
                <button
                  onClick={() => {
                    sounds.playCoin();
                    // Launch next game in index
                    const currentIndex = GAMES.findIndex(g => g.id === activeGame.id);
                    const nextG = GAMES[currentIndex + 1] || GAMES[0];
                    launchGameIntro(nextG);
                  }}
                  className="px-8 py-3 bg-[#E67E51] hover:bg-[#D96B43] text-white font-extrabold text-sm font-serif rounded-xl hover:scale-105 transition-transform cursor-pointer shadow-sm"
                >
                  Siguiente éxito 3D →
                </button>
              ) : (
                <button
                  onClick={() => { sounds.playFanfare(); setCurrentScreen('summary'); }}
                  className="px-8 py-3 bg-[#4A7055] hover:bg-[#3E5C46] text-white font-extrabold text-sm font-serif rounded-xl hover:scale-105 transition-transform cursor-pointer shadow-sm animate-pulse"
                >
                  Obtener la patente real 🎓
                </button>
              )}
            </div>

          </div>
        )}

        {/* SCREEN 5: GRAND CHAMPION PATEN CERTIFICATE */}
        {currentScreen === 'summary' && (
          <div className="max-w-3xl mx-auto bg-[#FCFAF5] border-4 border-double border-[#E0DBCF] rounded-3xl p-8 space-y-8 text-center shadow-md relative" id="certificate-screen">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(230,126,81,0.04),transparent_60%)] pointer-events-none" />
            
            <div className="text-center space-y-2">
              <Landmark className="w-16 h-16 text-[#E67E51] mx-auto animate-bounce" />
              <span className="text-xs font-mono text-[#D96B43] uppercase tracking-widest block font-bold">Patente Real de España</span>
              <h2 className="font-serif text-2xl sm:text-3xl font-extrabold tracking-wide text-[#2F231B] uppercase">
                Certificado Gramatical de Libertad
              </h2>
            </div>

            {/* Document Body */}
            <div className="p-8 bg-white border border-[#E0DBCF] rounded-2xl relative space-y-6 text-[#5C4D41]">
              <span className="absolute top-3 left-4 text-[9px] font-mono text-[#8C7A6D] uppercase">Santo Oficio de Sevilla</span>
              <span className="absolute top-3 right-4 text-[9px] font-mono text-[#8C7A6D] uppercase">Registro N.º 420-3D</span>
              
              <p className="text-sm sm:text-base font-serif italic leading-relaxed pt-4 text-[#2F231B]">
                «Por la presente patente se certifica que el noble aventurero ha demostrado plenamente su lealtad a las reglas de la lengua castellana, superando las 6 grandes pruebas tridimensionales del conquistador Pedro de Ramírez.»
              </p>

              {/* Award criteria */}
              <div className="grid grid-cols-2 gap-4 max-w-md mx-auto py-2">
                <div className="bg-[#FAF7F0] border border-[#E3DFD5] p-3 rounded-xl shadow-inner">
                  <div className="text-[10px] text-[#8C7A6D] font-mono uppercase">Estatus alcanzado</div>
                  <div className="text-sm font-bold text-[#E67E51] font-serif">Maestro de Gramática</div>
                </div>
                <div className="bg-[#FAF7F0] border border-[#E3DFD5] p-3 rounded-xl shadow-inner">
                  <div className="text-[10px] text-[#8C7A6D] font-mono uppercase">Ahorros Totales</div>
                  <div className="text-sm font-bold text-[#4A7055] font-mono">{totalScore} doblones de oro</div>
                </div>
              </div>

              {/* Signatures */}
              <div className="border-t border-[#EFECE5] pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-serif italic text-[#8C7A6D]">
                <div className="text-center">
                  <span className="block text-[#D96B43] font-bold mb-1">Pedro de Ramírez</span>
                  <span>Conquistador legendario en 3D</span>
                </div>
                <div className="text-xl">⚔️</div>
                <div className="text-center">
                  <span className="block text-[#2F231B] font-bold mb-1">Santuario de Sevilla</span>
                  <span>Inquisidor judicial</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <button
                onClick={() => { sounds.playCoin(); setCurrentScreen('menu'); }}
                className="px-6 py-2.5 bg-white hover:bg-[#FAF7F0] border border-[#E0DBCF] text-[#6C594C] text-sm font-serif rounded-xl cursor-pointer shadow-sm"
                id="btn-close-certificate"
              >
                Volver a la caja de juegos
              </button>
            </div>

          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="bg-[#EFECE5] border-t border-[#E3DFD5] py-8 px-4 text-center text-xs text-[#8C7A6D]">
        <div className="max-w-7xl mx-auto space-y-2">
          <p>
            © 2026 Simulador interactivo de español con Don Pedro de Ramírez. Todos los derechos reservados.
          </p>
          <div className="flex justify-center gap-4 text-[10px] font-mono font-bold">
            <span>Pretérito Imperfecto</span>
            <span className="text-[#E67E51]/40">•</span>
            <span>Pretérito Perfecto Compuesto</span>
            <span className="text-[#E67E51]/40">•</span>
            <span className="text-[#E67E51]">CD-ROM EDITION</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
