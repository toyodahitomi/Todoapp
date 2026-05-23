"use client";

import { useState, useEffect, useRef } from "react";

type Todo = {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
};

type Filter = "all" | "active" | "completed";

function generateId() {
  return Math.random().toString(36).slice(2, 11);
}

export default function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [mounted, setMounted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("todos");
    if (saved) {
      try {
        setTodos(JSON.parse(saved));
      } catch {
        // ignore malformed data
      }
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem("todos", JSON.stringify(todos));
    }
  }, [todos, mounted]);

  const addTodo = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setTodos((prev) => [
      { id: generateId(), text: trimmed, completed: false, createdAt: Date.now() },
      ...prev,
    ]);
    setInput("");
    inputRef.current?.focus();
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const clearCompleted = () => {
    setTodos((prev) => prev.filter((t) => !t.completed));
  };

  const filteredTodos = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const activeCount = todos.filter((t) => !t.completed).length;
  const completedCount = todos.filter((t) => t.completed).length;

  const filterLabels: { key: Filter; label: string }[] = [
    { key: "all", label: "すべて" },
    { key: "active", label: "未完了" },
    { key: "completed", label: "完了済み" },
  ];

  return (
    <main className="min-h-screen flex flex-col items-center py-16 px-4">
      {/* Header */}
      <div className="w-full max-w-md mb-10 text-center">
        <div className="inline-flex items-center gap-2 mb-2">
          <span className="text-3xl" aria-hidden="true">✓</span>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">
            ToDoリスト
          </h1>
        </div>
        <p className="text-sm text-slate-400 mt-1">
          今日もひとつずつ、着実に。
        </p>
      </div>

      <div className="w-full max-w-md space-y-4">
        {/* Input */}
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && addTodo()}
            placeholder="新しいタスクを入力..."
            className="flex-1 px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 placeholder-slate-300 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-transparent transition"
          />
          <button
            onClick={addTodo}
            disabled={!input.trim()}
            className="px-5 py-3 rounded-xl bg-indigo-500 text-white text-sm font-medium shadow-sm hover:bg-indigo-600 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            追加
          </button>
        </div>

        {/* Filter tabs */}
        {todos.length > 0 && (
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
            {filterLabels.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all ${
                  filter === key
                    ? "bg-white text-indigo-600 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {label}
                {key === "active" && activeCount > 0 && (
                  <span className="ml-1 text-indigo-400">({activeCount})</span>
                )}
                {key === "completed" && completedCount > 0 && (
                  <span className="ml-1 text-slate-400">({completedCount})</span>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Todo list */}
        <div className="space-y-2">
          {!mounted ? null : filteredTodos.length === 0 ? (
            <div className="text-center py-14 text-slate-300 text-sm select-none">
              {filter === "completed"
                ? "完了済みのタスクはありません"
                : filter === "active"
                ? "未完了のタスクはありません"
                : "タスクを追加してみましょう！"}
            </div>
          ) : (
            filteredTodos.map((todo) => (
              <div
                key={todo.id}
                className={`group flex items-center gap-3 px-4 py-3.5 rounded-xl bg-white border shadow-sm transition-all duration-200 ${
                  todo.completed
                    ? "border-slate-100 opacity-60"
                    : "border-slate-200 hover:border-indigo-200 hover:shadow-md"
                }`}
              >
                {/* Checkbox */}
                <button
                  onClick={() => toggleTodo(todo.id)}
                  aria-label={todo.completed ? "未完了に戻す" : "完了にする"}
                  className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                    todo.completed
                      ? "border-indigo-400 bg-indigo-400"
                      : "border-slate-300 hover:border-indigo-400"
                  }`}
                >
                  {todo.completed && (
                    <svg
                      className="w-3 h-3 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={3}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>

                {/* Text */}
                <span
                  className={`flex-1 text-sm leading-relaxed break-all transition-all duration-200 ${
                    todo.completed
                      ? "line-through text-slate-400"
                      : "text-slate-700"
                  }`}
                >
                  {todo.text}
                </span>

                {/* Delete */}
                <button
                  onClick={() => deleteTodo(todo.id)}
                  aria-label="削除"
                  className="flex-shrink-0 opacity-0 group-hover:opacity-100 w-7 h-7 flex items-center justify-center rounded-lg text-slate-300 hover:text-rose-400 hover:bg-rose-50 transition-all duration-150"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {mounted && todos.length > 0 && (
          <div className="flex items-center justify-between pt-1 px-1">
            <p className="text-xs text-slate-400">
              残り <span className="font-medium text-slate-500">{activeCount}</span> 件
            </p>
            {completedCount > 0 && (
              <button
                onClick={clearCompleted}
                className="text-xs text-slate-400 hover:text-rose-400 transition-colors"
              >
                完了済みを削除
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
