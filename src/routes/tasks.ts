import express from "express";

const router = express.Router();

type Task = {
  id: number;
  title: string;
  status: "todo" | "in-progress" | "done";
};

let tasks: Task[] = [
  { id: 1, title: "Set up Kanban API", status: "todo" },
  { id: 2, title: "Test task routes", status: "in-progress" },
];

router.get("/", (_req, res) => {
  res.json(tasks);
});

router.post("/", (req, res) => {
  const { title, status } = req.body;

  const newTask: Task = {
    id: Date.now(),
    title,
    status: status || "todo",
  };

  tasks.push(newTask);
  res.status(201).json(newTask);
});

router.patch("/:id", (req, res) => {
  const taskId = Number(req.params.id);
  const { title, status } = req.body;

  const task = tasks.find((item) => item.id === taskId);

  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }

  if (title) task.title = title;
  if (status) task.status = status;

  res.json(task);
});

router.delete("/:id", (req, res) => {
  const taskId = Number(req.params.id);

  tasks = tasks.filter((item) => item.id !== taskId);

  res.json({ message: "Task deleted" });
});

export default router;