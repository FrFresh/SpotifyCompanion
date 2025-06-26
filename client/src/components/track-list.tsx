import { Music } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { SpotifyTrack } from "@/lib/spotify";

interface TrackListProps {
  tracks: SpotifyTrack[];
  playlistName?: string;
  onViewMore?: () => void;
}

export function TrackList({ tracks, playlistName, onViewMore }: TrackListProps) {
  if (tracks.length === 0) {
    return (
      <Card className="bg-gray-50 rounded-xl p-4 border border-gray-200">
        <p className="text-gray-500 text-center">No tracks available</p>
      </Card>
    );
  }

  const displayTracks = tracks.slice(0, 5);
  const hasMore = tracks.length > 5;

  return (
    <Card className="bg-gray-50 rounded-xl p-4 border border-gray-200">
      {playlistName && (
        <h4 className="font-semibold text-gray-900 mb-3">
          Tracks from "{playlistName}"
        </h4>
      )}
      <div className="space-y-3">
        {displayTracks.map((track) => (
          <div
            key={track.id}
            className="flex items-center space-x-3 p-2 rounded-lg hover:bg-white transition-colors"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-400 rounded flex items-center justify-center flex-shrink-0">
              <Music className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900 truncate">{track.name}</p>
              <p className="text-sm text-gray-600 truncate">{track.artist}</p>
            </div>
            <span className="text-xs text-gray-400">{track.duration}</span>
          </div>
        ))}
      </div>
      
      {hasMore && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <Button
            variant="ghost"
            className="w-full text-green-600 hover:text-green-700 text-sm font-medium"
            onClick={onViewMore}
          >
            <Music className="w-4 h-4 mr-2" />
            View all {tracks.length} tracks
          </Button>
        </div>
      )}
    </Card>
  );
}
