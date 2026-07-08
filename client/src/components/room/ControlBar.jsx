import React from 'react';
import { BiVideo, BiVideoOff, BiMicrophone, BiMicrophoneOff, BiPhoneOff } from 'react-icons/bi';

const ControlBar = ({ isAudioOn, isVideoOn, onToggleAudio, onToggleVideo, onLeaveCall }) => {
  return (
    <nav className="fixed bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-6 px-8 py-4 glass rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 z-[100] transform active:scale-95 transition-transform duration-200">
      <button 
        onClick={onToggleAudio} 
        className="w-12 h-12 flex items-center justify-center rounded-full bg-zinc-800/50 hover:bg-zinc-700 text-zinc-300 transition-all hover:scale-110 active:scale-90 border border-zinc-700/50 group relative"
      >
        {isAudioOn ? <BiMicrophone className="w-5 h-5" /> : <BiMicrophoneOff className="w-5 h-5" />}
        <span className="absolute -top-12 left-1/2 -translate-x-1/2 bg-zinc-900 px-2 py-1 rounded text-[10px] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-zinc-800">
          Toggle Mute
        </span>
      </button>

      <button 
        onClick={onToggleVideo} 
        className="w-12 h-12 flex items-center justify-center rounded-full bg-zinc-800/50 hover:bg-zinc-700 text-zinc-300 transition-all hover:scale-110 active:scale-90 border border-zinc-700/50 group relative"
      >
        {isVideoOn ? <BiVideo className="w-5 h-5" /> : <BiVideoOff className="w-5 h-5" />}
        <span className="absolute -top-12 left-1/2 -translate-x-1/2 bg-zinc-900 px-2 py-1 rounded text-[10px] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-zinc-800">
          Toggle Video
        </span>
      </button>

      <div className="w-px h-6 bg-zinc-800 mx-2"></div>

      <button
        onClick={onLeaveCall}
        className="px-6 h-12 flex items-center gap-3 rounded-full bg-red-600 hover:bg-red-500 text-white font-bold text-sm shadow-[0_0_20px_rgba(239,68,68,0.3)] transition-all hover:scale-105 active:scale-95 group relative"
      >
        <BiPhoneOff className="w-5 h-5 rotate-135" />
        <span className="hidden md:inline uppercase tracking-widest text-[10px]">End Session</span>
        <span className="absolute -top-12 left-1/2 -translate-x-1/2 bg-zinc-900 px-2 py-1 rounded text-[10px] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-zinc-800">
          Leave Room
        </span>
      </button>
    </nav>
  );
};

export default ControlBar;
