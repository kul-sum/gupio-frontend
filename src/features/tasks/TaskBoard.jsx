import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchTasks,
  addTask,
  updateTask,
  deleteTask,
} from "./taskSlice";
import axios from "axios";

export default function TaskBoard() {
  const dispatch = useDispatch();
  const tasks = useSelector((state) => state.tasks.list);

  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState({
    title: "",
    description: "",
    assigneeId: "",
    dueDate: "",
  });

  // Load tasks + users on start
  useEffect(() => {
    dispatch(fetchTasks());
    axios
      .get("http://localhost:5000/api/users")
      .then((res) => setUsers(res.data))
      .catch(() => setUsers([]));
  }, [dispatch]);

  const myId = users[0]?._id || null;

  // Add task
  const handleAddTask = (e) => {
    e.preventDefault();

    if (!form.title.trim()) {
      alert("Title required");
      return;
    }

    dispatch(addTask(form))
      .unwrap()
      .then(() => {
        alert("Task added!");
        setForm({ title: "", description: "", assigneeId: "", dueDate: "" });
      })
      .catch(() => alert("Failed to add task"));
  };

  // Update status only
  const changeStatus = (taskId, status) => {
    dispatch(updateTask({ id: taskId, updates: { status } }))
      .unwrap()
      .then(() => alert("Status updated"))
      .catch(() => alert("Failed to update"));
  };

  // Delete task
  const handleDelete = (id) => {
    if (!window.confirm("Delete this task?")) return;

    dispatch(deleteTask(id))
      .unwrap()
      .then(() => alert("Task deleted"))
      .catch(() => alert("Failed to delete"));
  };

  // Apply filters
  let visible = tasks;
  if (filter === "mine" && myId)
    visible = tasks.filter((t) => t.assigneeId?._id === myId);
  if (filter === "done")
    visible = tasks.filter((t) => t.status === "done");

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Add task form */}
      <section className="bg-white p-4 rounded shadow">
        <h2 className="font-semibold mb-3">Add Task</h2>

        <form onSubmit={handleAddTask} className="space-y-3">
          <input
            className="w-full p-2 border rounded"
            placeholder="Task Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />

          <textarea
            className="w-full p-2 border rounded"
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <select
            className="w-full p-2 border rounded"
            value={form.assigneeId}
            onChange={(e) =>
              setForm({ ...form, assigneeId: e.target.value })
            }
          >
            <option value="">Unassigned</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            className="w-full p-2 border rounded"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
          />

          <button className="bg-blue-600 text-white p-2 rounded w-full">
            Add Task
          </button>
        </form>

        {/* Filters */}
        <div className="mt-4 flex gap-2">
          <button
            onClick={() => setFilter("all")}
            className={`px-3 py-1 rounded ${
              filter === "all" ? "bg-blue-600 text-white" : "bg-gray-100"
            }`}
          >
            All
          </button>

          <button
            onClick={() => setFilter("mine")}
            className={`px-3 py-1 rounded ${
              filter === "mine" ? "bg-blue-600 text-white" : "bg-gray-100"
            }`}
          >
            Assigned to me
          </button>

          <button
            onClick={() => setFilter("done")}
            className={`px-3 py-1 rounded ${
              filter === "done" ? "bg-blue-600 text-white" : "bg-gray-100"
            }`}
          >
            Completed
          </button>
        </div>
      </section>

      {/* Task list */}
      <section>
        <h2 className="font-semibold mb-3">Tasks</h2>

        <div className="space-y-3">
          {visible.map((t) => (
            <article
              key={t._id}
              className="bg-white p-3 rounded shadow flex justify-between"
            >
              <div>
                <h3 className="font-medium">{t.title}</h3>
                <p className="text-gray-600 text-sm">{t.description}</p>
                <p className="text-xs text-gray-500">
                  Assigned: {t.assigneeId?.name || "—"}
                </p>
                <p className="text-xs text-gray-500">
                  Due:{" "}
                  {t.dueDate
                    ? new Date(t.dueDate).toLocaleDateString()
                    : "—"}
                </p>
              </div>

              <div className="flex flex-col items-end">
                {["todo", "in-progress", "done"].map((s) => (
                  <button
                    key={s}
                    onClick={() => changeStatus(t._id, s)}
                    className={`px-2 py-1 rounded text-xs ${
                      t.status === s
                        ? "bg-blue-600 text-white"
                        : "bg-gray-200"
                    }`}
                  >
                    {s}
                  </button>
                ))}

                <button
                  onClick={() => handleDelete(t._id)}
                  className="text-red-600 text-sm mt-2"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
