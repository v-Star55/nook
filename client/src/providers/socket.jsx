import React, { useMemo } from 'react';
import { io } from 'socket.io-client';
import { SocketContext } from '../context/SocketContext';

export const SocketProvider = ({ children }) => {
    const socket = useMemo(() => io('http://localhost:8000'), []);

    return (
        <SocketContext.Provider value={socket}>
            {children}
        </SocketContext.Provider>
    );
}
