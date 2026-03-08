"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { Todo } from "@/types/todo";

export default function TodoApp() {
  const supabase = createClient();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTask, setNewTask] = useState<string>("");

  useEffect(() => {
    fetchTodos();
  }, []);

  async function fetchTodos() {
    const { data, error } = await supabase
      .from("todos")
      .select("*")
      .order("id", { ascending: false });

    if (error) console.error("Errore:", error.message);
    else setTodos(data as Todo[]);
  }

  // Funzione per cambiare lo stato completato/non completato
  async function toggleTodo(id: number, is_completed: boolean) {
    const { error } = await supabase
      .from("todos")
      .update({ is_completed: !is_completed }) // Inverte lo stato attuale
      .eq("id", id);

    if (error) {
      console.error("Errore aggiornamento:", error.message);
    } else {
      // Aggiorna lo stato locale per riflettere il cambiamento nella UI
      setTodos(
        todos.map((t) =>
          t.id === id ? { ...t, is_completed: !is_completed } : t,
        ),
      );
    }
  }

  async function addTodo(e: React.FormEvent) {
    e.preventDefault();
    if (!newTask.trim()) return;

    const { data, error } = await supabase
      .from("todos")
      .insert([{ task: newTask, is_completed: false }])
      .select();

    if (error) console.error("Errore:", error.message);
    else if (data) {
      setTodos([data[0] as Todo, ...todos]);
      setNewTask("");
    }
  }

  async function deleteTodo(id: number) {
    const { error } = await supabase.from("todos").delete().eq("id", id);
    if (error) console.error("Errore:", error.message);
    else setTodos(todos.filter((t) => t.id !== id));
  }

  return (
    <main className="p-10 max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-4 text-white">Cosa fare?</h1>

      <form onSubmit={addTodo} className="flex gap-2 mb-6">
        <input
          className="outline none focus:outline-none p-2 grow text-black rounded"
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="Cosa devi fare?"
        />
        <button
          type="submit"
          className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition"
        >
          Aggiungi
        </button>
      </form>

      <ul className="space-y-3">
        {todos.map((todo) => (
          <li
            key={todo.id}
            className="flex justify-between items-center border-b border-gray-700 pb-2 gap-3"
          >
            <div className="flex items-center gap-3 overflow-hidden">
              <input
                type="checkbox"
                checked={todo.is_completed}
                onChange={() => toggleTodo(todo.id, todo.is_completed)}
                className="w-5 h-5 cursor-pointer accent-blue-500"
              />
              <span
                className={`truncate ${todo.is_completed ? "line-through text-gray-500" : "text-white"}`}
              >
                {todo.task}
              </span>
            </div>

            <button
              onClick={() => deleteTodo(todo.id)}
              className="text-red-500 hover:text-red-400 text-sm font-semibold shrink-0"
            >
              Elimina
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
