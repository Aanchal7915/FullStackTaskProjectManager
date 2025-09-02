
export const metadata = {
  title: "Tasks — Next.js In-Memory",
  description: "Tiny Next.js + API routes todo app with in-memory storage.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased bg-white text-gray-900">
        <div className="mx-auto max-w-3xl p-6">{children}</div>
        <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
      </body>
    </html>
  );
}
