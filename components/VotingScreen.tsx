
import React, { useState } from 'react';
import { RateSession, Vote, RatingMethod } from '../types';

interface VotingScreenProps {
  session: RateSession;
  onSubmit: (vote: Vote) => void;
}

const VotingScreen: React.FC<VotingScreenProps> = ({ session, onSubmit }) => {
  const [name, setName] = useState('');
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [showInstructions, setShowInstructions] = useState(true);
  const [completedVote, setCompletedVote] = useState<string | null>(null);

  const handleRate = (trackId: string, score: number) => {
    setRatings(prev => ({ ...prev, [trackId]: score }));
  };

  const handleComment = (trackId: string, comment: string) => {
    setComments(prev => ({ ...prev, [trackId]: comment }));
  };

  const validate = () => {
    if (!name.trim()) return "אנא הזן את שמך";
    
    const trackIds = session.album.tracks.map(t => t.id);
    if (Object.keys(ratings).length < trackIds.length) {
      return "אנא דרג את כל השירים באלבום";
    }

    if (session.method === RatingMethod.EUROVISION) {
      const values = Object.values(ratings) as number[];
      const counts: Record<number, number> = {};
      values.forEach(v => {
        if (v > 0) counts[v] = (counts[v] || 0) + 1;
      });

      const required = [12, 10, 8, 7, 6, 5, 4, 3, 2, 1];
      for (const req of required) {
        if (!counts[req] || counts[req] > 1) {
          return `בשיטת אירוויזיון, עליך לתת פעם אחת בדיוק את הניקוד: ${req}`;
        }
      }
    } else {
      const values = Object.values(ratings) as number[];
      const count12 = values.filter(v => v === 12).length;
      const count0 = values.filter(v => v === 0).length;
      if (count12 !== 1) return "עליך לבחור בדיוק שיר אחד שיקבל 12 (הכי אהוב)";
      if (count0 !== 1) return "עליך לבחור בדיוק שיר אחד שיקבל 0 (הכי פחות אהוב)";
    }

    return null;
  };

  const handleSubmit = () => {
    const error = validate();
    if (error) {
      alert(error);
      return;
    }
    const vote: Vote = { participantName: name, ratings, comments };
    onSubmit(vote);
    
    // Create a "sync code" since there's no backend
    const voteCode = btoa(encodeURIComponent(JSON.stringify(vote)));
    setCompletedVote(voteCode);
  };

  const copyVoteCode = () => {
    if (completedVote) {
      navigator.clipboard.writeText(completedVote);
      alert("קוד ההצבעה הועתק! שלח אותו למארח הרייט.");
    }
  };

  if (completedVote) {
    return (
      <div className="glass p-10 rounded-3xl shadow-2xl text-center space-y-6">
        <div className="text-6xl mb-4">✅</div>
        <h2 className="text-3xl font-black">הדירוג הושלם!</h2>
        <p className="opacity-80">מכיוון שזהו משחק חברתי ללא הרשמה, עליך לשלוח למארח את "קוד ההצבעה" שלך כדי שהוא יוכל להציג את הדירוג שלך במצגת.</p>
        
        <div className="bg-slate-900/50 p-4 rounded-xl border border-white/10">
          <textarea 
            readOnly 
            value={completedVote} 
            className="w-full bg-transparent text-[10px] font-mono opacity-50 h-24 focus:outline-none resize-none"
          />
        </div>

        <button 
          onClick={copyVoteCode}
          className="w-full bg-pink-600 text-white font-black py-4 rounded-2xl shadow-xl hover:bg-pink-500 transition"
        >
          העתק קוד הצבעה ושלח למארח
        </button>
      </div>
    );
  }

  if (showInstructions) {
    return (
      <div className="glass p-10 rounded-3xl shadow-2xl text-center">
        <h2 className="text-3xl font-black mb-6">איך מדרגים?</h2>
        <div className="text-right space-y-4 mb-8">
          {session.method === RatingMethod.EUROVISION ? (
            <>
              <p className="font-bold text-pink-400">שיטת אירוויזיון:</p>
              <ul className="list-disc pr-6 space-y-2 opacity-80">
                <li>עליך לבחור שיר אחד שיקבל <span className="font-black text-white">12 נקודות</span>.</li>
                <li>שיר אחד שיקבל <span className="font-black text-white">10 נקודות</span>.</li>
                <li>שאר השירים יקבלו ניקוד מ-8 עד 1.</li>
                <li>אם יש יותר מ-10 שירים, שאר השירים יקבלו 0.</li>
                <li>כל מספר (חוץ מ-0) חייב להופיע פעם אחת בלבד!</li>
              </ul>
            </>
          ) : (
            <>
              <p className="font-bold text-pink-400">שיטת ניקוד חופשי:</p>
              <ul className="list-disc pr-6 space-y-2 opacity-80">
                <li>דרג כל שיר בין 1 ל-10 (ניתן להשתמש במספרים עשרוניים).</li>
                <li><span className="font-black text-white">בדיוק שיר אחד</span> חייב לקבל 12 (הכי טוב באלבום).</li>
                <li><span className="font-black text-white">בדיוק שיר אחד</span> חייב לקבל 0 (המאופס שלך).</li>
              </ul>
            </>
          )}
        </div>
        <button 
          onClick={() => setShowInstructions(false)}
          className="bg-white text-slate-900 font-black py-4 px-10 rounded-2xl hover:scale-105 transition"
        >
          הבנתי, בואו נתחיל!
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-20">
      <div className="glass p-6 rounded-3xl sticky top-20 z-40">
        <label className="block text-sm font-bold mb-2">השם שלך:</label>
        <input 
          type="text" 
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full bg-slate-800 border border-white/20 rounded-xl py-3 px-4 focus:outline-none"
          placeholder="למשל: יוני הגבר"
        />
      </div>

      <div className="space-y-4">
        {session.album.tracks.map((track) => (
          <div key={track.id} className="glass p-5 rounded-2xl border border-white/5 space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-bold text-lg">{track.title}</span>
              <div className="flex items-center gap-2">
                <input 
                  type="number" 
                  step={session.method === RatingMethod.DECIMAL ? "0.1" : "1"}
                  value={ratings[track.id] ?? ''}
                  onChange={(e) => handleRate(track.id, parseFloat(e.target.value))}
                  placeholder="ציון"
                  className="w-20 bg-slate-800 border border-white/20 rounded-lg py-2 text-center font-black text-pink-500 focus:outline-none"
                />
              </div>
            </div>
            <textarea 
              placeholder="הערה על השיר (אופציונלי)..."
              value={comments[track.id] ?? ''}
              onChange={(e) => handleComment(track.id, e.target.value)}
              className="w-full bg-slate-800/30 border border-white/10 rounded-xl py-2 px-3 text-sm focus:outline-none h-16"
            />
          </div>
        ))}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 glass border-t border-white/10 flex justify-center z-50">
        <button 
          onClick={handleSubmit}
          className="bg-pink-600 text-white font-black py-4 px-12 rounded-2xl shadow-2xl hover:bg-pink-500 transition max-w-xs w-full"
        >
          סיים וקבל קוד הצבעה
        </button>
      </div>
    </div>
  );
};

export default VotingScreen;
