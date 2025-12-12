import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useNavigate, Link } from "react-router-dom";
import { fetchTask, updateTask, deleteTask } from "../features/tasks/taskSlice";
import axios from "axios";

function TaskDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [creatingUser, setCreatingUser] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    assigneeId: "",
    status: "todo",
    dueDate: "",
  });

  const loadUsers = () => {
    axios
      .get("http://localhost:5000/api/users")
      .then((res) => {
        setUsers(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        console.error("Failed to fetch users:", err);
        setUsers([]);
      });
  };

  useEffect(() => {
    // Fetch task details
    axios
      .get(`http://localhost:5000/api/tasks/${id}`)
      .then((res) => {
        setTask(res.data);
        setFormData({
          title: res.data.title || "",
          description: res.data.description || "",
          assigneeId: res.data.assigneeId || "",
          status: res.data.status || "todo",
          dueDate: res.data.dueDate ? new Date(res.data.dueDate).toISOString().split("T")[0] : "",
        });
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch task:", err);
        setLoading(false);
      });

    // Fetch users for assignee dropdown
    loadUsers();
  }, [id]);

  const handleCreateUser = async () => {
    if (!newUserName.trim()) {
      alert("Please enter a name");
      return;
    }
    setCreatingUser(true);
    try {
      const res = await axios.post("http://localhost:5000/api/users", {
        name: newUserName.trim(),
        email: newUserEmail.trim() || undefined,
      });
      await loadUsers();
      setFormData((prev) => ({ ...prev, assigneeId: res.data?._id || "" }));
      setNewUserName("");
      setNewUserEmail("");
    } catch (err) {
      console.error("Failed to create user:", err);
      alert("Could not create user. Please try again.");
    } finally {
      setCreatingUser(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    setUpdating(true);
    try {
      await dispatch(updateTask({ id, updates: { status: newStatus } })).unwrap();
      setTask({ ...task, status: newStatus });
      setFormData({ ...formData, status: newStatus });
    } catch (error) {
      console.error("Failed to update status:", error);
      alert("Failed to update status");
    } finally {
      setUpdating(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const updatedTask = await dispatch(
        updateTask({ id, updates: formData })
      ).unwrap();
      setTask(updatedTask);
      alert("Task updated successfully!");
    } catch (error) {
      console.error("Failed to update task:", error);
      alert("Failed to update task");
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    setUpdating(true);
    try {
      await dispatch(deleteTask(id)).unwrap();
      alert("Task deleted successfully!");
      navigate("/");
    } catch (error) {
      console.error("Failed to delete task:", error);
      alert("Failed to delete task");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-lg">Loading task details...</p>
      </div>
    );
  }

  if (!task) {
    return (
      <div>
        <p className="text-red-500 mb-4">Task not found</p>
        <Link to="/" className="text-blue-500 hover:underline">
          ← Back to Task List
        </Link>
      </div>
    );
  }

  const assignedUser = (users || []).find((u) => u._id === task.assigneeId);

  return (
    <div className="max-w-4xl">
      <div className="mb-4">
        <Link to="/" className="text-blue-500 hover:underline">
          ← Back to Task List
        </Link>
      </div>

      <h2 className="text-3xl font-bold mb-6">Task Details</h2>

      {/* Status Update Section */}
      <div className="bg-gray-50 p-4 rounded mb-6">
        <h3 className="text-lg font-semibold mb-3">Update Status</h3>
        <div className="flex gap-2">
          <button
            onClick={() => handleStatusChange("todo")}
            disabled={updating || task.status === "todo"}
            className={`px-4 py-2 rounded ${
              task.status === "todo"
                ? "bg-blue-500 text-white"
                : "bg-gray-200 hover:bg-gray-300"
            } disabled:opacity-50`}
          >
            Todo
          </button>
          <button
            onClick={() => handleStatusChange("in-progress")}
            disabled={updating || task.status === "in-progress"}
            className={`px-4 py-2 rounded ${
              task.status === "in-progress"
                ? "bg-yellow-500 text-white"
                : "bg-gray-200 hover:bg-gray-300"
            } disabled:opacity-50`}
          >
            In Progress
          </button>
          <button
            onClick={() => handleStatusChange("done")}
            disabled={updating || task.status === "done"}
            className={`px-4 py-2 rounded ${
              task.status === "done"
                ? "bg-green-500 text-white"
                : "bg-gray-200 hover:bg-gray-300"
            } disabled:opacity-50`}
          >
            Done
          </button>
        </div>
      </div>

      {/* Task Details Form */}
      <form onSubmit={handleUpdate} className="space-y-4 bg-white p-6 rounded shadow">
        <div>
          <label className="block text-sm font-medium mb-1">Title</label>
          <input
            type="text"
            className="w-full border p-2 rounded"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            className="w-full border p-2 rounded"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            rows="4"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Assign To</label>
          <select
            className="w-full border p-2 rounded"
            value={formData.assigneeId}
            onChange={(e) =>
              setFormData({ ...formData, assigneeId: e.target.value })
            }
          >
            <option value="">Unassigned</option>
            {users.map((user) => (
              <option key={user._id} value={user._id}>
                {user.name}
              </option>
            ))}
          </select>
          <div className="mt-3 space-y-2 rounded border border-slate-200 p-3 bg-slate-50">
            <p className="text-sm font-medium text-slate-700">Add a new person</p>
            <input
              type="text"
              className="w-full border p-2 rounded text-sm"
              placeholder="Name"
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
            />
            <input
              type="email"
              className="w-full border p-2 rounded text-sm"
              placeholder="Email (optional)"
              value={newUserEmail}
              onChange={(e) => setNewUserEmail(e.target.value)}
            />
            <button
              type="button"
              onClick={handleCreateUser}
              disabled={creatingUser}
              className="text-sm bg-sky-600 text-white px-3 py-2 rounded hover:bg-sky-700 disabled:opacity-60"
            >
              {creatingUser ? "Adding..." : "Add person"}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Due Date</label>
          <input
            type="date"
            className="w-full border p-2 rounded"
            value={formData.dueDate}
            onChange={(e) =>
              setFormData({ ...formData, dueDate: e.target.value })
            }
          />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={updating}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400"
          >
            {updating ? "Updating..." : "Update Task"}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={updating}
            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 disabled:bg-gray-400"
          >
            Delete Task
          </button>
        </div>
      </form>

      {/* Task Info Display */}
      <div className="mt-6 bg-gray-50 p-4 rounded">
        <h3 className="text-lg font-semibold mb-2">Task Information</h3>
        <div className="space-y-2 text-sm">
          <p>
            <span className="font-medium">Status:</span>{" "}
            <span className="capitalize">{task.status}</span>
          </p>
          <p>
            <span className="font-medium">Assigned To:</span>{" "}
            {assignedUser ? assignedUser.name : "Unassigned"}
          </p>
          <p>
            <span className="font-medium">Due Date:</span>{" "}
            {task.dueDate
              ? new Date(task.dueDate).toLocaleDateString()
              : "Not set"}
          </p>
          <p>
            <span className="font-medium">Created:</span>{" "}
            {new Date(task.createdAt).toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}

export default TaskDetailPage;
