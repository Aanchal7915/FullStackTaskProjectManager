"use client";
import { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { create } from 'zustand';
import { Suspense } from "react";

// Toast store (simple, a11y-friendly)
const useToasts = create((set) => ({
  messages: [],
  push: (msg) => set((s) => ({ messages: [...s.messages, { id: Date.now()+Math.random(), msg }] })),
  remove: (id) => set((s) => ({ messages: s.messages.filter(m => m.id !== id) })),
}));

function formatDate(iso) {
  try { return new Date(iso).toLocaleString(); } catch { return iso; }
}

async function api(method, path, body) {
  const res = await fetch(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    let msg = 'Something went wrong';
    try { const j = await res.json(); if (j?.error) msg = j.error; } catch {}
    throw new Error(msg);
  }
  if (res.status === 204) return null;
  return res.json();
}

export default function Page() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const toasts = useToasts();
  const [loading, setLoading] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const status = (searchParams.get('status') || 'all');
  const q = (searchParams.get('q') || '');

  const paramsObj = useMemo(() => ({ status, q }), [status, q]);

  function setParam(key, value) {
    const sp = new URLSearchParams(searchParams.toString());
    if (value) sp.set(key, value); else sp.delete(key);
    router.push(`${pathname}?${sp.toString()}`, { scroll: false });
  }

  async function load() {
    setLoading(true);
    try {
      const url = `/api/tasks?status=${encodeURIComponent(status)}&q=${encodeURIComponent(q)}`;
      const j = await fetch(url, { cache: 'no-store' }).then(r => r.json());
      setTasks(j.data || []);
    } catch (e) {
      toasts.push(e.message || 'Failed to load');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [paramsObj.status, paramsObj.q]); // eslint-disable-line

  async function onCreate(e) {
    e.preventDefault();
    setFormError('');
    const payload = { title: title.trim(), description: description.trim() };
    if (!payload.title) { setFormError('Title is required'); return; }
    if (payload.title.length > 120) { setFormError('Title should be ≤ 120 chars'); return; }
    // optimistic
    const temp = { id: Number.MAX_SAFE_INTEGER - Math.random(), title: payload.title, description: payload.description, done: false, createdAt: new Date().toISOString(), _optimistic: true };
    setTasks((ts) => [temp, ...ts]);
    setTitle(''); setDescription('');
    try {
      const j = await api('POST', '/api/tasks', payload);
      setTasks((ts) => ts.map(t => t === temp ? j.data : t));
      toasts.push('Task added');
    } catch (e) {
      setTasks((ts) => ts.filter(t => t !== temp));
      setFormError(e.message);
    }
  }

  async function toggle(t) {
    const prev = t.done;
    setTasks(ts => ts.map(x => x.id === t.id ? { ...x, done: !x.done } : x));
    try {
      const j = await api('PATCH', `/api/tasks/${t.id}`, { done: !prev });
      setTasks(ts => ts.map(x => x.id === t.id ? j.data : x));
      toasts.push(prev ? 'Marked active' : 'Marked done');
    } catch (e) {
      setTasks(ts => ts.map(x => x.id === t.id ? { ...x, done: prev } : x));
      toasts.push(e.message);
    }
  }

  async function del(t) {
    const prev = tasks;
    setTasks(ts => ts.filter(x => x.id !== t.id));
    try {
      await api('DELETE', `/api/tasks/${t.id}`);
      toasts.push('Task deleted');
    } catch (e) {
      setTasks(prev);
      toasts.push(e.message);
    }
  }

  // Debounced search
  const searchRef = useRef();
  useEffect(() => {
    const el = searchRef.current;
    if (!el) return;
    el.value = q;
  }, [q]);

  function onSearchChange(e) {
    const val = e.target.value;
    // debounce: update after 300ms idle
    clearTimeout(onSearchChange._t);
    onSearchChange._t = setTimeout(() => setParam('q', val || null), 300);
  }

  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-600">Loading…</div>}>
    <main className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">Tasks</h1>
        <p className="text-sm text-gray-600">Create, search, filter, toggle, and delete — all in-memory.</p>
      </header>

      <section aria-labelledby="create-task" className="rounded-2xl border p-4">
        <h2 id="create-task" className="font-medium mb-3">Create task</h2>
        <form onSubmit={onCreate} className="grid gap-3 md:grid-cols-3">
          <div className="md:col-span-1">
            <label htmlFor="title" className="block text-sm font-medium mb-1">Title<span className="text-red-600">*</span></label>
            <input id="title" name="title" value={title} onChange={e => setTitle(e.target.value)}
              required maxLength={120}
              className="w-full rounded-xl border px-3 py-2" placeholder="e.g., Ship MVP" />
          </div>
          <div className="md:col-span-1">
            <label htmlFor="description" className="block text-sm font-medium mb-1">Description</label>
            <input id="description" name="description" value={description} onChange={e => setDescription(e.target.value)}
              className="w-full rounded-xl border px-3 py-2" placeholder="Optional details" />
          </div>
          <div className="md:col-span-1 flex items-end">
            <button type="submit" className="rounded-xl px-4 py-2 border bg-gray-900 text-white hover:bg-black focus-visible:outline-none">
              Add
            </button>
          </div>
          {formError && <p className="md:col-span-3 text-sm text-red-600">{formError}</p>}
        </form>
      </section>

      <section aria-labelledby="filters" className="rounded-2xl border p-4">
        <h2 id="filters" className="sr-only">Filters</h2>
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div role="tablist" aria-label="Status filter" className="flex gap-2">
            {['all','active','completed'].map(s => (
              <button key={s} role="tab" aria-selected={status===s}
                onClick={() => setParam('status', s === 'all' ? null : s)}
                className={`rounded-full px-3 py-1 border ${status===s ? 'bg-gray-900 text-white' : ''}`}>
                {s[0].toUpperCase()+s.slice(1)}
              </button>
            ))}
          </div>
          <div className="flex-1" />
          <label className="text-sm mr-2" htmlFor="search">Search</label>
          <input id="search" ref={searchRef} onChange={onSearchChange} placeholder="Title or description"
            className="w-full md:w-80 rounded-xl border px-3 py-2" />
        </div>
      </section>

      <section aria-labelledby="list" className="rounded-2xl border">
        <h2 id="list" className="sr-only">Task list</h2>
        {loading ? (
          <div className="p-6 text-sm text-gray-600">Loading…</div>
        ) : tasks.length === 0 ? (
          <div className="p-6 text-sm text-gray-600">No tasks found. Try adding one.</div>
        ) : (
          <ul className="divide-y">
            {tasks.map(t => (
              <li key={t.id} className="flex items-start gap-3 p-4">
                <input
                  aria-label={t.done ? 'Mark as active' : 'Mark as done'}
                  type="checkbox"
                  checked={t.done}
                  onChange={() => toggle(t)}
                  className="mt-1 h-5 w-5 rounded border"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className={`font-medium ${t.done ? 'line-through text-gray-500' : ''}`}>{t.title}</p>
                    <span className={`text-xs rounded-full px-2 py-0.5 border ${t.done ? 'bg-green-50 border-green-200 text-green-700' : 'bg-yellow-50 border-yellow-200 text-yellow-700'}`}>
                      {t.done ? 'Done' : 'Active'}
                    </span>
                  </div>
                  {t.description ? <p className="text-sm text-gray-700">{t.description}</p> : null}
                  <p className="text-xs text-gray-500 mt-1">Created {formatDate(t.createdAt)}</p>
                </div>
                <div>
                  <button onClick={() => del(t)} className="text-sm rounded-xl px-3 py-1.5 border hover:bg-gray-50" aria-label={`Delete ${t.title}`}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Toasts (aria-live for SRs) */}
      <div aria-live="polite" className="fixed bottom-4 right-4 space-y-2">
        {useToasts.getState().messages.map(m => (
          <div key={m.id} className="rounded-xl border bg-white shadow px-3 py-2 text-sm flex items-center gap-3">
            <span>{m.msg}</span>
            <button onClick={() => useToasts.getState().remove(m.id)} className="text-xs">✕</button>
          </div>
        ))}
      </div>
    </main>
    </Suspense>
  );
}
