const API_URL = "http://localhost:5000/api";

async function request(endpoint, options = {}) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        },
        ...options
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
}

export const getProjects = () => request("/projects");

export const createProject = (project) =>
    request("/projects", {
        method: "POST",
        body: JSON.stringify(project)
    });

export const updateProject = (id, project) =>
    request(`/projects/${id}`, {
        method: "PUT",
        body: JSON.stringify(project)
    });

export const deleteProject = (id) =>
    request(`/projects/${id}`, {
        method: "DELETE"
    });

export const getTasks = () => request("/tasks");

export const createTask = (task) =>
    request("/tasks", {
        method: "POST",
        body: JSON.stringify(task)
    });

export const updateTask = (id, task) =>
    request(`/tasks/${id}`, {
        method: "PUT",
        body: JSON.stringify(task)
    });

export const deleteTask = (id) =>
    request(`/tasks/${id}`, {
        method: "DELETE"
    });