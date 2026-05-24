import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { User, Message, CallSession } from "./src/types";

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "db.json");

// Middleware to parse large JSON (e.g. Base64 images and voice messages)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Dynamic DB in memory
interface Schema {
  users: User[];
  messages: Message[];
  calls: CallSession[];
}

let db: Schema = {
  users: [],
  messages: [],
  calls: []
};

// Load database from file if active
function loadDB() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      db = JSON.parse(data);
      console.log(`Database loaded successfully. Total users: ${db.users.length}`);
    } else {
      // Initialize with demo data so that it is not totally empty
      // Andi (08123456789) and Budi (08987654321) so they can chat immediately
      db = {
        users: [
          {
            id: "usr_08123456789",
            name: "Andi Wijaya (Demo)",
            phone: "08123456789",
            avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=Andi",
            registerMethod: "phone",
            createdAt: new Date().toISOString(),
          },
          {
            id: "usr_08987654321",
            name: "Budi Santoso (Demo)",
            phone: "08987654321",
            avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=Budi",
            registerMethod: "phone",
            createdAt: new Date().toISOString(),
          }
        ],
        messages: [
          {
            id: "msg_demo_1",
            senderId: "usr_08123456789",
            receiverId: "usr_08987654321",
            type: "text",
            content: "Halo Budi! Wah, asyik banget Bra Chat lancar banget.",
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            isRead: true
          },
          {
            id: "msg_demo_2",
            senderId: "usr_08987654321",
            receiverId: "usr_08123456789",
            type: "text",
            content: "Halo Andi! Iya nih, buat grup nongkrong rumah jadi eksklusif dan aman.",
            timestamp: new Date(Date.now() - 3500000).toISOString(),
            isRead: true
          }
        ],
        calls: []
      };
      saveDB();
    }
  } catch (err) {
    console.error("Error loading database:", err);
  }
}

function saveDB() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving database:", err);
  }
}

loadDB();

// Active SSE client connections
interface SSEClient {
  id: string;
  res: any;
}
let clients: SSEClient[] = [];

// Broadcasting function
function broadcast(event: string, payload: any) {
  const dataString = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
  clients.forEach(client => {
    try {
      client.res.write(dataString);
    } catch (e) {
      console.error(`Failed to send event to client ${client.id}`);
    }
  });
}

// REST Api endpoints

