import { users, messages, playlists, tracks, type User, type InsertUser, type Message, type InsertMessage, type Playlist, type InsertPlaylist, type Track, type InsertTrack } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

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

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const [message] = await db
      .insert(messages)
      .values(insertMessage)
      .returning();
    return message;
  }

  async getMessages(limit = 50): Promise<Message[]> {
    const messageList = await db
      .select()
      .from(messages)
      .orderBy(messages.timestamp)
      .limit(limit);
    return messageList;
  }

  async createPlaylist(insertPlaylist: InsertPlaylist): Promise<Playlist> {
    const [playlist] = await db
      .insert(playlists)
      .values(insertPlaylist)
      .returning();
    return playlist;
  }

  async getPlaylist(id: string): Promise<Playlist | undefined> {
    const [playlist] = await db.select().from(playlists).where(eq(playlists.id, id));
    return playlist || undefined;
  }

  async searchPlaylists(query: string): Promise<Playlist[]> {
    const playlistList = await db
      .select()
      .from(playlists)
      .where(eq(playlists.name, query)); // Simple search for now
    return playlistList;
  }

  async createTrack(insertTrack: InsertTrack): Promise<Track> {
    const [track] = await db
      .insert(tracks)
      .values(insertTrack)
      .returning();
    return track;
  }

  async getTracksByPlaylist(playlistId: string): Promise<Track[]> {
    const trackList = await db
      .select()
      .from(tracks)
      .where(eq(tracks.playlistId, playlistId));
    return trackList;
  }
}

export const storage = new DatabaseStorage();
