import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main-content" className="min-h-screen py-12 px-4">
      <div className="max-w-3xl mx-auto rounded-2xl bg-gray-800 p-8">
        <h1 className="text-3xl font-bold mb-4">No encontramos esta página</h1>
        <p className="text-gray-300 mb-6">El enlace no existe o el post no está disponible.</p>
        <Link href="/" className="text-blue-400 hover:text-blue-300">← Volver a la timeline</Link>
      </div>
    </main>
  );
}
