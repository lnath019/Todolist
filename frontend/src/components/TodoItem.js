import React from "react";

const TodoItem = ({ todo, onDelete, onToggle }) => {
  return (
    <li>
      <span
        style={{
          textDecoration: todo.completed ? "line-through" : "none",
          marginRight: "10px",
        }}
      >
        {todo.title}
      </span>
      <button onClick={() => onToggle(todo)}>
        {todo.completed ? "Mark Incomplete" : "Mark Complete"}
      </button>
      <button onClick={() => onDelete(todo.id)}>Delete</button>
    </li>
  );
};

export default TodoItem;
