import express from "express";
import { Server } from "socket.io";
import http from "node:http";
import dotenv from "dotenv";
import bodyParser from "body-parser";
import cors from "cors";
import { connectToDatabase } from "./lib/db.js";
import Room from "./db/model/room.js";

dotenv.config();

// Connect to MongoDB
connectToDatabase();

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

  
  socket.on("room:join", async (data) => {
    const { emailId, roomId, isCreator } = data;
    try {
      let room = await Room.findOne({ roomId });
      if (room) {
        if (room.isEnded) {
          socket.emit("room:ended", { roomId });
          return;
        }
      } else {
        if (!isCreator) {
          socket.emit("room:ended", { roomId });
          return;
        }
        await Room.create({
          roomId,
          hostEmailId: emailId,
          isEnded: false
        });
      }

      console.log(`user ${emailId} joined the room ${roomId}`);
      emailToSocketIdMap.set(emailId, socket.id);
      socketIdToEmailMap.set(socket.id, emailId);
      socket.join(roomId);
      
      // Broadcast to others in the room
      socket.broadcast.to(roomId).emit("user:joined", { emailId });
      
      // Log the current state of maps for debugging
      console.log("Joined Room:", roomId, "User:", emailId, "SocketId:", socket.id);
    } catch (err) {
      console.error("Error in room:join:", err);
    }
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

  socket.on("room:leave", async (data) => {
    const { emailId, roomId } = data;
    console.log(`user ${emailId} left the room ${roomId}`);
    socket.broadcast.to(roomId).emit("room:ended", { roomId });
    try {
      await Room.findOneAndUpdate({ roomId }, { isEnded: true });
    } catch (err) {
      console.error("Error setting room isEnded to true in DB:", err);
    }
    emailToSocketIdMap.delete(emailId);
    socketIdToEmailMap.delete(socket.id);
    socket.leave(roomId);
    console.log("Left Room:", roomId, "User:", emailId, "SocketId:", socket.id);
  })

  socket.on("disconnecting", () => {
    const emailId = socketIdToEmailMap.get(socket.id);
    if (emailId) {
      console.log(`user ${emailId} disconnecting`);
      for (const room of socket.rooms) {
        if (room !== socket.id) {
          socket.to(room).emit("room:ended", { roomId: room });
          Room.findOneAndUpdate({ roomId: room }, { isEnded: true }).catch((err) => {
            console.error("Error setting room isEnded to true in DB on disconnect:", err);
          });
        }
      }
      emailToSocketIdMap.delete(emailId);
      socketIdToEmailMap.delete(socket.id);
    }
  });

})



server.listen(process.env.PORT,()=>{
    console.log(`Server is running on port ${process.env.PORT}`);
});