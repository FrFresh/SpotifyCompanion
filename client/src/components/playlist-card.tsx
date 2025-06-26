import { Play, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { SpotifyPlaylist } from "@/lib/spotify";

interface PlaylistCardProps {
  playlist: SpotifyPlaylist;
  onViewTracks?: (playlistId: string) => void;
}

export function PlaylistCard({ playlist, onViewTracks }: PlaylistCardProps) {
  const handlePlayClick = () => {
    window.open(playlist.spotifyUrl, '_blank');
  };

  const handleViewTracks = () => {
    if (onViewTracks) {
      onViewTracks(playlist.id);
    }
  };

  return (
    <Card className="bg-gray-50 rounded-xl p-4 border border-gray-200 hover:shadow-md transition-all duration-200 hover:transform hover:-translate-y-1">
      <div className="flex items-start space-x-4">
        <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
          {playlist.coverImage ? (
            <img 
              src={playlist.coverImage} 
              alt={`${playlist.name} playlist cover`}
              className="w-16 h-16 rounded-lg object-cover"
            />
          ) : (
            <Play className="w-8 h-8 text-white" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 mb-1">
            <h4 className="font-semibold text-gray-900 truncate">{playlist.name}</h4>
            <ExternalLink className="w-4 h-4 text-green-600" />
          </div>
          <p className="text-sm text-gray-600 mb-2">
            By {playlist.owner} • {playlist.likes.toLocaleString()} likes
          </p>
          {playlist.description && (
            <p className="text-xs text-gray-500 leading-relaxed mb-3 line-clamp-2">
              {playlist.description}
            </p>
          )}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">
              {playlist.trackCount} songs • {playlist.duration}
            </span>
            <div className="flex space-x-2">
              {onViewTracks && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleViewTracks}
                  className="text-xs text-gray-600 hover:text-gray-900"
                >
                  View Tracks
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={handlePlayClick}
                className="text-xs text-green-600 hover:text-green-700"
              >
                <Play className="w-3 h-3 mr-1" />
                Play
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
