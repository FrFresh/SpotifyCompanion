import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  role: text("role").notNull(), // 'user' or 'assistant'
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  userId: integer("user_id"),
  playlistData: text("playlist_data"), // JSON string for playlist info
});

export const playlists = pgTable("playlists", {
  id: text("id").primaryKey(), // Spotify playlist ID
  name: text("name").notNull(),
  description: text("description"),
  coverImage: text("cover_image"),
  trackCount: integer("track_count").notNull().default(0),
  duration: text("duration"),
  owner: text("owner").notNull(),
  likes: integer("likes").default(0),
  spotifyUrl: text("spotify_url").notNull(),
});

export const tracks = pgTable("tracks", {
  id: text("id").primaryKey(), // Spotify track ID
  name: text("name").notNull(),
  artist: text("artist").notNull(),
  duration: text("duration").notNull(),
  playlistId: text("playlist_id").references(() => playlists.id),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertMessageSchema = createInsertSchema(messages).pick({
  content: true,
  role: true,
  userId: true,
  playlistData: true,
});

export const insertPlaylistSchema = createInsertSchema(playlists).pick({
  id: true,
  name: true,
  description: true,
  coverImage: true,
  trackCount: true,
  duration: true,
  owner: true,
  likes: true,
  spotifyUrl: true,
});

export const insertTrackSchema = createInsertSchema(tracks).pick({
  id: true,
  name: true,
  artist: true,
  duration: true,
  playlistId: true,
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Playlist = typeof playlists.$inferSelect;
export type InsertPlaylist = z.infer<typeof insertPlaylistSchema>;
export type Track = typeof tracks.$inferSelect;
export type InsertTrack = z.infer<typeof insertTrackSchema>;
