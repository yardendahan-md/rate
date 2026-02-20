
import React, { useState } from 'react';
import { RateSession, Vote } from '../types';

interface AdminDashboardProps {
  session: RateSession;
  onGoToVoting: () => void;
  onImportVote: (vote: Vote) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ session, onGoToVoting, onImportVote }) => {
  const [copied, setCopied] = useState(false);
  
  // Construct a shareable URL that includes album details for others to load
  const shareUrl = `${window.location.origin}${window.location.pathname}?album=${encodeURIComponent(session.album.name)}&artist=${encodeURIComponent(session.album.artist)}&method=${session.method}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Fallback for non-secure contexts or older browsers
      const textArea = document.createElement("textarea");
      textArea.value = shareUrl;
      textArea.style.position = "fixed";
      textArea.style.left = "-9999px";
      textArea.style.top = "0";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        alert("לא הצלחנו להעתיק אוטומטית. העתק ידנית מהשורה.");
      }
      document.body.removeChild(textArea);
    }
  };

  const handleManualImport = () => {
    const code = prompt("הדבק כאן את קוד ההצבעה שקיבלת מהחבר:");
    if (!code) return;
    
    try {
      // Use atob safely (voted codes are base64 encoded strings)
      const voteData = JSON.parse(decodeURIComponent(atob(code)));
      onImportVote(voteData);
    } catch (e) {
      alert("קוד הצבעה לא תקין. וודא שהעתקת את כל הקוד.");
    }
  };

  return (
    <div className="space-y-8">
      <div className="glass p-8 rounded-3xl flex flex-col md:flex-row items-center gap-8">
        <img 
          src={session.album.coverUrl} 
          alt={session.album.name} 
          className="w-48 h-48 rounded-2xl shadow-2xl object-cover"
        />
        <div className="text-center md:text-right flex-1">
          <h2 className="text-4xl font-black mb-1">{session.album.name}</h2>
          <p className="text-2xl opacity-70 mb-4">{session.album.artist}</p>
          <div className="flex flex-wrap gap-2 justify-center md:justify-start">
             <span className="bg-white/10 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
               {session.method === 'EUROVISION' ? 'אירוויזיון' : 'ניקוד חופשי'}
             </span>
             <span className="bg-pink-500/20 text-pink-300 px-3 py-1 rounded-full text-xs font-bold">
               {session.album.tracks.length} שירים
             </span>
          </div>
        </div>
        <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 w-full md:w-auto text-center">
            <div className="text-5xl font-black mb-1 text-pink-500">{session.votes.length}</div>
            <div className="text-sm font-bold opacity-60 uppercase tracking-tighter">הצבעות שהתקבלו</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="glass p-6 rounded-3xl">
          <h3 className="text-xl font-black mb-4 flex items-center gap-2">
            <span>🔗</span> שתף את הרייט
          </h3>
          <p className="text-sm opacity-70 mb-4">שלח את הקישור הבא לחברים שלך כדי שיוכלו לדרג את האלבום:</p>
          <div className="flex gap-2">
            <input 
              readOnly 
              value={shareUrl}
              className="flex-1 bg-slate-800 border border-white/10 rounded-xl py-2 px-3 text-xs font-mono"
            />
            <button 
              onClick={copyLink}
              className={`${copied ? 'bg-green-600 text-white' : 'bg-white text-slate-900'} px-4 py-2 rounded-xl font-bold text-sm transition-colors min-w-[80px]`}
            >
              {copied ? 'הועתק!' : 'העתק'}
            </button>
          </div>
          <div className="flex gap-2 mt-4">
            <button 
              onClick={onGoToVoting}
              className="flex-1 glass border-pink-500/50 border text-pink-400 font-bold py-2 rounded-xl text-sm"
            >
              אני רוצה להצביע
            </button>
            <button 
              onClick={handleManualImport}
              className="flex-1 bg-pink-600/20 border border-pink-500/30 text-white font-bold py-2 rounded-xl text-sm hover:bg-pink-600/40"
            >
              ייבוא הצבעת חבר 📥
            </button>
          </div>
        </div>

        <div className="glass p-6 rounded-3xl">
          <h3 className="text-xl font-black mb-4 flex items-center gap-2">
            <span>👥</span> משתתפים שדירגו
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
            {session.votes.length === 0 ? (
              <p className="text-center py-8 opacity-40 italic">מחכים למצביעים הראשונים...</p>
            ) : (
              session.votes.map((vote, i) => (
                <div key={i} className="bg-white/5 p-3 rounded-xl flex justify-between items-center animate-in fade-in slide-in-from-right-2 duration-300">
                  <span className="font-bold">{vote.participantName}</span>
                  <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full">הושלם</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="glass p-8 rounded-3xl">
        <h3 className="text-xl font-black mb-4">עובדות מעניינות</h3>
        <ul className="space-y-4">
          {session.album.facts.map((fact, i) => (
            <li key={i} className="flex gap-4 items-start">
              <span className="bg-pink-500/20 p-2 rounded-lg text-pink-500">✨</span>
              <p className="opacity-80 leading-relaxed text-sm md:text-base">{fact}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default AdminDashboard;
