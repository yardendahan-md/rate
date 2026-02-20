
import React, { useState, useEffect } from 'react';
import { RatingMethod, RateSession, AlbumData, Vote } from './types';
import SetupScreen from './components/SetupScreen';
import VotingScreen from './components/VotingScreen';
import PresentationScreen from './components/PresentationScreen';
import AdminDashboard from './components/AdminDashboard';
import { fetchAlbumDetails } from './geminiService';

const App: React.FC = () => {
  const [session, setSession] = useState<RateSession | null>(null);
  const [view, setView] = useState<'home' | 'voting' | 'admin' | 'presentation'>('home');
  const [isAutoLoading, setIsAutoLoading] = useState(false);

  // Load from local storage on mount & check for URL params
  useEffect(() => {
    const saved = localStorage.getItem('rate_session');
    if (saved) {
      setSession(JSON.parse(saved));
    }

    // Handle shared links: ?album=...&artist=...&method=...
    const params = new URLSearchParams(window.location.search);
    const albumParam = params.get('album');
    const artistParam = params.get('artist');
    const methodParam = params.get('method');

    if (albumParam && artistParam && !saved) {
      handleAutoSetup(albumParam, artistParam, (methodParam as RatingMethod) || RatingMethod.EUROVISION);
    }
  }, []);

  const handleAutoSetup = async (name: string, artist: string, method: RatingMethod) => {
    setIsAutoLoading(true);
    try {
      const data = await fetchAlbumDetails(name, artist);
      const newSession: RateSession = {
        id: Math.random().toString(36).substring(7),
        album: data,
        method: method,
        votes: [],
        status: 'voting'
      };
      setSession(newSession);
      setView('voting');
    } catch (e) {
      console.error("Failed auto-loading album", e);
    } finally {
      setIsAutoLoading(false);
    }
  };

  // Save to local storage on change
  useEffect(() => {
    if (session) {
      localStorage.setItem('rate_session', JSON.stringify(session));
    }
  }, [session]);

  const handleStartSession = (album: AlbumData, method: RatingMethod) => {
    const newSession: RateSession = {
      id: Math.random().toString(36).substring(7),
      album,
      method,
      votes: [],
      status: 'voting'
    };
    setSession(newSession);
    setView('admin');
  };

  const handleSubmitVote = (vote: Vote) => {
    if (!session) return;
    const updatedSession = {
      ...session,
      votes: [...session.votes, vote]
    };
    setSession(updatedSession);
    // Note: In a real app we'd send to DB, here we'll let user copy the code.
  };

  const handleImportVote = (vote: Vote) => {
    if (!session) return;
    // Check if person already voted
    if (session.votes.find(v => v.participantName === vote.participantName)) {
      alert("משתתף זה כבר קיים בדירוג!");
      return;
    }
    const updatedSession = {
      ...session,
      votes: [...session.votes, vote]
    };
    setSession(updatedSession);
  };

  const handleReset = () => {
    if (window.confirm("בטוח שברצונך למחוק את כל הנתונים ולהתחיל מחדש?")) {
      localStorage.removeItem('rate_session');
      window.history.replaceState({}, '', window.location.pathname); // Clear URL params
      setSession(null);
      setView('home');
    }
  };

  if (isAutoLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white p-4">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <h2 className="text-2xl font-black">טוען אלבום משותף...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen animate-gradient text-slate-50 selection:bg-pink-500 selection:text-white">
      <nav className="p-4 glass sticky top-0 z-50 flex justify-between items-center shadow-xl">
        <h1 className="text-3xl font-black tracking-tighter cursor-pointer" onClick={() => setView('home')}>
          RATE<span className="text-pink-500">!</span>
        </h1>
        <div className="flex gap-4">
          {session && (
            <>
              <button 
                onClick={() => setView('admin')}
                className="text-sm font-bold hover:text-pink-400 transition"
              >
                ניהול
              </button>
              <button 
                onClick={() => setView('presentation')}
                className="text-sm font-bold bg-pink-600 px-3 py-1 rounded-full hover:bg-pink-500 transition shadow-lg"
              >
                מצגת תוצאות
              </button>
              <button 
                onClick={handleReset}
                className="text-sm font-bold text-red-400 hover:text-red-300"
              >
                איפוס
              </button>
            </>
          )}
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {view === 'home' && !session && (
          <SetupScreen onComplete={handleStartSession} />
        )}

        {view === 'home' && session && (
          <div className="text-center py-20 glass rounded-3xl p-8">
            <h2 className="text-4xl font-black mb-4">יש רייט פעיל!</h2>
            <p className="text-xl mb-8 opacity-90">האלבום: {session.album.name} מאת {session.album.artist}</p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <button 
                onClick={() => setView('voting')}
                className="bg-white text-slate-900 font-black py-4 px-10 rounded-2xl hover:scale-105 transition shadow-2xl"
              >
                אני רוצה לדרג
              </button>
              <button 
                onClick={() => setView('admin')}
                className="glass font-black py-4 px-10 rounded-2xl hover:scale-105 transition shadow-2xl"
              >
                לוח בקרה למנהל
              </button>
            </div>
          </div>
        )}

        {view === 'voting' && session && (
          <VotingScreen session={session} onSubmit={handleSubmitVote} />
        )}

        {view === 'admin' && session && (
          <AdminDashboard session={session} onGoToVoting={() => setView('voting')} onImportVote={handleImportVote} />
        )}

        {view === 'presentation' && session && (
          <PresentationScreen session={session} onBack={() => setView('admin')} />
        )}
      </main>
      
      <footer className="py-8 text-center text-sm opacity-50 font-light">
        © {new Date().getFullYear()} RATE! - נוצר באהבה לחובבי מוזיקה
      </footer>
    </div>
  );
};

export default App;
