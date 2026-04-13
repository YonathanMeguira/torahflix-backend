// reflect-metadata importé via container.ts — doit être résolu avant tout
import * as functions from "firebase-functions/v2/https";
import express from "express";
import projectsRouter from "./routes/projects";

const app = express();

app.use(express.json());
app.use("/projects", projectsRouter);

// Health check
app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

export const api = functions.onRequest(
  {
    region: "us-central1",
    memory: "256MiB",
  },
  app,
);
