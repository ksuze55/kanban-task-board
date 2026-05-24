import { Router } from "express";
import prisma from "../lib/prisma";

const router = Router();

router.get("/", async (req, res) => {
  const tasks = await prisma.task.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  res.json(tasks);
});

router.post("/", async (req, res) => {
  const { title, description, status, priority, dueDate } = req.body;

  if (!title) {
    return res.status(400).json({
      error: "Title is required.",
    });
  }

  const task = await prisma.task.create({
    data: {
      title,
      description: description || "",
      status: status || "Backlog",
      priority: priority || "Medium",
      dueDate: dueDate || null,
    },
  });

  res.status(201).json(task);
});

router.put("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { title, description, status, priority, dueDate } = req.body;

  const task = await prisma.task.update({
    where: { id },
    data: {
      title,
      description,
      status,
      priority,
      dueDate,
    },
  });

  res.json(task);
});

router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);

  await prisma.task.delete({
    where: { id },
  });

  res.json({
    success: true,
    deletedId: id,
  });
});

export default router;