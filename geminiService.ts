
import { GoogleGenAI, Type } from "@google/genai";
import { AlbumData } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fetchAlbumDetails = async (albumName: string, artistName: string): Promise<AlbumData> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Retrieve detailed information about the album "${albumName}" by "${artistName}". 
    You MUST return a valid JSON object. 
    Include:
    1. The official name and artist.
    2. A full tracklist with IDs (track_1, track_2, etc.) and titles.
    3. 3-5 interesting and true trivia facts about the album or artist.
    4. A high-quality image URL for the cover (use a placeholder if real URL is unknown).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          artist: { type: Type.STRING },
          coverUrl: { type: Type.STRING },
          tracks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING }
              },
              required: ["id", "title"]
            }
          },
          facts: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["name", "artist", "tracks", "facts"]
      }
    }
  });

  let text = response.text;
  
  // Clean potential markdown from response
  if (text.includes("```json")) {
    text = text.split("```json")[1].split("```")[0];
  } else if (text.includes("```")) {
    text = text.split("```")[1].split("```")[0];
  }
  
  try {
    const data = JSON.parse(text.trim());
    
    // Ensure we have a working cover URL
    if (!data.coverUrl || data.coverUrl.includes("placeholder") || !data.coverUrl.startsWith('http')) {
      data.coverUrl = `https://picsum.photos/seed/${encodeURIComponent(data.name + data.artist)}/600/600`;
    }
    
    return data;
  } catch (e) {
    console.error("Failed to parse AI response:", text);
    throw new Error("המערכת החזירה נתונים לא תקינים. נסה שוב.");
  }
};
