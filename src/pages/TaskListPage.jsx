import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchTasks } from "../features/tasks/taskSlice";
import { Link } from "react-router-dom";
import axios from "axios";

function TaskListPage() {
  const dispatch = useDispatch();
  const { list: items, loading } = useSelector((state) => state.tasks);

  const [filter, setFilter] = useState("all");
  const [currentUserId, setCurrentUserId] = useState(null);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    dispatch(fetchTasks());
    
    // Fetch users and set current user (for demo, using first user)
    axios
      .get("http://localhost:5000/api/users")
      .then((res) => {
        const userList = Array.isArray(res.data) ? res.data : [];
        setUsers(userList);
        // For demo purposes, set first user as current user
        // In a real app, this would come from authentication
        if (userList.length > 0) {
          setCurrentUserId(userList[0]._id);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch users:", err);
        setUsers([]);
      });
  }, [dispatch]);

  const filteredTasks = items.filter((task) => {
    if (filter === "completed") return task.status === "done";
    if (filter === "mine") {
      if (!currentUserId) return false;
      // Support both string IDs and populated objects
      return (
        task.assigneeId === currentUserId ||
        task.assigneeId?._id === currentUserId
      );
    }
    return true;
  });

  const getAssigneeName = (assigneeId) => {
    if (!assigneeId) return "Unassigned";
    const user = (users || []).find((u) => u._id === assigneeId);
    return user ? user.name : "Unknown";
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "done":
        return "bg-green-100 text-green-800";
      case "in-progress":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-sky-50 px-4 py-6">
      <h2 className="text-2xl font-bold mb-4">Task List</h2>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <button
          onClick={() => setFilter("all")}
          className={`px-4 py-2 rounded-full border shadow-sm transition ${
            filter === "all"
              ? "bg-sky-600 text-white border-sky-600 shadow"
              : "bg-white text-sky-700 border-sky-200 hover:-translate-y-0.5"
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilter("mine")}
          className={`px-4 py-2 rounded-full border shadow-sm transition ${
            filter === "mine"
              ? "bg-indigo-600 text-white border-indigo-600 shadow"
              : "bg-white text-indigo-700 border-indigo-200 hover:-translate-y-0.5"
          }`}
        >
          Assigned to me
        </button>
        <button
          onClick={() => setFilter("completed")}
          className={`px-4 py-2 rounded-full border shadow-sm transition ${
            filter === "completed"
              ? "bg-emerald-600 text-white border-emerald-600 shadow"
              : "bg-white text-emerald-700 border-emerald-200 hover:-translate-y-0.5"
          }`}
        >
          Completed
        </button>

        {/* Current user selector */}
        <div className="ml-auto flex items-center gap-2">
          <span className="text-sm text-gray-600">Me:</span>
          <select
            className="text-sm border border-slate-200 rounded-full px-3 py-2 bg-white shadow-sm focus:ring-2 focus:ring-sky-200"
            value={currentUserId || ""}
            onChange={(e) => setCurrentUserId(e.target.value || null)}
          >
            <option value="">Not set</option>
            {(users || []).map((u) => (
              <option key={u._id} value={u._id}>
                {u.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && (
        <div className="flex justify-center items-center h-32">
          <p className="text-lg">Loading tasks...</p>
        </div>
      )}

      {!loading && filteredTasks.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>No tasks found.</p>
        </div>
      )}

      {/* Task List */}
      <div className="grid gap-3">
        {filteredTasks.map((task) => (
          <Link key={task._id} to={`/task/${task._id}`}>
            <div className="p-4 rounded bg-white border border-gray-200 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-lg">{task.title}</h3>
                <span
                  className={`px-2 py-1 rounded text-xs font-medium capitalize ${getStatusColor(
                    task.status
                  )}`}
                >
                  {task.status}
                </span>
              </div>
              {task.description && (
                <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                  {task.description}
                </p>
              )}
              <div className="flex gap-4 text-sm text-gray-500">
                <span>Assigned to: {getAssigneeName(task.assigneeId)}</span>
                {task.dueDate && (
                  <span>
                    Due: {new Date(task.dueDate).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default TaskListPage;
