import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import TaskListPage from "./pages/TaskListPage.jsx";
import AddTaskPage from "./pages/AddTaskPage.jsx";
import TaskDetailPage from "./pages/TaskDetailPage.jsx";

function App() {
  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <div className="p-4">
        {/* Navbar */}
        <nav className="mb-4 flex gap-4 bg-gray-100 p-3 rounded">
          <Link to="/" className="text-blue-600 font-semibold">Tasks</Link>
          <Link to="/add" className="text-blue-600 font-semibold">Add Task</Link>
        </nav>

        {/* Page Routes */}
        <Routes>
          <Route path="/" element={<TaskListPage />} />
          <Route path="/add" element={<AddTaskPage />} />
          <Route path="/task/:id" element={<TaskDetailPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
