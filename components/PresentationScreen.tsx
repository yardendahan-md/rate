
import React, { useState, useMemo } from 'react';
import { RateSession } from '../types';

interface PresentationScreenProps {
  session: RateSession;
  onBack: () => void;
}

const PresentationScreen: React.FC<PresentationScreenProps> = ({ session, onBack }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  // Calculate scores
  const results = useMemo(() => {
    return session.album.tracks.map(track => {
      const votesForTrack = session.votes.map(vote => ({
        name: vote.participantName,
        score: vote.ratings[track.id] || 0,
        comment: vote.comments[track.id] || ''
      }));
      const totalScore = votesForTrack.reduce((sum, v) => sum + v.score, 0);
      return {
        ...track,
        totalScore,
        votes: votesForTrack
      };
    }).sort((a, b) => a.totalScore - b.totalScore); // Sort ascending (worst to best)
  }, [session]);

  const currentSong = results[currentIndex];
  const isWinner = currentIndex === results.length - 1;

  const next = () => {
    if (currentIndex < results.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setRevealed(false);
    }
  };

  const prev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setRevealed(true);
    }
  };

  if (session.votes.length === 0) {
    return (
      <div className="text-center py-20 glass rounded-3xl">
        <h2 className="text-2xl font-bold mb-4">אין עדיין הצבעות להציג!</h2>
        <button onClick={onBack} className="bg-white text-slate-900 px-6 py-2 rounded-xl font-bold">חזור</button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center p-4 md:p-10 overflow-hidden text-right" dir="rtl">
      <div className="absolute top-8 right-8 flex items-center gap-4">
        <button onClick={onBack} className="text-white/50 hover:text-white transition font-bold">יציאה</button>
        <div className="bg-white/10 px-4 py-1 rounded-full text-xs font-mono">
          {currentIndex + 1} / {results.length}
        </div>
      </div>

      <div className="w-full max-w-4xl space-y-12 flex flex-col items-center">
        {/* Reveal Title Section */}
        <div className="text-center space-y-4">
            <h3 className="text-pink-500 font-black text-xl tracking-widest uppercase">
                מקום {results.length - currentIndex}
            </h3>
            <h2 className={`text-6xl md:text-8xl font-black transition-all duration-1000 ${revealed ? 'opacity-100 scale-100' : 'opacity-0 scale-50 blur-xl'}`}>
                {currentSong.title}
            </h2>
        </div>

        {/* Content Section */}
        {revealed ? (
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in zoom-in duration-500">
            {/* Left: Stats */}
            <div className="glass p-8 rounded-3xl border-pink-500/30 border-2 shadow-[0_0_50px_rgba(236,72,153,0.1)]">
                <div className="text-center mb-8">
                    <div className="text-sm opacity-50 mb-1 font-bold">ניקוד כולל</div>
                    <div className="text-7xl font-black text-pink-500">{currentSong.totalScore.toFixed(1)}</div>
                </div>
                
                <div className="space-y-4">
                    <h4 className="font-bold border-b border-white/10 pb-2">איך כולם הצביעו?</h4>
                    {currentSong.votes.map((v, i) => (
                        <div key={i} className="flex justify-between items-center bg-white/5 p-3 rounded-xl">
                            <span className="font-bold">{v.name}</span>
                            <span className={`font-black text-lg ${v.score >= 10 ? 'text-green-400' : v.score <= 3 ? 'text-red-400' : 'text-white'}`}>
                                {v.score}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Right: Comments */}
            <div className="glass p-8 rounded-3xl overflow-y-auto max-h-[400px] custom-scrollbar">
                <h4 className="font-bold mb-4 flex items-center gap-2"><span>💬</span> מה חשבו עליו?</h4>
                <div className="space-y-6">
                    {currentSong.votes.filter(v => v.comment).map((v, i) => (
                        <div key={i} className="relative bg-slate-900/40 p-4 rounded-2xl italic text-sm">
                            <span className="absolute -top-2 -right-2 bg-pink-600 text-[10px] font-bold px-2 py-0.5 rounded-full not-italic">
                                {v.name}
                            </span>
                            "{v.comment}"
                        </div>
                    ))}
                    {currentSong.votes.filter(v => v.comment).length === 0 && (
                        <p className="opacity-40 text-center py-10">אין הערות לשיר זה</p>
                    )}
                </div>
            </div>
          </div>
        ) : (
          <button 
            onClick={() => setRevealed(true)}
            className="group relative px-20 py-10 bg-white text-slate-950 rounded-full font-black text-4xl shadow-[0_0_60px_rgba(255,255,255,0.3)] hover:scale-110 active:scale-95 transition-all duration-300 overflow-hidden"
          >
            <span className="relative z-10">חשוף שיר!</span>
            <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-rose-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        )}
      </div>

      {/* Footer Controls */}
      <div className="fixed bottom-10 left-0 right-0 flex justify-center gap-4">
        <button 
            onClick={prev}
            disabled={currentIndex === 0}
            className="glass w-14 h-14 flex items-center justify-center rounded-full hover:bg-white/10 disabled:opacity-20 transition"
        >
          <span className="text-2xl">←</span>
        </button>
        <button 
            onClick={next}
            disabled={!revealed || isWinner}
            className="bg-white text-slate-950 px-10 rounded-full font-black hover:scale-105 disabled:opacity-20 transition"
        >
          {isWinner ? 'זהו השיר המנצח! 👑' : 'למקום הבא'}
        </button>
      </div>

      {/* Win Celebration overlay */}
      {isWinner && revealed && (
        <div className="fixed inset-0 pointer-events-none flex items-center justify-center">
            <div className="absolute inset-0 animate-pulse bg-pink-500/10" />
            <div className="z-10 text-9xl animate-bounce">🏆</div>
        </div>
      )}
    </div>
  );
};

export default PresentationScreen;
