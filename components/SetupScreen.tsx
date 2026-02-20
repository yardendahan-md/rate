
import React, { useState } from 'react';
import { RatingMethod, AlbumData } from '../types';
import { fetchAlbumDetails } from '../geminiService';

interface SetupScreenProps {
  onComplete: (album: AlbumData, method: RatingMethod) => void;
}

const SetupScreen: React.FC<SetupScreenProps> = ({ onComplete }) => {
  const [albumName, setAlbumName] = useState('');
  const [artistName, setArtistName] = useState('');
  const [method, setMethod] = useState<RatingMethod>(RatingMethod.EUROVISION);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!albumName.trim() || !artistName.trim()) {
      setError('חובה למלא גם את שם האלבום וגם את שם האמן כדי להמשיך.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await fetchAlbumDetails(albumName, artistName);
      if (!data.tracks || data.tracks.length === 0) {
        throw new Error("לא נמצאו שירים לאלבום זה.");
      }
      onComplete(data, method);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'אופס! לא הצלחנו למצוא את האלבום. נסה שוב או בדוק את האיות.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass p-8 rounded-3xl shadow-2xl max-w-2xl mx-auto border border-white/10">
      <h2 className="text-3xl font-black mb-6 text-center">הגדרת רייט חדש</h2>
      
      <form onSubmit={handleSearch} className="space-y-6">
        <div>
          <label className="block text-sm font-bold mb-2 opacity-80">שם האלבום</label>
          <input 
            type="text" 
            value={albumName}
            onChange={(e) => setAlbumName(e.target.value)}
            className="w-full bg-slate-800/50 border border-white/20 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-pink-500 transition"
            placeholder="למשל: Random Access Memories"
          />
        </div>

        <div>
          <label className="block text-sm font-bold mb-2 opacity-80">שם האמן</label>
          <input 
            type="text" 
            value={artistName}
            onChange={(e) => setArtistName(e.target.value)}
            className="w-full bg-slate-800/50 border border-white/20 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-pink-500 transition"
            placeholder="למשל: Daft Punk"
          />
        </div>

        <div>
          <label className="block text-sm font-bold mb-3 opacity-80">שיטת דירוג</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setMethod(RatingMethod.EUROVISION)}
              className={`p-4 rounded-xl border-2 transition text-right ${method === RatingMethod.EUROVISION ? 'border-pink-500 bg-pink-500/20' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}
            >
              <div className="font-black text-lg">שיטת אירוויזיון</div>
              <div className="text-xs opacity-70">12, 10, 8-1 וכל השאר 0. ייחודי לכל שיר.</div>
            </button>
            <button
              type="button"
              onClick={() => setMethod(RatingMethod.DECIMAL)}
              className={`p-4 rounded-xl border-2 transition text-right ${method === RatingMethod.DECIMAL ? 'border-pink-500 bg-pink-500/20' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}
            >
              <div className="font-black text-lg">שיטת ניקוד (1-10)</div>
              <div className="text-xs opacity-70">ניתן להשתמש בעשרוני. שיר אחד מקבל 12, שיר אחד 0.</div>
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-500/50 p-4 rounded-xl text-red-300 text-sm font-bold text-center animate-pulse">
            {error}
          </div>
        )}

        <button 
          type="submit" 
          disabled={loading}
          className="w-full bg-gradient-to-r from-pink-600 to-rose-600 text-white font-black py-4 rounded-2xl shadow-xl hover:scale-[1.02] active:scale-95 transition disabled:opacity-50"
        >
          {loading ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              <span>מייצר רייט... זה עשוי לקחת כמה שניות</span>
            </div>
          ) : 'צאו לדרך!'}
        </button>
      </form>
    </div>
  );
};

export default SetupScreen;
