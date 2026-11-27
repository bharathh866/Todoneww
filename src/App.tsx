import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Pencil, Plus, Search, Trash2, X } from 'lucide-react';

type Filter = 'all' | 'active' | 'completed';
type Priority = 'low' | 'normal' | 'high';

interface TodoItem {
  id: string;
  title: string;
  completed: boolean;
  priority: Priority;
  createdAt: number;
}

const STORAGE_KEY = 'folio_tasks_v1';

const DEFAULT_TODOS: TodoItem[] = [
  {
    id: 't-1',
    title: 'Review weekly project priorities',
    completed: false,
    priority: 'high',
    createdAt: Date.now() - 3600_000 * 3,
  },
  {
    id: 't-2',
    title: 'Send invoice to design contractor',
    completed: true,
    priority: 'normal',
    createdAt: Date.now() - 3600_000 * 5,
  },
  {
    id: 't-3',
    title: 'Pick up groceries on the way home',
    completed: false,
    priority: 'low',
    createdAt: Date.now() - 3600_000 * 1,
  },
];

function loadTodos(): TodoItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_TODOS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_TODOS;
    return parsed;
  } catch {
    return DEFAULT_TODOS;
  }
}

export default function App() {
  const [todos, setTodos] = useState<TodoItem[]>(loadTodos);
  const [draft, setDraft] = useState('');
  const [priority, setPriority] = useState<Priority>('normal');
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch {
      // Ignore storage quota errors
    }
  }, [todos]);

  useEffect(() => {
    if (editingId) {
      editInputRef.current?.focus();
    }
  }, [editingId]);

  const counts = useMemo(() => {
    const completed = todos.filter((t) => t.completed).length;
    const active = todos.length - completed;
    return { all: todos.length, active, completed };
  }, [todos]);

  const filteredTodos = useMemo(() => {
    const query = search.trim().toLowerCase();
    return todos.filter((todo) => {
      if (filter === 'active' && todo.completed) return false;
      if (filter === 'completed' && !todo.completed) return false;
      if (query && !todo.title.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [todos, filter, search]);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const title = draft.trim();
    if (!title) return;

    const newItem: TodoItem = {
      id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      completed: false,
      priority,
      createdAt: Date.now(),
    };

    setTodos((prev) => [newItem, ...prev]);
    setDraft('');
    setPriority('normal');
    inputRef.current?.focus();
  }

  function handleToggle(id: string) {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }

  function handleDelete(id: string) {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setEditingText('');
    }
  }

  function startEdit(todo: TodoItem) {
    setEditingId(todo.id);
    setEditingText(todo.title);
  }

  function commitEdit(id: string) {
    const nextTitle = editingText.trim();
    if (!nextTitle) {
      handleDelete(id);
      return;
    }
    setTodos((prev) =>
      prev.map((todo) => (todo.id === id ? { ...todo, title: nextTitle } : todo))
    );
    setEditingId(null);
    setEditingText('');
  }

  function cancelEdit() {
    setEditingId(null);
    setEditingText('');
  }

  function handleClearCompleted() {
    setTodos((prev) => prev.filter((todo) => !todo.completed));
  }

  function formatTime(ts: number) {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(ts);
  }

  const priorityLabel: Record<Priority, string> = {
    high: 'High priority',
    normal: 'Standard',
    low: 'Low priority',
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-8 px-6 py-4">
          <span className="whitespace-nowrap shrink-0 font-display text-lg font-bold tracking-tight text-slate-900">
            Folio Tasks
          </span>

          <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                filter === 'all' ? 'text-slate-900 underline underline-offset-4' : ''
              }`}
            >
              All Tasks
            </button>
            <button
              type="button"
              onClick={() => setFilter('active')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                filter === 'active' ? 'text-slate-900 underline underline-offset-4' : ''
              }`}
            >
              Active
            </button>
            <button
              type="button"
              onClick={() => setFilter('completed')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                filter === 'completed' ? 'text-slate-900 underline underline-offset-4' : ''
              }`}
            >
              Completed
            </button>
          </nav>

          <button
            type="button"
            onClick={() => inputRef.current?.focus()}
            className="whitespace-nowrap shrink-0 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            New Task
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 text-balance">
              Today&apos;s Task Queue
            </h1>
            <p className="mt-1 text-sm text-slate-500 tabular-nums">
              <span>{counts.active} remaining</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span>{counts.completed} completed</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span>{counts.all} total</span>
            </p>
          </div>

          {counts.completed > 0 && (
            <button
              type="button"
              onClick={handleClearCompleted}
              className="whitespace-nowrap shrink-0 self-start rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900 sm:self-auto"
            >
              Clear Completed
            </button>
          )}
        </div>

        <section
          aria-label="Add task"
          className="rounded-xl border border-slate-200 bg-white p-5"
        >
          <form onSubmit={handleAdd} className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <label htmlFor="new-todo-input" className="sr-only">
                Task title
              </label>
              <input
                ref={inputRef}
                id="new-todo-input"
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="What needs to get done?"
                className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="priority-select" className="sr-only">
                Priority
              </label>
              <select
                id="priority-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="h-11 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
              >
                <option value="low">Low</option>
                <option value="normal">Standard</option>
                <option value="high">High</option>
              </select>

              <button
                type="submit"
                disabled={!draft.trim()}
                className="inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-blue-600 px-5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Task</span>
              </button>
            </div>
          </form>

          <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="tablist"
              aria-label="Filter tasks"
              className="inline-flex items-center gap-1 self-start rounded-lg bg-slate-100 p-1"
            >
              {(['all', 'active', 'completed'] as Filter[]).map((tab) => {
                const isActive = filter === tab;
                const label =
                  tab === 'all' ? 'All' : tab === 'active' ? 'Active' : 'Completed';
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setFilter(tab)}
                    className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label} ({counts[tab]})
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <label htmlFor="search-todos" className="sr-only">
                Search tasks
              </label>
              <input
                id="search-todos"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by keyword..."
                className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>
        </section>

        <section
          aria-label="Task list"
          className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white"
        >
          {filteredTodos.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="text-sm font-medium text-slate-700">
                {todos.length === 0
                  ? 'No tasks yet'
                  : 'No tasks match your current filter'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {todos.length === 0
                  ? 'Add your first task above to get started.'
                  : 'Try switching tabs or clearing the search keyword.'}
              </p>
              {(filter !== 'all' || search.trim() !== '') && (
                <button
                  type="button"
                  onClick={() => {
                    setFilter('all');
                    setSearch('');
                  }}
                  className="mt-4 inline-flex items-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {filteredTodos.map((todo) => {
                const isEditing = editingId === todo.id;

                return (
                  <li
                    key={todo.id}
                    className="group flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-slate-50/70"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3.5">
                      <button
                        type="button"
                        onClick={() => handleToggle(todo.id)}
                        aria-label={
                          todo.completed
                            ? `Mark "${todo.title}" as active`
                            : `Mark "${todo.title}" as completed`
                        }
                        aria-pressed={todo.completed}
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                          todo.completed
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-300 bg-white text-transparent hover:border-slate-400'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                      </button>

                      {isEditing ? (
                        <div className="flex flex-1 items-center gap-2">
                          <input
                            ref={editInputRef}
                            type="text"
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitEdit(todo.id);
                              if (e.key === 'Escape') cancelEdit();
                            }}
                            aria-label="Edit task title"
                            className="h-9 flex-1 rounded-md border border-blue-600 bg-white px-2.5 text-sm text-slate-900 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => commitEdit(todo.id)}
                            className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={cancelEdit}
                            aria-label="Cancel editing"
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:text-slate-900"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ) : (
                        <div className="min-w-0 flex-1">
                          <p
                            onDoubleClick={() => startEdit(todo)}
                            className={`truncate text-sm font-medium ${
                              todo.completed
                                ? 'text-slate-400 line-through'
                                : 'text-slate-900'
                            }`}
                          >
                            {todo.title}
                          </p>
                          <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                            <span
                              className={
                                todo.priority === 'high' && !todo.completed
                                  ? 'font-medium text-amber-700'
                                  : ''
                              }
                            >
                              {priorityLabel[todo.priority]}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono text-[11px]">
                              Added {formatTime(todo.createdAt)}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {!isEditing && (
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(todo)}
                          aria-label={`Edit "${todo.title}"`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(todo.id)}
                          aria-label={`Delete "${todo.title}"`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
