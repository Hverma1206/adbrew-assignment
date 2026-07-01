const API_BASE_URL = "http://localhost:8000";

export async function fetchTodos() {
  const response = await fetch(`${API_BASE_URL}/todos/`);

  if (!response.ok) {
    throw new Error(`Failed to fetch todos (status ${response.status})`);
  }

  return response.json();
}

export async function createTodo(title) {
  const response = await fetch(`${API_BASE_URL}/todos/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Failed to create todo (status ${response.status})`);
  }

  return response.json();
}
