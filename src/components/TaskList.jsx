import React from "react";
import { Link } from "react-router-dom";   // ✅ ADD THIS

export default function TaskList({ tasks }) {
  return (
    <div className="space-y-4">
      {tasks.map(task => (
        <div key={task._id} className="p-4 bg-white shadow rounded">
          <h3 className="font-semibold">{task.title}</h3>
          <p className="text-gray-600">{task.description}</p>

          {/* 👇 ADD THIS LINK */}
          <Link
            to={`/task/${task._id}`}
            className="text-blue-600 underline text-sm"
          >
            View Details
          </Link>
        </div>
      ))}
    </div>
  );
}
