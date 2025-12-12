import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { addTask } from "./taskSlice";

const TaskForm = () => {
  const dispatch = useDispatch();
  const [task, setTask] = useState({
    title: "",
    description: "",
  });

  const handleChange = (e) => {
    setTask({ ...task, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(addTask(task));
    setTask({ title: "", description: "" });
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Add Task</h2>
      <input
        type="text"
        name="title"
        placeholder="Task title"
        value={task.title}
        onChange={handleChange}
        required
      />
      <br />

      <input
        type="text"
        name="description"
        placeholder="Task description"
        value={task.description}
        onChange={handleChange}
        required
      />
      <br />

      <button type="submit">Add Task</button>
    </form>
  );
};

export default TaskForm;
