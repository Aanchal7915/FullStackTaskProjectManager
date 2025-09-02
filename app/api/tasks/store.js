
// Simple in-memory store for the life of the Node.js process
let _id = 1;
/** @type {Array<{id:number,title:string,description?:string,done:boolean,createdAt:string}>} */
let tasks = [];

function newId(){ return _id++; }

function create({ title, description }) {
  const now = new Date().toISOString();
  const t = { id: newId(), title, description: description || "", done: false, createdAt: now };
  tasks.unshift(t); // newest first
  return t;
}

function readAll({ status = "all", q = "" } = {}) {
  const qq = q.trim().toLowerCase();
  let list = tasks.slice();
  if (status === "active") list = list.filter(t => !t.done);
  if (status === "completed") list = list.filter(t => t.done);
  if (qq) list = list.filter(t => (t.title + " " + (t.description || "")).toLowerCase().includes(qq));
  return list;
}

function getById(id) {
  return tasks.find(t => t.id === id) || null;
}

function update(id, patch) {
  const t = getById(id);
  if (!t) return null;
  if (typeof patch.title === "string") t.title = patch.title;
  if (typeof patch.description === "string") t.description = patch.description;
  if (typeof patch.done === "boolean") t.done = patch.done;
  return t;
}

function remove(id) {
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return false;
  tasks.splice(idx, 1);
  return true;
}

// Seed with a couple tasks for UX
if (tasks.length === 0) {
  create({ title: "Read assignment", description: "Understand scope & requirements." });
  create({ title: "Build API routes", description: "List, create, update, delete." });
}

export const store = { create, readAll, getById, update, remove };
