export default function ErrorPage() {
  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center bg-zinc-950 text-white">
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-8 text-center backdrop-blur-sm">
        <h1 className="mb-4 text-3xl font-bold text-red-500">Oops! Terjadi Kesalahan</h1>
        <p className="text-zinc-400">Maaf, ada masalah saat memproses autentikasi Anda.</p>
        <a 
          href="/login" 
          className="mt-6 inline-block rounded-lg bg-zinc-800 px-6 py-2 text-sm font-medium transition hover:bg-zinc-700 hover:text-white focus:outline-none focus:ring active:bg-zinc-600"
        >
          Kembali ke Login
        </a>
      </div>
    </div>
  )
}
