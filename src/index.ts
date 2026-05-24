import express from "express";
import cors from "cors";
import taskRoutes from "./routes/tasks";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "kanban-task-board-api",
  });
});

app.use("/api/tasks", taskRoutes);

const PORT = 3002;

app.listen(PORT, () => {
  console.log(`Kanban API running on port ${PORT}`);
});