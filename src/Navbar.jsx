import React from 'react'

const Navbar = () => {
  return (
    <header className="h-14 flex items-center gap-3 px-6  border-b border-white/10 bg-[#0f0f18] sticky top-0 z-30">
      
      {/* Logo icon */}
      <div className="w-8 h-8 rounded-lg bg-purple-400 flex items-center justify-center text-white font-bold text-sm">
        M
      </div>

      {/* App name */}
      <span className="font-bold text-base text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
        Multi-LLM
      </span>

    </header>
  )
}

export default Navbar
