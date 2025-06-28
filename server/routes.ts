import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertMessageSchema, insertPlaylistSchema, insertTrackSchema } from "@shared/schema";
import { z } from "zod";

const SPOTIFY_CLIENT_ID = process.env.SPOTIFY_CLIENT_ID || process.env.VITE_SPOTIFY_CLIENT_ID || "";
const SPOTIFY_CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET || "";

let spotifyAccessToken = "";

async function getSpotifyAccessToken() {
  if (spotifyAccessToken) return spotifyAccessToken;
  
  console.log('Getting Spotify access token...');
  console.log('Client ID present:', !!SPOTIFY_CLIENT_ID);
  console.log('Client Secret present:', !!SPOTIFY_CLIENT_SECRET);
  
  try {
    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString('base64')}`
      },
      body: 'grant_type=client_credentials'
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Spotify token error response:', errorText);
      throw new Error(`Failed to get Spotify token: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Successfully got Spotify access token');
    spotifyAccessToken = data.access_token;
    
    // Refresh token before it expires
    setTimeout(() => {
      spotifyAccessToken = "";
    }, (data.expires_in - 60) * 1000);
    
    return spotifyAccessToken;
  } catch (error) {
    console.error('Error getting Spotify access token:', error);
    throw error;
  }
}

