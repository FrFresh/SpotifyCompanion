export interface SpotifyPlaylist {
  id: string;
  name: string;
  description: string | null;
  coverImage: string | null;
  trackCount: number;
  duration: string;
  owner: string;
  likes: number;
  spotifyUrl: string;
}

export interface SpotifyTrack {
  id: string;
  name: string;
  artist: string;
  duration: string;
  playlistId: string | null;
}

export interface ChatMessage {
  id: number;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
  userId: number | null;
  playlistData: string | null;
}

export interface ChatResponse {
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
}
