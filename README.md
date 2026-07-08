# Nook Video - WebRTC Video Calling Application

Nook Video is a premium, secure, and minimal video-conferencing application designed for seamless connection. It utilizes WebRTC for peer-to-peer real-time video/audio streaming and Socket.io for negotiation/signaling.

---

## 🚀 Features

- **P2P Video & Audio Calling**: Low-latency video and audio streams powered directly by WebRTC (`RTCPeerConnection`).
- **Interactive Signaling**: Automatic room state management and WebRTC handshake signaling facilitated via Socket.io.
- **Stunning User Interface**: Sleek, modern dark-themed aesthetics with interactive glassmorphic panels, mesh gradients, and glowing indicators.
- **Audio/Video Controls**: Toggle camera/microphone feeds on the fly directly from the floating control bar.
- **Secure Encrypted Sessions**: Secure end-to-end P2P streams using standard WebRTC security protocols.
- **Connection Diagnostics**: Visual indicator displaying connection states, partners' presence, and media errors (e.g. permission or device conflicts).

---

## 🛠️ Tech Stack

### Frontend (Client)
- **Framework**: [React 19](https://react.dev/) + [Vite](https://vite.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons**: `react-icons` (Bi icons)
- **Router**: `react-router-dom`
- **P2P Streaming**: Native Browser WebRTC API
- **Real-Time Connection**: `socket.io-client`

### Backend (Server)
- **Runtime**: [Node.js](https://nodejs.org/)
- **Framework**: [Express.js](https://expressjs.com/)
- **WebSocket Server**: [Socket.io](https://socket.io/)
- **Process Manager**: `nodemon` (development)

---

## 📂 Project Structure

```text
video_call/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── context/        # Socket & WebRTC Context definition
│   │   ├── providers/      # WebRTC Peer Provider & Socket Provider
│   │   ├── pages/          # Home and Room pages
│   │   ├── App.jsx         # App router setup
│   │   └── index.css       # Core styles & mesh-gradient configuration
│   ├── index.html          # Entry HTML page
│   └── package.json        # Frontend configuration and dependencies
│
└── server/                 # Express & Socket.io Backend
    ├── index.js            # Main backend server and Socket.io handlers
    ├── .env                # Environment configuration (Port definition)
    ├── .gitignore          # Server specific git exclusions
    └── package.json        # Backend configuration and dependencies
```

---

## ⚡ Getting Started

### 📋 Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (v16+ recommended) installed.

### 🔌 Running the Server
1. Navigate to the server folder:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up the `.env` file (if not already present):
   ```env
   PORT=8000
   ```
4. Start the server in development mode:
   ```bash
   npm run dev
   ```
   The backend will run on `http://localhost:8000`.

### 💻 Running the Client
1. Navigate to the client folder:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   The frontend will run on `http://localhost:5173`. Open this URL in multiple browser windows or devices to test the video call!

---

## 🤝 How it Works (Signaling & Connection Flow)

1. **Join Room**: A user registers using their email and a desired room name on the home page.
2. **User Notification**: When a new user joins a room, the server alerts existing participants in the room via socket.
3. **Offer Creation**: The existing participant creates a WebRTC SDP offer, sets it as their local description, and transmits it via Socket.io to the new user.
4. **Answer Generation**: The new user receives the offer, sets it as their remote description, creates a WebRTC SDP answer, sets it as their local description, and sends it back.
5. **Establish P2P Connection**: Once the original caller receives the answer and sets it as their remote description, the WebRTC peer connection transitions to a stable state.
6. **ICE Candidates**: Both peers dynamically exchange network candidates (`icecandidate` events) via sockets to establish the most efficient P2P route.
7. **Stream Exchange**: Local media tracks (audio/video) are added to the peer connection, rendering both streams once negotiation completes.
