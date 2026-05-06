import Link from "next/link";

export default function WorkerDashboard({ searchParams }) {
  // Read the name passed in the URL (e.g. ?name=Jaskaran)
  const workerName = searchParams?.name || "Partner";

  return (
    <div className="min-h-screen bg-[#0B0F19] text-white">
      {/* Navbar/Header */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-white/10 bg-[#1F2833]/50 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <Link href="/">
            <span className="text-2xl font-black tracking-tighter text-white hover:opacity-80 transition cursor-pointer">
              OMNI<span className="text-[#00A699]">PLUS</span>
            </span>
          </Link>
          <span className="bg-[#00A699]/20 text-[#00A699] text-xs font-bold px-2 py-1 rounded">Worker Hub</span>
        </div>
        <div className="w-10 h-10 bg-gradient-to-tr from-[#00A699] to-teal-200 rounded-full flex items-center justify-center text-gray-900 font-bold text-lg shadow-lg">
          {workerName.charAt(0).toUpperCase()}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-10 animate-fade-in-up">
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-3">
            Welcome, <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00A699] to-teal-200">{workerName}!</span>
          </h1>
          <p className="text-gray-400 text-lg">Your professional completely set up and ready to go.</p>
        </div>

        {/* Dashboard Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Earnings Card */}
          <div className="bg-[#1F2833] border border-white/5 rounded-2xl p-6 shadow-xl hover:-translate-y-1 transition-transform">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center text-green-400 text-xl">
                💰
              </div>
              <h3 className="text-xl font-bold">Earnings</h3>
            </div>
            <p className="text-3xl font-black mb-1">₹0</p>
            <p className="text-sm text-green-400">+0% this week</p>
          </div>

          {/* Pending Jobs */}
          <div className="bg-[#1F2833] border border-white/5 rounded-2xl p-6 shadow-xl hover:-translate-y-1 transition-transform">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center text-orange-400 text-xl">
                🛠️
              </div>
              <h3 className="text-xl font-bold">Pending Jobs</h3>
            </div>
            <p className="text-3xl font-black mb-1">0</p>
            <p className="text-sm text-orange-400">Awaiting your first request</p>
          </div>

          {/* Rating */}
          <div className="bg-[#1F2833] border border-white/5 rounded-2xl p-6 shadow-xl hover:-translate-y-1 transition-transform">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center text-yellow-400 text-xl">
                ⭐
              </div>
              <h3 className="text-xl font-bold">Rating</h3>
            </div>
            <p className="text-3xl font-black mb-1">New</p>
            <p className="text-sm text-yellow-400">Complete jobs to earn stars</p>
          </div>
        </div>

        {/* Current Status Banner */}
        <div className="mt-10 bg-gradient-to-r from-[#00A699]/10 to-transparent border border-[#00A699]/30 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold text-white mb-1">You are offline</h3>
            <p className="text-gray-400 text-sm">Customers cannot send you requests right now.</p>
          </div>
          <button className="bg-[#00A699] hover:bg-[#008c82] text-white font-bold py-3 px-8 rounded-full transition-all shadow-lg hover:shadow-[#00A699]/50">
            Go Online Now
          </button>
        </div>
      </main>
    </div>
  );
}
