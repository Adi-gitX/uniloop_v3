const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const http = require("http");
const helmet = require("helmet");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

const app = express();
const httpServer = http.createServer(app);
const prisma = new PrismaClient();
const PORT = process.env.PORT || 4000;

// Socket.IO setup with CORS
const io = new Server(httpServer, {
  cors: {
    origin: "*", // Configure this with your Expo dev URL in production
    methods: ["GET", "POST"],
  },
});

// Middleware
app.use(helmet());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cors());

// Logging
app.use((req, res, next) => {
  const now = new Date().toISOString();
  console.log(`[${now}] ${req.method} ${req.originalUrl}`);
  next();
});

// Make prisma available in request
app.use((req, res, next) => {
  req.prisma = prisma;
  next();
});

// Routes
app.use("/auth", require("./routes/auth"));
app.use("/users", require("./routes/users"));
app.use("/posts", require("./routes/posts"));
app.use("/events", require("./routes/events"));
app.use("/menu", require("./routes/menu"));
app.use("/classes", require("./routes/classes"));
app.use("/attendance", require("./routes/attendance"));
app.use("/groups", require("./routes/groups"));
app.use("/ai", require("./routes/ai"));
app.use("/chat", require("./routes/chat"));
app.use("/dating", require("./routes/dating"));
app.use("/dating", require("./routes/dating"));
app.use("/sage", require("./routes/sage"));
app.use("/admin", require("./routes/admin"));

// Health Check
app.get("/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true, db: "connected" });
  } catch (err) {
    res.status(500).json({ ok: false, db: "disconnected", error: err.message });
  }
});

app.get("/", (req, res) => res.json({ message: "Uniloop V2 API" }));

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Internal Server Error", error: err.message });
});

// Socket.IO Authentication Middleware
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;

  if (!token) {
    return next(new Error("Authentication error: No token provided"));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = decoded; // Attach user info to socket
    next();
  } catch (err) {
    next(new Error("Authentication error: Invalid token"));
  }
});

// Socket.IO Event Handlers
io.on("connection", (socket) => {
  console.log(`[Socket] User connected: ${socket.user.sub} (${socket.id})`);

  // Join a conversation room
  socket.on("join_conversation", (conversationId) => {
    socket.join(`conv:${conversationId}`);
    console.log(`[Socket] User ${socket.user.sub} joined conversation ${conversationId}`);
  });

  // Leave a conversation room
  socket.on("leave_conversation", (conversationId) => {
    socket.leave(`conv:${conversationId}`);
    console.log(`[Socket] User ${socket.user.sub} left conversation ${conversationId}`);
  });

  // Send a message
  socket.on("send_message", async ({ conversationId, text }) => {
    try {
      // Verify user is participant
      const conversation = await prisma.conversation.findFirst({
        where: {
          id: conversationId,
          participants: {
            some: {
              userId: socket.user.sub,
            },
          },
        },
      });

      if (!conversation) {
        socket.emit("error", { message: "Not authorized for this conversation" });
        return;
      }

      // Create message in database
      const message = await prisma.message.create({
        data: {
          text,
          senderId: socket.user.sub,
          conversationId,
        },
        include: {
          sender: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
        },
      });

      // Update conversation updatedAt
      await prisma.conversation.update({
        where: { id: conversationId },
        data: { updatedAt: new Date() },
      });

      // Broadcast to all users in the conversation room
      io.to(`conv:${conversationId}`).emit("new_message", {
        id: message.id,
        text: message.text,
        createdAt: message.createdAt,
        conversationId: message.conversationId,
        user: {
          _id: message.sender.id,
          name: message.sender.name,
          avatar: message.sender.avatar,
        },
      });

      console.log(`[Socket] Message sent in conversation ${conversationId}`);
    } catch (err) {
      console.error("[Socket] Send message error:", err);
      socket.emit("error", { message: "Failed to send message" });
    }
  });

  // Typing indicator
  socket.on("typing", ({ conversationId, isTyping }) => {
    socket.to(`conv:${conversationId}`).emit("user_typing", {
      userId: socket.user.sub,
      isTyping,
    });
  });

  // Mark messages as read
  socket.on("mark_read", async ({ conversationId }) => {
    try {
      await prisma.message.updateMany({
        where: {
          conversationId,
          senderId: { not: socket.user.sub },
          read: false,
        },
        data: {
          read: true,
        },
      });

      socket.to(`conv:${conversationId}`).emit("messages_read", {
        conversationId,
        userId: socket.user.sub,
      });
    } catch (err) {
      console.error("[Socket] Mark read error:", err);
    }
  });

  socket.on("disconnect", () => {
    console.log(`[Socket] User disconnected: ${socket.user.sub} (${socket.id})`);
  });
});

const { buildWorldState } = require("./services/knowledgeService");

// ... existing code ...

httpServer.listen(PORT, async () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Socket.IO ready for connections`);

  // Initialize Knowledge Base
  await buildWorldState();

  // Refresh every 30 minutes
  setInterval(() => {
    buildWorldState();
  }, 30 * 60 * 1000);
});
