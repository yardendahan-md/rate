
export enum RatingMethod {
  EUROVISION = 'EUROVISION',
  DECIMAL = 'DECIMAL'
}

export interface Track {
  id: string;
  title: string;
}

export interface AlbumData {
  name: string;
  artist: string;
  coverUrl: string;
  tracks: Track[];
  facts: string[];
}

export interface Vote {
  participantName: string;
  ratings: Record<string, number>; // trackId -> score
  comments: Record<string, string>; // trackId -> comment
}

export interface RateSession {
  id: string;
  album: AlbumData;
  method: RatingMethod;
  votes: Vote[];
  status: 'setup' | 'voting' | 'results';
}
