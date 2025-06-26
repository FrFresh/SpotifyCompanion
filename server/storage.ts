import { users, messages, playlists, tracks, type User, type InsertUser, type Message, type InsertMessage, type Playlist, type InsertPlaylist, type Track, type InsertTrack } from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createMessage(message: InsertMessage): Promise<Message>;
  getMessages(limit?: number): Promise<Message[]>;
  
  createPlaylist(playlist: InsertPlaylist): Promise<Playlist>;
  getPlaylist(id: string): Promise<Playlist | undefined>;
  searchPlaylists(query: string): Promise<Playlist[]>;
  
  createTrack(track: InsertTrack): Promise<Track>;
  getTracksByPlaylist(playlistId: string): Promise<Track[]>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private messages: Map<number, Message>;
  private playlists: Map<string, Playlist>;
  private tracks: Map<string, Track>;
  private currentUserId: number;
  private currentMessageId: number;

  constructor() {
    this.users = new Map();
    this.messages = new Map();
    this.playlists = new Map();
    this.tracks = new Map();
    this.currentUserId = 1;
    this.currentMessageId = 1;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = this.currentMessageId++;
    const message: Message = { 
      ...insertMessage, 
      id, 
      timestamp: new Date(),
      userId: insertMessage.userId || null,
      playlistData: insertMessage.playlistData || null
    };
    this.messages.set(id, message);
    return message;
  }

  async getMessages(limit = 50): Promise<Message[]> {
    const allMessages = Array.from(this.messages.values())
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    return allMessages.slice(-limit);
  }

  async createPlaylist(insertPlaylist: InsertPlaylist): Promise<Playlist> {
    const playlist: Playlist = { 
      ...insertPlaylist,
      description: insertPlaylist.description || null,
      coverImage: insertPlaylist.coverImage || null,
      likes: insertPlaylist.likes || 0
    };
    this.playlists.set(playlist.id, playlist);
    return playlist;
  }

  async getPlaylist(id: string): Promise<Playlist | undefined> {
    return this.playlists.get(id);
  }

  async searchPlaylists(query: string): Promise<Playlist[]> {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.playlists.values()).filter(
      playlist => 
        playlist.name.toLowerCase().includes(lowerQuery) ||
        (playlist.description && playlist.description.toLowerCase().includes(lowerQuery))
    );
  }

  async createTrack(insertTrack: InsertTrack): Promise<Track> {
    const track: Track = { 
      ...insertTrack,
      playlistId: insertTrack.playlistId || null
    };
    this.tracks.set(track.id, track);
    return track;
  }

  async getTracksByPlaylist(playlistId: string): Promise<Track[]> {
    return Array.from(this.tracks.values()).filter(
      track => track.playlistId === playlistId
    );
  }
}

export const storage = new MemStorage();
