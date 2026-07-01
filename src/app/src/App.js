import React, { useState, useEffect, useCallback } from "react";
import { fetchTodos, createTodo } from "./api";
import "./App.css";

export function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadTodos = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      const data = await fetchTodos();
      setTodos(data);
    } catch (err) {
      setError("Could not load TODOs. Is the API server running?");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmed = title.trim();
    if (!trimmed) return;

    try {
      setSubmitting(true);
      setError(null);
      await createTodo(trimmed);
      setTitle("");
      await loadTodos();
    } catch (err) {
      setError(err.message || "Failed to create TODO");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>📝 TODO App</h1>
      </header>

      <main className="App-main">
        <section className="todo-form-section">
          <h2>Create a TODO</h2>
          <form onSubmit={handleSubmit} className="todo-form">
            <label htmlFor="todo-input">TODO:</label>
            <input
              id="todo-input"
              type="text"
              placeholder="What needs to be done?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={submitting}
            />
            <button type="submit" disabled={submitting || !title.trim()}>
              {submitting ? "Adding..." : "Add TODO"}
            </button>
          </form>
        </section>

        {error && <p className="error-message">{error}</p>}

        <section className="todo-list-section">
          <h2>List of TODOs</h2>

          {loading ? (
            <p className="info-message">Loading...</p>
          ) : todos.length === 0 ? (
            <p className="info-message">No TODOs yet. Add one above!</p>
          ) : (
            <ul className="todo-list">
              {todos.map((todo) => (
                <li key={todo.id} className="todo-item">
                  {todo.title}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
