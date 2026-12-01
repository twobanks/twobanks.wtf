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
    <footer className="relative z-40 border-x border-b border-border bg-background pt-6 pb-20">
      {/* Rodapé institucional */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Thiago Gonçalves Soares — twobanks.wtf</p>
          <p className="text-subtle-foreground">where i register my randomness 🛸</p>
        </div>
      </div>
    </footer>
  );
}
