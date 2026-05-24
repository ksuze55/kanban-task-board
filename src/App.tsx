import { useEffect, useState } from "react";
import {
  DndContext,
  type DragEndEvent,
  useDraggable,
  useDroppable,
} from "@dnd-kit/core";

type Status = "Backlog" | "In Progress" | "Done";
type Priority = "Low" | "Medium" | "High";

type Task = {
  id: number;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  dueDate: string;
};

const columns: Status[] = ["Backlog", "In Progress", "Done"];

function isOverdue(task: Task) {
  if (!task.dueDate || task.status === "Done") return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const due = new Date(task.dueDate);
  due.setHours(0, 0, 0, 0);

  return due < today;
}

function TaskCard({
  task,
  darkMode,
  moveTask,
  deleteTask,
  updateTaskTitle,
  updateTaskDescription,
}: {
  task: Task;
  darkMode: boolean;
  moveTask: (id: number, status: Status) => void;
  deleteTask: (id: number) => void;
  updateTaskTitle: (id: number, value: string) => void;
  updateTaskDescription: (id: number, value: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: task.id.toString(),
  });

  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px)` }
    : undefined;

  const overdue = isOverdue(task);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-xl border p-4 shadow-sm ${
        darkMode ? "bg-slate-800 text-white" : "bg-white"
      } ${overdue ? "border-red-400" : darkMode ? "border-slate-700" : ""}`}
    >
      <div
        {...listeners}
        {...attributes}
        className={`mb-3 cursor-grab rounded-lg px-3 py-2 text-xs font-semibold active:cursor-grabbing ${
          darkMode
            ? "bg-slate-700 text-slate-200"
            : "bg-slate-100 text-slate-600"
        }`}
      >
        Drag task
      </div>

      <input
        className={`w-full rounded-lg border p-2 font-bold ${
          darkMode
            ? "border-slate-700 bg-slate-900 text-white"
            : "bg-white text-slate-900"
        }`}
        value={task.title}
        onChange={(e) => updateTaskTitle(task.id, e.target.value)}
      />

      <textarea
        className={`mt-2 w-full rounded-lg border p-2 text-sm ${
          darkMode
            ? "border-slate-700 bg-slate-900 text-slate-200"
            : "bg-white text-slate-600"
        }`}
        value={task.description}
        onChange={(e) => updateTaskDescription(task.id, e.target.value)}
      />

      <div className="mt-3 flex flex-wrap gap-2 text-sm">
        <span
          className={`rounded-lg px-3 py-1 ${
            darkMode ? "bg-slate-700" : "bg-slate-100"
          }`}
        >
          Priority: {task.priority}
        </span>

        <span
          className={`rounded-lg px-3 py-1 ${
            darkMode ? "bg-slate-700" : "bg-slate-100"
          }`}
        >
          Due: {task.dueDate || "No date"}
        </span>

        {overdue && (
          <span className="rounded-lg bg-red-100 px-3 py-1 font-semibold text-red-700">
            Overdue
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {columns.map((target) => (
          <button
            key={target}
            onClick={() => moveTask(task.id, target)}
            className={`rounded-lg px-3 py-2 text-xs font-semibold ${
              darkMode
                ? "bg-slate-700 text-white hover:bg-slate-600"
                : "bg-slate-200 hover:bg-slate-300"
            }`}
          >
            {target}
          </button>
        ))}

        <button
          onClick={() => deleteTask(task.id)}
          className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

function Column({
  column,
  count,
  darkMode,
  children,
}: {
  column: Status;
  count: number;
  darkMode: boolean;
  children: React.ReactNode;
}) {
  const { setNodeRef } = useDroppable({ id: column });

  return (
    <div
      ref={setNodeRef}
      className={`rounded-2xl p-5 shadow-sm ${
        darkMode ? "bg-slate-900 text-white" : "bg-white"
      }`}
    >
      <h2 className="mb-4 text-xl font-bold">
        {column} ({count})
      </h2>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [dueDate, setDueDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [priorityFilter, setPriorityFilter] =
    useState<"All" | Priority>("All");
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("kanbanDarkMode") === "true";
  });

  useEffect(() => {
    const saved = localStorage.getItem("kanbanTasks");
    if (saved) setTasks(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("kanbanTasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("kanbanDarkMode", JSON.stringify(darkMode));
  }, [darkMode]);

  function addTask() {
    if (!title.trim()) return;

    const newTask: Task = {
      id: Date.now(),
      title,
      description,
      status: "Backlog",
      priority,
      dueDate,
    };

    setTasks([newTask, ...tasks]);
    setTitle("");
    setDescription("");
    setPriority("Medium");
    setDueDate("");
  }

  function moveTask(id: number, status: Status) {
    setTasks(
      tasks.map((task) => (task.id === id ? { ...task, status } : task))
    );
  }

  function deleteTask(id: number) {
    setTasks(tasks.filter((task) => task.id !== id));
  }

  function clearDoneTasks() {
    setTasks(tasks.filter((task) => task.status !== "Done"));
  }

  function updateTaskTitle(id: number, value: string) {
    setTasks(
      tasks.map((task) => (task.id === id ? { ...task, title: value } : task))
    );
  }

  function updateTaskDescription(id: number, value: string) {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, description: value } : task
      )
    );
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;
    moveTask(Number(active.id), over.id as Status);
  }

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesPriority =
      priorityFilter === "All" || task.priority === priorityFilter;

    return matchesSearch && matchesPriority;
  });

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <main
        className={`min-h-screen p-8 transition-colors ${
          darkMode
            ? "bg-slate-950 text-white"
            : "bg-slate-100 text-slate-900"
        }`}
      >
        <section className="mx-auto max-w-7xl">
          <header
            className={`mb-8 rounded-2xl p-6 shadow-sm ${
              darkMode ? "bg-slate-900" : "bg-white"
            }`}
          >
            <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-blue-600">
              Project 002
            </p>

            <h1 className="text-4xl font-bold">
              Drag & Drop Kanban Board
            </h1>

            <p
              className={`mt-2 ${
                darkMode ? "text-slate-300" : "text-slate-600"
              }`}
            >
              Interactive workflow system with create, edit, move, delete,
              priority, due dates, overdue detection, search, filters, dark
              mode, local storage, and drag/drop.
            </p>

            <div className="mt-4">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white hover:bg-slate-700"
              >
                {darkMode ? "Light Mode" : "Dark Mode"}
              </button>
            </div>
          </header>

          <section
            className={`mb-8 rounded-2xl p-6 shadow-sm ${
              darkMode ? "bg-slate-900" : "bg-white"
            }`}
          >
            <h2 className="mb-4 text-2xl font-bold">Add Task</h2>

            <div className="grid gap-3">
              <input
                className={`rounded-xl border p-3 ${
                  darkMode
                    ? "border-slate-700 bg-slate-950 text-white"
                    : "bg-white text-slate-900"
                }`}
                placeholder="Task title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <textarea
                className={`rounded-xl border p-3 ${
                  darkMode
                    ? "border-slate-700 bg-slate-950 text-white"
                    : "bg-white text-slate-900"
                }`}
                placeholder="Task description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <select
                className={`rounded-xl border p-3 ${
                  darkMode
                    ? "border-slate-700 bg-slate-950 text-white"
                    : "bg-white text-slate-900"
                }`}
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
              >
                <option value="Low">Low Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="High">High Priority</option>
              </select>

              <input
                className={`rounded-xl border p-3 ${
                  darkMode
                    ? "border-slate-700 bg-slate-950 text-white"
                    : "bg-white text-slate-900"
                }`}
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />

              <button
                onClick={addTask}
                className="w-fit rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
              >
                Add Task
              </button>
            </div>
          </section>

          <section
            className={`mb-8 rounded-2xl p-6 shadow-sm ${
              darkMode ? "bg-slate-900" : "bg-white"
            }`}
          >
            <h2 className="mb-4 text-2xl font-bold">Search & Filter</h2>

            <div className="grid gap-3 md:grid-cols-3">
              <input
                className={`rounded-xl border p-3 ${
                  darkMode
                    ? "border-slate-700 bg-slate-950 text-white"
                    : "bg-white text-slate-900"
                }`}
                placeholder="Search tasks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

              <select
                className={`rounded-xl border p-3 ${
                  darkMode
                    ? "border-slate-700 bg-slate-950 text-white"
                    : "bg-white text-slate-900"
                }`}
                value={priorityFilter}
                onChange={(e) =>
                  setPriorityFilter(e.target.value as "All" | Priority)
                }
              >
                <option value="All">All Priorities</option>
                <option value="Low">Low Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="High">High Priority</option>
              </select>

              <button
                onClick={clearDoneTasks}
                className="rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white hover:bg-slate-700"
              >
                Clear Done
              </button>
            </div>
          </section>

          <section className="grid gap-6 md:grid-cols-3">
            {columns.map((column) => {
              const columnTasks = filteredTasks.filter(
                (task) => task.status === column
              );

              return (
                <Column
                  key={column}
                  column={column}
                  count={columnTasks.length}
                  darkMode={darkMode}
                >
                  {columnTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      darkMode={darkMode}
                      moveTask={moveTask}
                      deleteTask={deleteTask}
                      updateTaskTitle={updateTaskTitle}
                      updateTaskDescription={updateTaskDescription}
                    />
                  ))}
                </Column>
              );
            })}
          </section>
        </section>
      </main>
    </DndContext>
  );
}