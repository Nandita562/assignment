import React, { useEffect, useState } from "react";
import { getTasks, createTask, updateTask, deleteTask } from "../api";
import "./Dashboard.css";

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({ title: "", description: "", completed: false });

  const token = localStorage.getItem("token");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setMessage("");
      try {
        const data = await getTasks(token);
        setTasks(data);
      } catch (err) {
        setMessage("⚠️ Failed to load tasks. Check token or server.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      const res = await createTask(token, form);
      if (res.error) {
        setMessage(`❌ ${res.error}`);
        return;
      }
      setTasks((prev) => [res, ...prev]);
      setForm({ title: "", description: "", completed: false });
      setMessage("✅ Task created");
    } catch {
      setMessage("⚠️ Server error creating task.");
    }
  };

  const toggleComplete = async (task) => {
    try {
      const res = await updateTask(token, task._id, { completed: !task.completed });
      if (res.error) {
        setMessage(`❌ ${res.error}`);
        return;
      }
      setTasks((prev) => prev.map((t) => (t._id === task._id ? res : t)));
    } catch {
      setMessage("⚠️ Server error updating task.");
    }
  };

  const removeTask = async (task) => {
    try {
      const res = await deleteTask(token, task._id);
      if (res.error) {
        setMessage(`❌ ${res.error}`);
        return;
      }
      setTasks((prev) => prev.filter((t) => t._id !== task._id));
      setMessage("🗑️ Task deleted");
    } catch {
      setMessage("⚠️ Server error deleting task.");
    }
  };

  return (
    <div className="dashboard-container">
      <h2 className="dashboard-title">Dashboard</h2>

      <form className="task-form" onSubmit={handleCreate}>
        <input
          className="task-input"
          type="text"
          placeholder="Task title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />
        <textarea
          className="task-textarea"
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <label className="task-checkbox">
          <input
            type="checkbox"
            checked={form.completed}
            onChange={(e) => setForm({ ...form, completed: e.target.checked })}
          />
          Mark as completed
        </label>
        <button className="task-button" type="submit">Add Task</button>
      </form>

      {message && <p className="dashboard-message">{message}</p>}

      {loading ? (
        <p>Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <p>No tasks yet.</p>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => (
            <li key={task._id} className="task-item">
              <div className="task-header">
                <h3>{task.title}</h3>
                <span className={task.completed ? "status completed" : "status pending"}>
                  {task.completed ? "✅ Completed" : "⏳ Pending"}
                </span>
              </div>
              {task.description && <p className="task-desc">{task.description}</p>}
              <div className="task-actions">
                <button onClick={() => toggleComplete(task)}>
                  {task.completed ? "Mark Pending" : "Mark Completed"}
                </button>
                <button className="delete" onClick={() => removeTask(task)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Dashboard;
