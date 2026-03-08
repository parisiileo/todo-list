"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { Todo } from "@/types/todo";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";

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
    <main className="p-10 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4 text-white">Cosa fare?</h1>

      <form onSubmit={addTodo} className="flex gap-2 mb-6">
        <Input
          className="p-2 grow text-white placeholder:text-white/70 rounded focus-visible:ring-0 focus-visible:ring-transparent"
          type="text"
          value={newTask}
          placeholder="Cosa devi fare?"
          onChange={(e) => setNewTask(e.target.value)}
        />

        <Button
          type="submit"
          className="bg-blue-600 text-white font-semibold p-2 rounded hover:bg-blue-700 transition"
        >
          Aggiungi
        </Button>
      </form>

      <ul className="space-y-3">
        {todos.map((todo) => (
          <li
            key={todo.id}
            className="flex justify-between items-center border-b border-gray-700 pb-2 gap-3"
          >
            <div className="flex items-center gap-3 overflow-hidden">
              <Checkbox
                checked={todo.is_completed}
                onClick={() => toggleTodo(todo.id, todo.is_completed)}
                className="cursor-pointer accent-blue-500"
              />

              <span
                className={`truncate ${todo.is_completed ? "line-through text-gray-500" : "text-white"}`}
              >
                {todo.task}
              </span>
            </div>

            <Button
              variant="destructive"
              onClick={() => deleteTodo(todo.id)}
              className="cursor-pointer"
            >
              Elimina
            </Button>
          </li>
        ))}
      </ul>
    </main>
  );
}
