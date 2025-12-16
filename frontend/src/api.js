import axios from "axios";

const API_BASE = "http://127.0.0.1:8000";

export const getTodos = () => axios.get(`${API_BASE}/todos`);
export const getTodo = (id) => axios.get(`${API_BASE}/todos/${id}`);
export const createTodo = (data) => axios.post(`${API_BASE}/todos`, data);
export const updateTodo = (id, data) => axios.put(`${API_BASE}/todos/${id}`, data);
export const deleteTodo = (id) => axios.delete(`${API_BASE}/todos/${id}`);