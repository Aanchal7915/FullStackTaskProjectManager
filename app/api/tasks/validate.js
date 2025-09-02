
export function validateTaskInput({ title, description }) {
  if (typeof title !== "string" || !title.trim()) {
    return { ok: false, message: "Title is required." };
  }
  if (title.trim().length > 120) {
    return { ok: false, message: "Title should be 120 characters or fewer." };
  }
  if (description && description.length > 2000) {
    return { ok: false, message: "Description is too long." };
  }
  return { ok: true };
}
