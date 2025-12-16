import React, { useState } from "react";

const TodoForm = ({ onSubmit, initialData }) => {
  const [title, setTitle] = useState(initialData?.title || "");
  const [completed, setCompleted] = useState(initialData?.completed || false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (title.trim() === "") return;
    onSubmit({ title, completed });
    setTitle("");
    setCompleted(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Enter todo..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />
      <label>
        <input
          type="checkbox"
          checked={completed}
          onChange={(e) => setCompleted(e.target.checked)}
        />
        Completed
      </label>
      <button type="submit">Save</button>
    </form>
  );
};

export default TodoForm;