async function searchSpotifyPlaylists(query: string, limit = 20) {
  try {
    const token = await getSpotifyAccessToken();
    const response = await fetch(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=playlist&limit=${limit}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Spotify API error response:', errorText);
      throw new Error(`Spotify API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Spotify API response:', JSON.stringify(data, null, 2));
    
    if (!data.playlists || !data.playlists.items) {
      console.error('Unexpected Spotify API response structure:', data);
      return [];
    }
    
    return data.playlists.items.filter((item: any) => item && item.id);
  } catch (error) {
    console.error('Error searching Spotify playlists:', error);
    throw error;
  }
}

async function getSpotifyPlaylistTracks(playlistId: string, limit = 50) {
  try {
    const token = await getSpotifyAccessToken();
    const response = await fetch(
      `https://api.spotify.com/v1/playlists/${playlistId}/tracks?limit=${limit}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    if (!response.ok) {
      throw new Error(`Spotify API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.items;
  } catch (error) {
    console.error('Error getting Spotify playlist tracks:', error);
    throw error;
  }
}

function formatDuration(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function formatPlaylistDuration(totalMs: number): string {
  const totalMinutes = Math.floor(totalMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get chat messages
  app.get("/api/messages", async (req, res) => {
    try {
      const messages = await storage.getMessages();
      res.json(messages);
    } catch (error) {
      console.error('Error getting messages:', error);
      res.status(500).json({ error: "Failed to get messages" });
    }
  });

  // Send a message and get AI response
  app.post("/api/messages", async (req, res) => {
    try {
      const { content } = req.body;
      
      if (!content || typeof content !== 'string') {
        return res.status(400).json({ error: "Message content is required" });
      }

      // Save user message
      const userMessage = await storage.createMessage({
        content,
        role: 'user'
      });

      // Process the message to determine if it's asking for playlists
      const isPlaylistQuery = content.toLowerCase().includes('playlist') || 
                             content.toLowerCase().includes('music') ||
                             content.toLowerCase().includes('song') ||
                             content.toLowerCase().includes('track');

      let assistantResponse = "";
      let playlistData = null;

      if (isPlaylistQuery) {
        try {
          // Extract search terms from the message
          const searchTerms = extractSearchTerms(content);
          const spotifyPlaylists = await searchSpotifyPlaylists(searchTerms, 5);
          
          if (spotifyPlaylists.length > 0) {
            // Save playlists to storage
            const savedPlaylists = [];
            for (const playlist of spotifyPlaylists) {
              if (!playlist || !playlist.id) {
                console.log('Skipping invalid playlist:', playlist);
                continue;
              }
              
              const playlistData = {
                id: playlist.id,
                name: playlist.name || 'Untitled Playlist',
                description: playlist.description || null,
                coverImage: playlist.images?.[0]?.url || null,
                trackCount: playlist.tracks?.total || 0,
                duration: "0m", // Will be calculated if needed
                owner: playlist.owner?.display_name || 'Unknown',
                likes: playlist.followers?.total || 0,
                spotifyUrl: playlist.external_urls?.spotify || `https://open.spotify.com/playlist/${playlist.id}`
              };
              
              try {
                const savedPlaylist = await storage.createPlaylist(playlistData);
                savedPlaylists.push(savedPlaylist);
              } catch (dbError) {
                console.error('Error saving playlist to database:', dbError);
                // Continue with next playlist instead of failing completely
              }
            }
            
            assistantResponse = `I found ${savedPlaylists.length} great playlists for you! Here are my top recommendations:`;
            playlistData = JSON.stringify(savedPlaylists);
          } else {
            assistantResponse = "I couldn't find any playlists matching your request. Try being more specific about the genre or mood you're looking for.";
          }
        } catch (error) {
          console.error('Error processing playlist query:', error);
          assistantResponse = "I'm having trouble accessing Spotify right now. Please try again later.";
        }
      } else {
        // General chat responses
        assistantResponse = generateChatResponse(content);
      }

      // Save assistant message
      const assistantMessage = await storage.createMessage({
        content: assistantResponse,
        role: 'assistant',
        playlistData
      });

      res.json({
        userMessage,
        assistantMessage
      });
    } catch (error) {
      console.error('Error processing message:', error);
      res.status(500).json({ error: "Failed to process message" });
    }
  });

  // Get playlist tracks
  app.get("/api/playlists/:id/tracks", async (req, res) => {
    try {
      const { id } = req.params;
      
      // First check if we have tracks in storage
      let tracks = await storage.getTracksByPlaylist(id);
      
      if (tracks.length === 0) {
        // Fetch from Spotify
        try {
          const spotifyTracks = await getSpotifyPlaylistTracks(id);
          
          // Save tracks to storage
          for (const item of spotifyTracks) {
            if (item.track) {
              const trackData = {
                id: item.track.id,
                name: item.track.name,
                artist: item.track.artists.map((a: any) => a.name).join(', '),
                duration: formatDuration(item.track.duration_ms),
                playlistId: id
              };
              
              const savedTrack = await storage.createTrack(trackData);
              tracks.push(savedTrack);
            }
          }
        } catch (error) {
          console.error('Error fetching tracks from Spotify:', error);
          return res.status(500).json({ error: "Failed to fetch playlist tracks" });
        }
      }
      
      res.json(tracks);
    } catch (error) {
      console.error('Error getting playlist tracks:', error);
      res.status(500).json({ error: "Failed to get playlist tracks" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

function extractSearchTerms(message: string): string {
  // Simple extraction of search terms from user message
  const lowerMessage = message.toLowerCase();
  
  // Common patterns to extract meaningful search terms
  const patterns = [
    /show me (.+?) playlist/,
    /find (.+?) playlist/,
    /(.+?) playlist/,
    /(.+?) music/,
    /music for (.+)/,
    /(.+?) songs/
  ];
  
  for (const pattern of patterns) {
    const match = lowerMessage.match(pattern);
    if (match && match[1]) {
      return match[1].trim();
    }
  }
  
  // Fallback: remove common words and use what remains
  const words = lowerMessage.split(' ');
  const stopWords = ['show', 'me', 'find', 'get', 'playlist', 'playlists', 'music', 'songs', 'for', 'some', 'a', 'an', 'the'];
  const searchWords = words.filter(word => !stopWords.includes(word) && word.length > 2);
  
  return searchWords.join(' ') || 'popular';
}

function generateChatResponse(message: string): string {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
    return "👋 Hi! I'm your AI music assistant. I can help you discover playlists, find songs, and explore your Spotify library. What kind of music are you in the mood for today?";
  }
  
  if (lowerMessage.includes('help')) {
    return "I can help you with:\n• Finding playlists by genre, mood, or activity\n• Showing you what's in specific playlists\n• Discovering new music based on your preferences\n• Exploring your Spotify library\n\nJust ask me about any type of music you're interested in!";
  }
  
  if (lowerMessage.includes('thank')) {
    return "You're welcome! Is there anything else I can help you with regarding music or playlists?";
  }
  
  return "I'm here to help you with music and playlists! Try asking me to find playlists for specific moods, genres, or activities. For example, you could say 'find workout playlists' or 'show me chill music for studying'.";
}
