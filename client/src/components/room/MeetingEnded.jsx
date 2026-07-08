import React from 'react';
import { BiPhoneOff } from 'react-icons/bi';

const MeetingEnded = () => {
  return (
    <div className="flex flex-col min-h-screen w-screen mesh-gradient text-white items-center justify-center p-6 sm:p-12 overflow-hidden relative">
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-indigo-600/10 rounded-full blur-[100px] animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] animate-pulse delay-1000"></div>

      <div className="max-w-md w-full flex flex-col items-center z-10 text-center">
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-black mb-4 tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-zinc-500">
            Meeting <span className="text-zinc-500">Ended</span>
          </h1>
          <p className="text-zinc-500 text-sm max-w-xs mx-auto font-medium">
            This video session has been closed and can no longer be joined.
          </p>
        </div>

        <div className="w-full glass rounded-[32px] p-8 shadow-2xl border border-white/5 relative overflow-hidden">
          <div className="flex flex-col items-center gap-6">
            <div className="w-16 h-16 rounded-full bg-zinc-800/50 border border-zinc-700/50 flex items-center justify-center text-zinc-400">
              <BiPhoneOff className="w-8 h-8 rotate-135" />
            </div>
            <p className="text-zinc-400 text-sm">
              The host or participants have ended this call. If you need to reconnect, please start a new call space.
            </p>
            <button 
              id="meeting-ended-home-btn"
              onClick={() => window.location.href = '/'}
              className="w-full flex items-center justify-center gap-3 bg-white text-black font-black text-xs uppercase tracking-widest p-4 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:bg-zinc-200 cursor-pointer"
            >
              Create New Call
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MeetingEnded;
