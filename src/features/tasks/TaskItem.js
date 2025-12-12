import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchTasks, deleteTask, updateTask } from "./taskSlice";

const TaskList = () => {
  const dispatch = useDispatch();
  const { list, loading } = useSelector((state) => state.tasks);

  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({ title: "", description: "" });

  // FILTER OPTIONS
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    dispatch(fetchTasks());
  }, [dispatch]);

  const startEdit = (task) => {
    setEditId(task._id);
    setEditData({ title: task.title, description: task.description });
  };

  const saveEdit = () => {
    dispatch(updateTask({ id: editId, updates: editData }));
    setEditId(null);
  };

  // APPLY FILTERS
  const filteredTasks = list.filter((task) => {
    if (filter === "completed") return task.status === "done";
    if (filter === "me") return task.assigneeId === "me";
    return true; // all
  });

  if (loading) return <p>Loading tasks...</p>;

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Task List</h2>

      {/* FILTER BUTTONS */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setFilter("all")}
          className={`px-3 py-1 rounded ${filter === "all" ? "bg-blue-500 text-white" : "bg-gray-200"}`}
        >
          All
        </button>

        <button
          onClick={() => setFilter("me")}
          className={`px-3 py-1 rounded ${filter === "me" ? "bg-blue-500 text-white" : "bg-gray-200"}`}
        >
          Assigned to Me
        </button>

        <button
          onClick={() => setFilter("completed")}
          className={`px-3 py-1 rounded ${filter === "completed" ? "bg-blue-500 text-white" : "bg-gray-200"}`}
        >
          Completed
        </button>
      </div>

      {/* TASK LIST */}
      {filteredTasks.length === 0 ? (
        <p>No tasks found</p>
      ) : (
        <ul className="space-y-3">
          {filteredTasks.map((task) => (
            <li key={task._id} className="p-3 border rounded">
              {editId === task._id ? (
                <>
                  <input
                    type="text"
                    value={editData.title}
                    onChange={(e) =>
                      setEditData({ ...editData, title: e.target.value })
                    }
                    className="border p-1 mb-2 block w-full"
                  />
                  <input
                    type="text"
                    value={editData.description}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        description: e.target.value,
                      })
                    }
                    className="border p-1 mb-2 block w-full"
                  />
                  <button
                    onClick={saveEdit}
                    className="bg-green-500 text-white px-3 py-1 mr-2"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditId(null)}
                    className="bg-gray-300 px-3 py-1"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <div className="flex justify-between">
                    <div>
                      <h3 className="font-bold">{task.title}</h3>
                      <p>{task.description}</p>
                      <p className="text-sm text-gray-500">
                        Status: {task.status}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => startEdit(task)}
                        className="bg-yellow-400 px-2 py-1 rounded"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => dispatch(deleteTask(task._id))}
                        className="bg-red-500 text-white px-2 py-1 rounded"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default TaskList;
