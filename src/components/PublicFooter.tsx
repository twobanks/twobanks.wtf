"use client";

export interface NowPlayingTrack {
  title: string;
  artist: string;
  album?: string;
  isPlaying: boolean;
  songUrl?: string;
}

interface PublicFooterProps {
  isLoggedIn?: boolean;
  currentTrack?: NowPlayingTrack | null;
}

export function PublicFooter({
  isLoggedIn: _isLoggedIn = false,
  currentTrack: _currentTrack,
}: PublicFooterProps) {
  return (
    <footer className="relative z-40 border-x border-b border-border bg-background pt-6 pb-12">
      {/* Espaço reservado para não conflitar com o FloatingDock fixo */}
    </footer>
  );
}