// SSE stream connector
app.get("/api/events", (req, res) => {
  const userId = req.query.userId as string;
  if (!userId) {
    return res.status(400).json({ error: "userId is required for stream connection" });
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  // Register client
  const newClient = { id: userId, res };
  clients.push(newClient);
  console.log(`SSE Client connected: ${userId}. Active clients: ${clients.length}`);

  // Set user online
  const user = db.users.find(u => u.id === userId);
  if (user) {
    user.isOnline = true;
    broadcast("user_presence", { userId, isOnline: true });
  }

  req.on("close", () => {
    clients = clients.filter(c => c.res !== res);
    console.log(`SSE Client disconnected: ${userId}. Active clients: ${clients.length}`);
    const user = db.users.find(u => u.id === userId);
    if (user) {
      user.isOnline = false;
      broadcast("user_presence", { userId, isOnline: false });
    }
  });
});

// Register or Login a User
app.post("/api/register", (req, res) => {
  const { name, phone, email, googleId, avatar, method } = req.body;

  if (!name || !method) {
    return res.status(400).json({ error: "Name and registration method are required." });
  }

  let existingUser: User | undefined;

  if (method === "phone") {
    if (!phone) {
      return res.status(400).json({ error: "Phone number is required for phone registration." });
    }
    existingUser = db.users.find(u => u.phone === phone);
  } else if (method === "google") {
    if (!email && !googleId) {
      return res.status(400).json({ error: "Email or Google ID is required for Google registration." });
    }
    existingUser = db.users.find(u => u.email === email || (googleId && u.id === `usr_google_${googleId}`));
  }

  if (existingUser) {
    // If user exists, log them in
    existingUser.name = name;
    if (avatar) existingUser.avatar = avatar;
    saveDB();
    broadcast("user_registered", existingUser);
    return res.json({ success: true, user: existingUser, isNew: false });
  }

  // Create new user (contacts will be permanently added to all users in loop)
  const userId = method === "phone" ? `usr_phone_${phone}` : `usr_google_${googleId || email.split("@")[0]}`;
  const newUser: User = {
    id: userId,
    name,
    phone,
    email,
    avatar: avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
    registerMethod: method,
    createdAt: new Date().toISOString(),
    isOnline: true
  };

  db.users.push(newUser);
  saveDB();

  console.log(`User registered permanently: ${name} (${userId})`);
  // Broadcast registration to notify everyone on Bra Chat
  broadcast("user_registered", { ...newUser, isOnline: true });

  return res.json({ success: true, user: newUser, isNew: true });
});

// Fetch all registered users (contacts)
app.get("/api/users", (req, res) => {
  // Return list of all users, mapping online status based on active SSE connections
  const mappedUsers = db.users.map(u => ({
    ...u,
    isOnline: clients.some(c => c.id === u.id)
  }));
  return res.json(mappedUsers);
});

// Get Chat history between two users
app.get("/api/messages", (req, res) => {
  const { senderId, receiverId } = req.query;

  if (!senderId || !receiverId) {
    return res.status(400).json({ error: "senderId and receiverId are required fields" });
  }

  const userMessages = db.messages.filter(
    m =>
      (m.senderId === senderId && m.receiverId === receiverId) ||
      (m.senderId === receiverId && m.receiverId === senderId)
  );

  // Set message isRead to true for received messages
  db.messages.forEach(m => {
    if (m.senderId === receiverId && m.receiverId === senderId) {
      m.isRead = true;
    }
  });
  saveDB();

  return res.json(userMessages);
});

// Send Chat Message (text, image, audio)
app.post("/api/messages", (req, res) => {
  const { senderId, receiverId, type, content } = req.body;

  if (!senderId || !receiverId || !type || !content) {
    return res.status(400).json({ error: "Missing required fields for messaging (senderId, receiverId, type, content)" });
  }

  const newMessage: Message = {
    id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    senderId,
    receiverId,
    type,
    content,
    timestamp: new Date().toISOString(),
    isRead: false
  };

  db.messages.push(newMessage);
  saveDB();

  // Broadcast real-time message event via SSE to the specific recipient (and back to sender)
  broadcast("new_message", newMessage);

  return res.json({ success: true, message: newMessage });
});

// Mark messages as read
app.post("/api/messages/read", (req, res) => {
  const { senderId, receiverId } = req.body;
  if (!senderId || !receiverId) {
    return res.status(400).json({ error: "senderId and receiverId are required" });
  }

  let updatedCount = 0;
  db.messages.forEach(m => {
    if (m.senderId === senderId && m.receiverId === receiverId && !m.isRead) {
      m.isRead = true;
      updatedCount++;
    }
  });

  if (updatedCount > 0) {
    saveDB();
    broadcast("messages_read", { senderId, receiverId });
  }

  return res.json({ success: true, updatedCount });
});

// Voice call signaling endpoints
app.post("/api/calls/initiate", (req, res) => {
  const { callerId, receiverId, type } = req.body;
  if (!callerId || !receiverId) {
    return res.status(400).json({ error: "callerId and receiverId are required" });
  }

  const callerUser = db.users.find(u => u.id === callerId);
  const receiverUser = db.users.find(u => u.id === receiverId);

  const newCall: CallSession = {
    id: `call_${Date.now()}`,
    callerId,
    receiverId,
    status: "ringing",
    type: type || "voice",
    timestamp: new Date().toISOString()
  };

  db.calls.push(newCall);
  saveDB();

  // Send ringing alert via SSE
  broadcast("call_invite", {
    call: newCall,
    callerName: callerUser?.name || "Teman Bra Chat",
    callerAvatar: callerUser?.avatar || "",
    receiverName: receiverUser?.name || "Teman Bra Chat"
  });

  return res.json({ success: true, call: newCall });
});

app.post("/api/calls/respond", (req, res) => {
  const { callId, status } = req.body; // status: 'accepted' | 'declined'
  if (!callId || !status) {
    return res.status(400).json({ error: "callId and status are required" });
  }

  const call = db.calls.find(c => c.id === callId);
  if (!call) {
    return res.status(404).json({ error: "Call session not found" });
  }

  call.status = status;
  saveDB();

  // Broadcast call update response
  broadcast("call_response", { callId, status });
  return res.json({ success: true, call });
});

app.post("/api/calls/end", (req, res) => {
  const { callId } = req.body;
  if (!callId) {
    return res.status(400).json({ error: "callId is required to end a call" });
  }

  const call = db.calls.find(c => c.id === callId);
  if (!call) {
    return res.status(404).json({ error: "Call session not found" });
  }

  call.status = "ended";
  saveDB();

  broadcast("call_response", { callId, status: "ended" });
  return res.json({ success: true, call });
});


// Serve Static Assets & handle Client Routings

async function startServer() {
  // Vite dev server mounting or Production builds index handling
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Bra Chat server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
