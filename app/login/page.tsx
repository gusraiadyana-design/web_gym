import Link from 'next/link'
import { login } from './actions'

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>

export default async function LoginPage(props: { searchParams: SearchParams }) {
  const searchParams = await props.searchParams
  const error = searchParams?.error as string | undefined
  const message = searchParams?.message as string | undefined

  return (
    <div 
      className="relative min-h-screen w-full bg-cover bg-center flex font-sans"
      style={{ backgroundImage: "url('/backgroundlogingym.png')" }}
    >
      {/* Left Column - Hidden on smaller screens, fully transparent to let the background show */}
      <div className="hidden w-1/2 md:block"></div>

      {/* Right Column - Blurred Overlay Form Container */}
      <div className="relative flex w-full flex-col justify-center px-8 sm:px-16 md:w-1/2 lg:px-24 bg-black/55 backdrop-blur-md text-white border-l border-white/10">
        <div className="mx-auto w-full max-w-sm">
          
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-wide text-white mb-2">
            Selamat datang kembali
          </h2>
          <p className="text-white/60 text-sm mb-8">
            Silakan masukkan detail Anda.
          </p>

          {error && (
            <div className="mb-6 rounded-md bg-red-500/20 p-3 border border-red-500/50 text-sm text-red-200">
              {error}
            </div>
          )}
          
          {message && (
            <div className="mb-6 rounded-md bg-emerald-500/20 p-3 border border-emerald-500/50 text-sm text-emerald-200">
              {message}
            </div>
          )}

          <form className="flex flex-col">
            
            {/* Email Input */}
            <div className="flex flex-col mb-6">
              <label htmlFor="email" className="text-white text-sm font-semibold mb-1">
                E-mail
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="Masukkan e-mail Anda"
                required
                className="w-full bg-transparent border-b border-white/20 py-2 text-white placeholder-white/30 focus:border-white focus:outline-none transition-colors"
              />
            </div>

            {/* Password Input */}
            <div className="flex flex-col mb-6">
              <label htmlFor="password" className="text-white text-sm font-semibold mb-1">
                Kata Sandi
              </label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                required
                className="w-full bg-transparent border-b border-white/20 py-2 text-white placeholder-white/30 focus:border-white focus:outline-none transition-colors"
              />
            </div>

            {/* Remember Me Row */}
            <div className="flex justify-between items-center mt-2 text-xs text-white/70">
              <label className="flex items-center cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="mr-2 h-4 w-4 rounded border-white/20 bg-transparent text-black focus:ring-0 focus:ring-offset-0 accent-black cursor-pointer"
                />
                Ingat saya
              </label>
            </div>

            {/* Submit Button */}
            <button
              formAction={login}
              className="w-full bg-black text-white py-3.5 mt-8 font-semibold rounded-lg hover:bg-neutral-900 active:scale-[0.99] transition-all cursor-pointer shadow-md text-center border border-white/10"
            >
              Masuk
            </button>
          </form>

          {/* Toggle Login/Signup */}
          <div className="mt-8 text-center text-sm text-white/60">
            Belum punya akun?{" "}
            <Link
              href="/buat-Akun"
              className="font-bold text-white hover:underline cursor-pointer"
            >
              Daftar di sini
            </Link>
          </div>
          
        </div>
      </div>
      
    </div>
  )
}
