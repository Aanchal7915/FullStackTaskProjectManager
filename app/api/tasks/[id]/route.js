
import { store } from "../store.js";
import { validateTaskInput } from "../validate.js";

export async function PATCH(_req, { params }) {
  const id = Number(params.id);
  if (!Number.isInteger(id)) return Response.json({ error: "Invalid id" }, { status: 400 });
  let body;
  try { body = await _req.json(); } catch (e) {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if ("title" in body || "description" in body) {
    const v = validateTaskInput({ title: body.title ?? "x", description: body.description });
    if (!v.ok && body.title !== undefined) return Response.json({ error: v.message }, { status: 400 });
  }
  const updated = store.update(id, body);
  if (!updated) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ data: updated }, { status: 200 });
}

export async function DELETE(_req, { params }) {
  const id = Number(params.id);
  if (!Number.isInteger(id)) return Response.json({ error: "Invalid id" }, { status: 400 });
  const ok = store.remove(id);
  if (!ok) return Response.json({ error: "Not found" }, { status: 404 });
  return new Response(null, { status: 204 });
}
