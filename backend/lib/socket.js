import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: { origin: "http://localhost:5173" },
  pingInterval: 2000,
  pingTimeout: 5000,
  connectionStateRecovery: false,
  // path: "/online",
});

export { app, server, io };
