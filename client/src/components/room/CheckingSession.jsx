import React from 'react';

const CheckingSession = () => {
  return (
    <div className="flex flex-col min-h-screen w-screen mesh-gradient text-white items-center justify-center p-6">
      <div className="w-12 h-12 border-4 border-zinc-800 border-t-indigo-500 rounded-full animate-spin"></div>
      <p className="mt-4 text-zinc-500 text-xs tracking-widest uppercase font-bold animate-pulse">Verifying Session...</p>
    </div>
  );
};

export default CheckingSession;
