import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, Lock, Mail, ShieldAlert } from 'lucide-react'

export default function Login({ onLoginSuccess }) {
  const [role, setRole] = useState('student') // 'student' | 'faculty'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Interactive mouse glow coordinates for left side
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const canvasRef = useRef(null)

  // Animated background canvas logic for Left Column
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animationFrameId;

    const handleResize = () => {
      canvas.width = canvas.parentElement.offsetWidth
      canvas.height = canvas.parentElement.offsetHeight
    }
    handleResize()
    window.addEventListener('resize', handleResize)

    // Particles list
    const particles = []
    for (let i = 0; i < 40; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 2.5 + 1,
        vx: Math.random() * 0.4 - 0.2,
        vy: Math.random() * 0.4 - 0.2,
        alpha: Math.random() * 0.5 + 0.2
      })
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      // Liquid Aurora background gradient drawing
      const gradient = ctx.createRadialGradient(
        canvas.width * 0.3 + Math.sin(Date.now() / 2000) * 50,
        canvas.height * 0.3 + Math.cos(Date.now() / 2000) * 50,
        10,
        canvas.width * 0.5,
        canvas.height * 0.5,
        Math.max(canvas.width, canvas.height) * 0.8
      )
      gradient.addColorStop(0, 'rgba(37, 99, 235, 0.15)')
      gradient.addColorStop(0.5, 'rgba(6, 182, 212, 0.1)')
      gradient.addColorStop(1, 'rgba(15, 23, 42, 0)')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Particles drawing
      particles.forEach(p => {
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(6, 182, 212, ${p.alpha})`
        ctx.fill()

        p.x += p.vx
        p.y += p.vy

        // Bound checks
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1
      })

      // Draw mouse halo interactive glow
      ctx.beginPath()
      const mouseGlow = ctx.createRadialGradient(
        mousePos.x, mousePos.y, 0,
        mousePos.x, mousePos.y, 180
      )
      mouseGlow.addColorStop(0, 'rgba(6, 182, 212, 0.12)')
      mouseGlow.addColorStop(1, 'rgba(6, 182, 212, 0)')
      ctx.fillStyle = mouseGlow
      ctx.arc(mousePos.x, mousePos.y, 180, 0, Math.PI * 2)
      ctx.fill()

      animationFrameId = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      window.removeEventListener('resize', handleResize)
      cancelAnimationFrame(animationFrameId)
    }
  }, [mousePos])

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email || !password) {
      setError('Please fill in all fields.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Login failed')
      }

      if (data.user.role !== role) {
        throw new Error(`This profile is not registered as a ${role === 'student' ? 'Student' : 'Faculty'}.`)
      }

      // Save token and session
      localStorage.setItem('edupulse_token', data.token)
      localStorage.setItem('edupulse_user', JSON.stringify(data.user))

      onLoginSuccess(data.user)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-950 text-slate-100 font-sans overflow-hidden select-none">
      
      {/* Left Column: Premium 3D Liquid Canvas and particle stream */}
      <div 
        onMouseMove={handleMouseMove}
        className="hidden lg:flex lg:col-span-6 relative flex-col justify-between p-16 overflow-hidden border-r border-white/5 bg-slate-950"
      >
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

        {/* Floating abstract glass cards */}
        <div className="absolute top-1/4 left-10 w-64 h-36 rounded-3xl backdrop-blur-md bg-white/5 border border-white/10 shadow-2xl p-6 flex flex-col justify-between rotate-[-6deg] animate-float-slow">
          <div className="w-8 h-8 rounded-full bg-cyan-500/25 border border-cyan-400/40 flex items-center justify-center">
            <span className="w-2.5 h-2.5 bg-cyan-400 rounded-full"></span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Class Sentiment</span>
            <h5 className="font-heading text-lg font-bold text-white mt-1">98% Focused</h5>
          </div>
        </div>

        <div className="absolute bottom-1/4 right-10 w-56 h-32 rounded-3xl backdrop-blur-md bg-white/5 border border-white/10 shadow-2xl p-5 flex flex-col justify-between rotate-[8deg] animate-float-medium">
          <div className="w-8 h-8 rounded-full bg-blue-500/25 border border-blue-400/40 flex items-center justify-center">
            <span className="w-2.5 h-2.5 bg-blue-400 rounded-full"></span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Active Roster</span>
            <h5 className="font-heading text-lg font-bold text-white mt-1">Syllabus 85%</h5>
          </div>
        </div>

        <div className="flex items-center gap-3.5 z-10">
          <div className="w-11 h-11 rounded-[20px] bg-gradient-to-tr from-brand-royal to-brand-cyan flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-blue-500/20">
            EP
          </div>
          <span className="font-heading text-3xl font-bold tracking-tight text-white">
            EduPulse
          </span>
        </div>

        <div className="z-10 max-w-md space-y-6">
          <h2 className="font-heading text-5xl font-extrabold leading-[1.1] text-gradient">
            Academics, <br/>Attendance & AI.
          </h2>
          <p className="text-slate-400 font-light text-sm leading-relaxed">
            A premium full-stack university SaaS designed for high-performance class diagnostics, courseware uploads, and credit auditing.
          </p>
        </div>

        <div className="z-10">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
            Campus OS &copy; 2026. All rights reserved.
          </span>
        </div>
      </div>

      {/* Right Column: Premium Auth form panel */}
      <div className="lg:col-span-6 flex flex-col justify-center items-center p-6 md:p-16 z-10 bg-slate-950/80">
        <div className="max-w-[420px] w-full glass-panel p-8 md:p-10 rounded-[32px] border border-white/10 shadow-2xl relative">
          
          <div className="text-center mb-8">
            <div className="lg:hidden flex justify-center items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-royal to-brand-cyan flex items-center justify-center text-white font-extrabold text-sm">
                EP
              </div>
              <span className="font-heading text-xl font-bold tracking-tight text-white">
                EduPulse
              </span>
            </div>

            <h1 className="font-heading text-3xl font-extrabold text-white">Sign In</h1>
            <p className="text-slate-400 text-xs mt-1 font-light">
              Connect to your secure campus portal
            </p>

            {/* Custom Switch Tabs */}
            <div className="grid grid-cols-2 gap-2 mt-6 p-1 bg-slate-950 rounded-2xl border border-white/5">
              <button
                type="button"
                onClick={() => { setRole('student'); setError(''); }}
                className={`py-3.5 rounded-xl text-[10px] font-bold tracking-widest uppercase transition-all ${
                  role === 'student'
                    ? 'bg-gradient-to-r from-brand-royal to-brand-electric text-white shadow-lg'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => { setRole('faculty'); setError(''); }}
                className={`py-3.5 rounded-xl text-[10px] font-bold tracking-widest uppercase transition-all ${
                  role === 'faculty'
                    ? 'bg-gradient-to-r from-brand-royal to-brand-electric text-white shadow-lg'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Faculty
              </button>
            </div>
          </div>

          {/* Form validations alerts */}
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-3 font-light leading-relaxed"
              >
                <ShieldAlert className="w-5 h-5 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Email field */}
            <div className="relative group">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-500 group-focus-within:text-brand-cyan transition-colors">
                <Mail className="w-5 h-5" />
              </span>
              <input
                type="email"
                required
                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-950/80 border border-white/10 focus:border-brand-cyan/80 focus:ring-1 focus:ring-brand-cyan/80 outline-none text-xs text-white transition-all font-light"
                placeholder="Campus Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {/* Password field */}
            <div className="relative group">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-500 group-focus-within:text-brand-cyan transition-colors">
                <Lock className="w-5 h-5" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                className="w-full pl-12 pr-12 py-4 rounded-2xl bg-slate-950/80 border border-white/10 focus:border-brand-cyan/80 focus:ring-1 focus:ring-brand-cyan/80 outline-none text-xs text-white transition-all font-light"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>

            {/* Options */}
            <div className="flex items-center justify-between text-xs text-slate-400">
              <label className="flex items-center gap-2 cursor-pointer hover:text-white select-none">
                <input
                  type="checkbox"
                  className="rounded-lg bg-slate-900 border-white/10 text-brand-cyan focus:ring-0 cursor-pointer"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span className="font-light">Remember Me</span>
              </label>
              <button
                type="button"
                onClick={() => setError('Password resets are governed by LDAP campus domain administrator policies.')}
                className="hover:underline hover:text-white transition-colors font-light"
              >
                Forgot Password?
              </button>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-brand-royal via-brand-electric to-brand-cyan text-white font-semibold text-xs uppercase tracking-widest shadow-lg shadow-blue-500/10 hover:shadow-cyan-500/15 hover:scale-[1.01] active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <span>Log In</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
