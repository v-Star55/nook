import express from "express";
import { Server } from "socket.io";
import http from "node:http";
import dotenv from "dotenv";
import bodyParser from "body-parser";
import cors from "cors";

dotenv.config();

const app=express();

// ===== Middlewares =====
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5174"],
  credentials: true
}));

app.use(express.json());
app.use(bodyParser.json());

// ===== HTTP Server =====
const server = http.createServer(app);

// ===== Socket Server =====
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:5174"],
    methods: ["GET", "POST"],
    credentials: true
  }
});

const emailToSocketIdMap=new Map();
const socketIdToEmailMap=new Map();




io.on("connection",(socket)=>{
  console.log("connection made");

  
  socket.on("room:join",data=>{
    const {emailId,roomId}=data;
    console.log(`user ${emailId} joined the room ${roomId}`);
    emailToSocketIdMap.set(emailId,socket.id);
    socketIdToEmailMap.set(socket.id,emailId);
    socket.join(roomId);
    
    // Broadcast to others in the room
    socket.broadcast.to(roomId).emit("user:joined",{emailId});
    
    // Log the current state of maps for debugging
    console.log("Joined Room:", roomId, "User:", emailId, "SocketId:", socket.id);
  })

  socket.on("call:offer",({emailId,offer})=>{
    const fromEmailId=socketIdToEmailMap.get(socket.id);
    const socketId=emailToSocketIdMap.get(emailId);
    console.log(`Sending offer from ${fromEmailId} to ${emailId}`);
    io.to(socketId).emit("incoming:offer",{offer,fromEmailId});
  })

  socket.on("call:accept",({emailId,answer})=>{
    const socketId=emailToSocketIdMap.get(emailId);
    const fromEmailId=socketIdToEmailMap.get(socket.id);
    console.log(`Call accepted by ${fromEmailId} for ${emailId}`);
    socket.to(socketId).emit("call:accepted",{answer});
  })

  socket.on("peer:ice-candidate", ({ emailId, candidate }) => {
    const socketId = emailToSocketIdMap.get(emailId);
    const fromEmailId = socketIdToEmailMap.get(socket.id);
    console.log(`Relaying ICE candidate from ${fromEmailId} to ${emailId}`);
    io.to(socketId).emit("incoming:ice-candidate", { candidate, fromEmailId });
  });

  socket.on("room:leave",data=>{
    const {emailId,roomId}=data;
    console.log(`user ${emailId} left the room ${roomId}`);
    emailToSocketIdMap.delete(emailId);
    socketIdToEmailMap.delete(socket.id);
    socket.leave(roomId);
    console.log("Left Room:", roomId, "User:", emailId, "SocketId:", socket.id);
  })

})



server.listen(process.env.PORT,()=>{
    console.log(`Server is running on port ${process.env.PORT}`);
});