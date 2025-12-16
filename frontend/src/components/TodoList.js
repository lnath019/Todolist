import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getTodos, createTodo, updateTodo, deleteTodo } from "../api";
import toast from "react-hot-toast";

const TodoItem = ({ todo }) => {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);

  const updateMutation = useMutation({
    mutationFn: (data) => updateTodo(todo.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["todos"]);
      toast.success("Todo updated!");
    },
    onError: () => toast.error("Failed to update todo"),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteTodo(todo.id),
    onSuccess: () => {
      queryClient.invalidateQueries(["todos"]);
      toast.success("Todo deleted!");
    },
    onError: () => toast.error("Failed to delete"),
  });

  const handleToggle = () => {
    updateMutation.mutate({ title: todo.title, completed: !todo.completed });
  };

  const handleSave = () => {
    if (!editTitle.trim()) {
      toast.error("Title cannot be empty");
      return;
    }
    updateMutation.mutate({ title: editTitle.trim(), completed: todo.completed });
    setIsEditing(false);
  };

  return (
    <li className="flex items-center justify-between p-4 bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow transition">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={handleToggle}
          className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
          disabled={updateMutation.isPending}
        />
        {isEditing ? (
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
            className="px-3 py-1 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            autoFocus
          />
        ) : (
          <span
            className={`text-lg ${todo.completed ? "line-through text-gray-500" : "text-gray-800"}`}
          >
            {todo.title}
          </span>
        )}
      </div>

      <div className="flex gap-2">
        {isEditing ? (
          <>
            <button
              onClick={handleSave}
              className="px-3 py-1 text-sm text-white bg-green-600 rounded hover:bg-green-700"
            >
              Save
            </button>
            <button
              onClick={() => {
                setIsEditing(false);
                setEditTitle(todo.title);
              }}
              className="px-3 py-1 text-sm text-gray-600 bg-gray-200 rounded hover:bg-gray-300"
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setIsEditing(true)}
              className="px-3 py-1 text-sm text-blue-600 bg-blue-100 rounded hover:bg-blue-200"
            >
              Edit
            </button>
            <button
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              className="px-3 py-1 text-sm text-red-600 bg-red-100 rounded hover:bg-red-200 disabled:opacity-50"
            >
              Delete
            </button>
          </>
        )}
      </div>
    </li>
  );
};

const TodoList = () => {
  const queryClient = useQueryClient();
  const [newTitle, setNewTitle] = useState("");

  const { data: todos = [], isLoading, error } = useQuery({
    queryKey: ["todos"],
    queryFn: getTodos,
    select: (res) => res.data,
  });

  const createMutation = useMutation({
    mutationFn: createTodo,
    onSuccess: () => {
      queryClient.invalidateQueries(["todos"]);
      setNewTitle("");
      toast.success("Todo added!");
    },
    onError: () => toast.error("Failed to add todo"),
  });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      toast.error("Please enter a title");
      return;
    }
    createMutation.mutate({ title: newTitle.trim(), completed: false });
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-center text-gray-800 mb-8">My Todo App</h1>

      {/* Add Todo Form */}
      <form onSubmit={handleAdd} className="mb-8 flex gap-3">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="What needs to be done?"
          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={createMutation.isPending}
        />
        <button
          type="submit"
          disabled={createMutation.isPending}
          className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-70 transition"
        >
          {createMutation.isPending ? "Adding..." : "Add Todo"}
        </button>
      </form>

      {/* Loading & Error States */}
      {isLoading && (
        <p className="text-center text-gray-600">Loading todos...</p>
      )}

      {error && (
        <p className="text-center text-red-600">
          Failed to load todos. Is the backend running?
        </p>
      )}

      {/* Todo List */}
      {!isLoading && !error && (
        <ul className="space-y-3">
          {todos.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No todos yet. Add one above!</p>
          ) : (
            todos.map((todo) => <TodoItem key={todo.id} todo={todo} />)
          )}
        </ul>
      )}
    </div>
  );
};

export default TodoList;