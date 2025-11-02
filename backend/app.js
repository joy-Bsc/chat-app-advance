import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import {createServer} from "http";
const app = express();

app.get("/", (req, res) => {
  res.send("Hello, World!");
});

export default app;