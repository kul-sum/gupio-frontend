import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { addTask } from "../features/tasks/taskSlice";
import axios from "axios";

function AddTask() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [creatingUser, setCreatingUser] = useState(false);

  const loadUsers = () => {
    axios
      .get("http://localhost:5000/api/users")
      .then((res) => {
        setUsers(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        console.error("Failed to fetch users:", err);
        setUsers([]); // fail safe
      });
  };

  useEffect(() => {
    loadUsers();
  }, []);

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
      // Refresh list and select new user
      await loadUsers();
      setAssigneeId(res.data?._id || "");
      setNewUserName("");
      setNewUserEmail("");
    } catch (err) {
      console.error("Failed to create user:", err);
      alert("Could not create user. Please try again.");
    } finally {
      setCreatingUser(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title.trim()) {
      alert("Please enter a task title");
      return;
    }

    setLoading(true);
    try {
      const taskData = {
        title: title.trim(),
        description: description.trim(),
        assigneeId: assigneeId || undefined,
        dueDate: dueDate || undefined,
      };

      await dispatch(addTask(taskData)).unwrap();
      
      // Clear form and navigate back to task list
      setTitle("");
      setDescription("");
      setAssigneeId("");
      setDueDate("");
      navigate("/");
    } catch (error) {
      console.error("Failed to add task:", error);
      alert("Failed to add task. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
      <div>
        <label className="block text-sm font-medium mb-1">Task Title *</label>
        <input
          type="text"
          className="w-full border p-2 rounded"
          placeholder="Enter task title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea
          className="w-full border p-2 rounded"
          placeholder="Enter task description..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows="4"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Assign To</label>
        <select
          className="w-full border p-2 rounded"
          value={assigneeId}
          onChange={(e) => setAssigneeId(e.target.value)}
        >
          <option value="">Unassigned</option>
          {(users || []).map((user) => (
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
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
      </div>

      <button 
        type="submit"
        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400"
        disabled={loading}
      >
        {loading ? "Adding..." : "Add Task"}
      </button>
    </form>
  );
}

export default AddTask;
