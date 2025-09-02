
import { store } from "./store";
import { validateTaskInput } from "./validate";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || "all";
  const q = searchParams.get("q") || "";
  const data = store.readAll({ status, q });
  return Response.json({ data }, { status: 200 });
}

export async function POST(req) {
  let body;
  try { body = await req.json(); } catch (e) {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const { title, description } = body || {};
  const v = validateTaskInput({ title, description });
  if (!v.ok) {
    return Response.json({ error: v.message }, { status: 400 });
  }
  const created = store.create({ title: title.trim(), description: (description || "").trim() });
  return Response.json({ data: created }, { status: 201 });
}
