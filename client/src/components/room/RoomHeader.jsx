import React from 'react';

const RoomHeader = ({ roomId, remoteEmailId, mediaError }) => {
  return (
    <header className='w-full max-w-7xl h-16 flex items-center justify-between px-6 rounded-2xl glass shadow-2xl mb-8 z-50 transform hover:scale-[1.01] transition-all duration-300'>
      <div className="flex items-center gap-4">
        <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]"></div>
        <h1 className="text-sm md:text-lg font-medium tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
          Room: <span className="font-bold text-white">{roomId}</span>
        </h1>
        {remoteEmailId && (
          <div className="hidden md:flex items-center gap-2 border-l border-zinc-800 ml-4 pl-4">
            <span className="text-zinc-500 text-xs">CONNECTED WITH</span>
            <span className="text-zinc-200 text-xs font-mono bg-zinc-800/50 px-2 py-0.5 rounded italic">
              {remoteEmailId}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        {mediaError && (
          <div className="group relative flex items-center">
            <div className="bg-red-500/20 text-red-400 text-[10px] md:text-xs px-3 py-1 transparent border border-red-500/30 rounded-full animate-pulse flex items-center gap-2 cursor-help">
              <span className="hidden md:inline">SIGNAL STRETCH: </span> ⚠️ MEDIA ERROR
            </div>
            <div className="absolute top-full right-0 mt-2 w-48 p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-[10px] text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-2xl">
              {mediaError}
            </div>
          </div>
        )}
        <div className="flex items-center gap-2 px-3 py-1 bg-zinc-800/30 rounded-lg border border-zinc-700/50">
          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
          <span className="text-[10px] uppercase tracking-widest text-emerald-500 font-bold">Secure Connection</span>
        </div>
      </div>
    </header>
  );
};

export default RoomHeader;
