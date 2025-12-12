import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchTasks, deleteTask } from "./taskSlice";

const TaskList = () => {
  const dispatch = useDispatch();
  const { list, loading } = useSelector((state) => state.tasks);

  useEffect(() => {
    dispatch(fetchTasks());
  }, [dispatch]);

  if (loading) return <p>Loading tasks...</p>;

  return (
    <div>
      <h2>All Tasks</h2>
      {list.length === 0 ? (
        <p>No tasks available</p>
      ) : (
        <ul>
          {list.map((task) => (
            <li key={task._id}>
              <strong>{task.title}</strong> - {task.description}
              <button onClick={() => dispatch(deleteTask(task._id))}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default TaskList;
