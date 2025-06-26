import React, { useEffect, useRef } from "react";
import { Bot, User, Lightbulb } from "lucide-react";
import { PlaylistCard } from "./playlist-card";
import { TrackList } from "./track-list";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { ChatMessage, SpotifyPlaylist, SpotifyTrack } from "@/lib/spotify";

interface MessageListProps {
  messages: ChatMessage[];
  isLoading: boolean;
}

export function MessageList({ messages, isLoading }: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleViewTracks = async (playlistId: string) => {
    try {
      const response = await apiRequest('GET', `/api/playlists/${playlistId}/tracks`);
      const tracks = await response.json();
      console.log('Tracks:', tracks);
      // This would typically open a modal or expand the playlist
    } catch (error) {
      console.error('Error fetching tracks:', error);
    }
  };

  const TypingIndicator = () => (
    <div className="flex items-start space-x-3 animate-fade-in">
      <div className="w-8 h-8 bg-gradient-to-br from-green-600 to-green-500 rounded-full flex items-center justify-center flex-shrink-0">
        <Bot className="w-4 h-4 text-white" />
      </div>
      <div className="bg-white rounded-2xl rounded-tl-md px-4 py-3 shadow-sm border border-gray-100">
        <div className="flex space-x-1">
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
        </div>
      </div>
    </div>
  );

  const renderMessage = (message: ChatMessage) => {
    const isUser = message.role === 'user';
    let playlists: SpotifyPlaylist[] = [];
    
    if (message.playlistData) {
      try {
        playlists = JSON.parse(message.playlistData);
      } catch (error) {
        console.error('Error parsing playlist data:', error);
      }
    }

    return (
      <div
        key={message.id}
        className={`flex items-start space-x-3 animate-fade-in ${
          isUser ? 'justify-end' : ''
        }`}
      >
        {isUser ? (
          <>
            <div className="bg-green-600 rounded-2xl rounded-tr-md px-4 py-3 shadow-sm max-w-2xl">
              <p className="text-white leading-relaxed">{message.content}</p>
            </div>
            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
              <User className="w-4 h-4 text-gray-600" />
            </div>
          </>
        ) : (
          <>
            <div className="w-8 h-8 bg-gradient-to-br from-green-600 to-green-500 rounded-full flex items-center justify-center flex-shrink-0">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="bg-white rounded-2xl rounded-tl-md px-4 py-3 shadow-sm border border-gray-100 max-w-3xl">
              <p className="text-gray-800 leading-relaxed mb-4">{message.content}</p>
              
              {playlists.length > 0 && (
                <div className="space-y-4">
                  {playlists.map((playlist) => (
                    <PlaylistCard
                      key={playlist.id}
                      playlist={playlist}
                      onViewTracks={handleViewTracks}
                    />
                  ))}
                  
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-sm text-blue-800">
                      <Lightbulb className="w-4 h-4 inline mr-2" />
                      <strong>Pro tip:</strong> You can also ask me to create a custom playlist based on specific artists, moods, or genres!
                    </p>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    );
  };

  // Show welcome message if no messages
  const showWelcome = messages.length === 0;

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
      {showWelcome && (
        <div className="flex items-start space-x-3 animate-fade-in">
          <div className="w-8 h-8 bg-gradient-to-br from-green-600 to-green-500 rounded-full flex items-center justify-center flex-shrink-0">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div className="bg-white rounded-2xl rounded-tl-md px-4 py-3 shadow-sm border border-gray-100 max-w-2xl">
            <p className="text-gray-800 leading-relaxed">
              👋 Hi! I'm your AI music assistant. I can help you discover playlists, find songs, and explore your Spotify library. What kind of music are you in the mood for today?
            </p>
          </div>
        </div>
      )}
      
      {messages.map(renderMessage)}
      
      {isLoading && <TypingIndicator />}
      
      <div ref={messagesEndRef} />
    </div>
  );
}
