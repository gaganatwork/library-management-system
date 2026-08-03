import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { BookOpen, Mail, Lock, Eye, EyeOff, Loader2, ArrowRight } from 'lucide-react';

// Floating particle
function Particle({ style }) {
  return <div className="absolute rounded-full pointer-events-none" style={style} />;
}

// Animated book spine decoration
function BookSpine({ color, height, delay, left }) {
  return (
    <div
      className="absolute bottom-0 rounded-t-sm opacity-60"
      style={{
        width: '18px',
        height,
        left,
        background: color,
        animation: `bookRise 1.2s ease forwards`,
        animationDelay: delay,
        transform: 'translateY(100%)',
      }}
    />
  );
}

export default function Login() {
  const { login }   = useAuth();
  const navigate    = useNavigate();
  const [form, setForm]       = useState({ email: '', password: '' });
  const [show, setShow]       = useState(false);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState('');
  const [mounted, setMounted] = useState(false);
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    setMounted(true);
    // Generate random particles once
    setParticles(
      Array.from({ length: 40 }, (_, i) => ({
        id: i,
        size: Math.random() * 3 + 1,
        x: Math.random() * 100,
        y: Math.random() * 100,
        duration: 3 + Math.random() * 5,
        delay: Math.random() * 4,
        opacity: 0.1 + Math.random() * 0.4,
      }))
    );
  }, []);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const bookSpines = [
    { color: 'linear-gradient(180deg,#6366f1,#4f46e5)', height: '90px',  delay: '0.1s',  left: '8%'  },
    { color: 'linear-gradient(180deg,#a855f7,#7c3aed)', height: '120px', delay: '0.25s', left: '12%' },
    { color: 'linear-gradient(180deg,#3b82f6,#1d4ed8)', height: '75px',  delay: '0.4s',  left: '17%' },
    { color: 'linear-gradient(180deg,#ec4899,#be185d)', height: '105px', delay: '0.15s', left: '22%' },
    { color: 'linear-gradient(180deg,#f59e0b,#d97706)', height: '85px',  delay: '0.35s', left: '27%' },
    { color: 'linear-gradient(180deg,#10b981,#047857)', height: '130px', delay: '0.05s', left: '33%' },
    { color: 'linear-gradient(180deg,#6366f1,#4f46e5)', height: '70px',  delay: '0.5s',  left: '38%' },
    { color: 'linear-gradient(180deg,#f43f5e,#e11d48)', height: '100px', delay: '0.2s',  left: '43%' },
    { color: 'linear-gradient(180deg,#06b6d4,#0284c7)', height: '115px', delay: '0.45s', left: '49%' },
    { color: 'linear-gradient(180deg,#84cc16,#65a30d)', height: '80px',  delay: '0.3s',  left: '55%' },
    { color: 'linear-gradient(180deg,#a855f7,#7c3aed)', height: '95px',  delay: '0.1s',  left: '60%' },
    { color: 'linear-gradient(180deg,#6366f1,#4f46e5)', height: '125px', delay: '0.4s',  left: '65%' },
    { color: 'linear-gradient(180deg,#f59e0b,#d97706)', height: '70px',  delay: '0.22s', left: '70%' },
    { color: 'linear-gradient(180deg,#ec4899,#be185d)', height: '110px', delay: '0.55s', left: '75%' },
    { color: 'linear-gradient(180deg,#3b82f6,#1d4ed8)', height: '90px',  delay: '0.18s', left: '80%' },
    { color: 'linear-gradient(180deg,#10b981,#047857)', height: '78px',  delay: '0.42s', left: '85%' },
    { color: 'linear-gradient(180deg,#f43f5e,#e11d48)', height: '105px', delay: '0.08s', left: '90%' },
    { color: 'linear-gradient(180deg,#06b6d4,#0284c7)', height: '88px',  delay: '0.35s', left: '95%' },
  ];

  return (
    <>
      <style>{`
        @keyframes bookRise {
          from { transform: translateY(100%); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
        @keyframes floatUp {
          0%   { transform: translateY(0px)   rotate(0deg);   opacity: 0.6; }
          50%  { transform: translateY(-18px) rotate(180deg); opacity: 0.3; }
          100% { transform: translateY(0px)   rotate(360deg); opacity: 0.6; }
        }
        @keyframes orb1 {
          0%, 100% { transform: translate(0,0)      scale(1);   }
          33%      { transform: translate(40px,-30px) scale(1.1); }
          66%      { transform: translate(-20px,20px) scale(0.95); }
        }
        @keyframes orb2 {
          0%, 100% { transform: translate(0,0)       scale(1);    }
          33%      { transform: translate(-50px,30px) scale(1.08); }
          66%      { transform: translate(30px,-20px) scale(0.92); }
        }
        @keyframes orb3 {
          0%, 100% { transform: translate(0,0)       scale(1);   }
          50%      { transform: translate(20px,-40px) scale(1.12); }
        }
        @keyframes scanline {
          0%   { top: -2px;   opacity: 0; }
          10%  { opacity: 1; }
          90%  { opacity: 1; }
          100% { top: 100%;  opacity: 0; }
        }
        @keyframes cardIn {
          from { opacity: 0; transform: translateY(40px) scale(0.96); }
          to   { opacity: 1; transform: translateY(0)    scale(1);    }
        }
        @keyframes shine {
          0%   { left: -80%; }
          100% { left: 140%; }
        }
        @keyframes borderGlow {
          0%, 100% { border-color: rgba(99,102,241,0.3); box-shadow: 0 0 0 0 rgba(99,102,241,0); }
          50%      { border-color: rgba(99,102,241,0.7); box-shadow: 0 0 20px rgba(99,102,241,0.2); }
        }
        @keyframes logoSpin {
          from { transform: rotateY(0deg); }
          to   { transform: rotateY(360deg); }
        }
        @keyframes typingDot {
          0%, 80%, 100% { transform: scale(0); opacity: 0; }
          40%           { transform: scale(1); opacity: 1; }
        }
        .input-field {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.10);
          border-radius: 0.75rem;
          color: #e2e8f0;
          padding: 0.75rem 1rem 0.75rem 2.75rem;
          width: 100%;
          transition: border-color 0.3s, box-shadow 0.3s, background 0.3s;
          outline: none;
          font-size: 0.9rem;
        }
        .input-field:focus {
          border-color: rgba(99,102,241,0.7);
          box-shadow: 0 0 0 4px rgba(99,102,241,0.12), inset 0 1px 0 rgba(255,255,255,0.05);
          background: rgba(99,102,241,0.06);
        }
        .input-field::placeholder { color: #475569; }
        .submit-btn {
          width: 100%;
          padding: 0.85rem;
          border-radius: 0.75rem;
          font-weight: 700;
          font-size: 0.95rem;
          letter-spacing: 0.03em;
          border: none;
          cursor: pointer;
          position: relative;
          overflow: hidden;
          transition: transform 0.2s, box-shadow 0.2s;
          background: linear-gradient(135deg, #6366f1 0%, #4f46e5 50%, #7c3aed 100%);
          color: white;
        }
        .submit-btn:not(:disabled):hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 30px rgba(99,102,241,0.5);
        }
        .submit-btn:not(:disabled):active { transform: translateY(0); }
        .submit-btn:disabled { opacity: 0.7; cursor: not-allowed; }
        .submit-btn .shine {
          position: absolute;
          top: 0; bottom: 0;
          width: 60px;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent);
          animation: shine 2.5s ease-in-out infinite;
          pointer-events: none;
        }
        .label-float {
          display: block;
          font-size: 0.78rem;
          font-weight: 600;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          margin-bottom: 0.4rem;
          transition: color 0.3s;
        }
      `}</style>

      <div
        className="min-h-screen flex items-center justify-center relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #050510 0%, #0d0d1f 40%, #0f0f23 70%, #130a2a 100%)' }}
      >
        {/* ── Animated gradient orbs ── */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div style={{
            position:'absolute', top:'-20%', left:'-15%',
            width:'600px', height:'600px', borderRadius:'50%',
            background:'radial-gradient(circle, rgba(99,102,241,0.18) 0%, transparent 70%)',
            animation:'orb1 12s ease-in-out infinite',
          }} />
          <div style={{
            position:'absolute', bottom:'-20%', right:'-10%',
            width:'700px', height:'700px', borderRadius:'50%',
            background:'radial-gradient(circle, rgba(168,85,247,0.14) 0%, transparent 70%)',
            animation:'orb2 15s ease-in-out infinite',
          }} />
          <div style={{
            position:'absolute', top:'40%', left:'40%',
            width:'400px', height:'400px', borderRadius:'50%',
            background:'radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)',
            animation:'orb3 10s ease-in-out infinite',
          }} />

          {/* Grid overlay */}
          <div style={{
            position:'absolute', inset:0,
            backgroundImage:`
              linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px),
              linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)
            `,
            backgroundSize:'60px 60px',
          }} />

          {/* Scanline */}
          <div style={{
            position:'absolute', left:0, right:0, height:'2px',
            background:'linear-gradient(90deg, transparent, rgba(99,102,241,0.4), transparent)',
            animation:'scanline 8s linear infinite',
          }} />

          {/* Floating particles */}
          {particles.map(p => (
            <div key={p.id} style={{
              position:'absolute',
              width: p.size + 'px', height: p.size + 'px',
              borderRadius:'50%',
              background: p.id % 3 === 0 ? '#6366f1' : p.id % 3 === 1 ? '#a855f7' : '#3b82f6',
              left: p.x + '%', top: p.y + '%',
              opacity: p.opacity,
              animation: `floatUp ${p.duration}s ease-in-out infinite`,
              animationDelay: p.delay + 's',
            }} />
          ))}
        </div>

        {/* ── Book shelf at bottom ── */}
        <div className="absolute bottom-0 left-0 right-0 pointer-events-none" style={{ height:'140px' }}>
          <div style={{
            position:'absolute', bottom:0, left:0, right:0, height:'12px',
            background:'linear-gradient(90deg, #1e1b4b, #1a1a3e, #1e1b4b)',
            boxShadow:'0 -2px 20px rgba(99,102,241,0.3)',
          }} />
          {bookSpines.map((s, i) => <BookSpine key={i} {...s} />)}
          {/* Shelf reflection */}
          <div style={{
            position:'absolute', bottom:0, left:0, right:0, height:'60px',
            background:'linear-gradient(180deg, transparent, rgba(0,0,0,0.5))',
          }} />
        </div>

        {/* ── Main card ── */}
        <div
          className="relative z-10 w-full mx-4"
          style={{
            maxWidth:'440px',
            animation: mounted ? 'cardIn 0.7s cubic-bezier(0.34,1.56,0.64,1) forwards' : 'none',
            opacity: mounted ? undefined : 0,
          }}
        >
          {/* Glow behind card */}
          <div style={{
            position:'absolute', inset:'-20px',
            background:'radial-gradient(ellipse, rgba(99,102,241,0.2), transparent 70%)',
            borderRadius:'2rem',
            filter:'blur(20px)',
          }} />

          <div style={{
            background:'linear-gradient(135deg, rgba(26,26,50,0.95) 0%, rgba(15,15,35,0.98) 100%)',
            border:'1px solid rgba(99,102,241,0.25)',
            borderRadius:'1.5rem',
            padding:'2.5rem',
            backdropFilter:'blur(24px)',
            boxShadow:'0 32px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)',
            animation:'borderGlow 4s ease-in-out infinite',
            position:'relative',
            overflow:'hidden',
          }}>

            {/* Card inner top-right glow */}
            <div style={{
              position:'absolute', top:0, right:0,
              width:'200px', height:'200px',
              background:'radial-gradient(circle, rgba(168,85,247,0.12), transparent)',
              pointerEvents:'none',
            }} />

            {/* ── Logo ── */}
            <div className="text-center mb-8">
              <div style={{ perspective:'400px' }} className="inline-block mb-5">
                <div
                  style={{
                    width:'72px', height:'72px',
                    background:'linear-gradient(135deg, #6366f1 0%, #4f46e5 50%, #7c3aed 100%)',
                    borderRadius:'1.25rem',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    boxShadow:'0 0 30px rgba(99,102,241,0.5), 0 0 60px rgba(99,102,241,0.2)',
                    margin:'0 auto',
                    transition:'transform 0.4s',
                    cursor:'default',
                    position:'relative',
                    overflow:'hidden',
                  }}
                  onMouseEnter={e => e.currentTarget.style.animation='logoSpin 0.6s ease forwards'}
                  onMouseLeave={e => e.currentTarget.style.animation=''}
                >
                  <div style={{
                    position:'absolute', inset:0,
                    background:'linear-gradient(135deg, rgba(255,255,255,0.15), transparent)',
                    borderRadius:'1.25rem',
                  }} />
                  <BookOpen size={32} color="white" />
                </div>
              </div>

              <h1 style={{
                fontSize:'2rem', fontWeight:800,
                background:'linear-gradient(135deg, #fff 0%, #a5b4fc 50%, #c084fc 100%)',
                WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
                letterSpacing:'-0.02em', marginBottom:'0.25rem',
              }}>
                LibraryOS
              </h1>
              <p style={{ color:'#64748b', fontSize:'0.85rem', letterSpacing:'0.05em', textTransform:'uppercase', fontWeight:600 }}>
                Management System
              </p>

              {/* Divider */}
              <div style={{
                height:'1px', marginTop:'1.5rem',
                background:'linear-gradient(90deg, transparent, rgba(99,102,241,0.5), transparent)',
              }} />
            </div>

            {/* ── Form ── */}
            <form onSubmit={submit} className="space-y-5">

              {/* Email */}
              <div>
                <label
                  className="label-float"
                  style={{ color: focused === 'email' ? '#a5b4fc' : '#64748b' }}
                >
                  Email Address
                </label>
                <div style={{ position:'relative' }}>
                  <Mail
                    size={16}
                    style={{
                      position:'absolute', left:'0.85rem', top:'50%',
                      transform:'translateY(-50%)',
                      color: focused === 'email' ? '#818cf8' : '#475569',
                      transition:'color 0.3s',
                    }}
                  />
                  <input
                    name="email" type="email" required
                    value={form.email} onChange={handle}
                    placeholder="admin@library.com"
                    className="input-field"
                    onFocus={() => setFocused('email')}
                    onBlur={() => setFocused('')}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  className="label-float"
                  style={{ color: focused === 'password' ? '#a5b4fc' : '#64748b' }}
                >
                  Password
                </label>
                <div style={{ position:'relative' }}>
                  <Lock
                    size={16}
                    style={{
                      position:'absolute', left:'0.85rem', top:'50%',
                      transform:'translateY(-50%)',
                      color: focused === 'password' ? '#818cf8' : '#475569',
                      transition:'color 0.3s',
                    }}
                  />
                  <input
                    name="password" type={show ? 'text' : 'password'} required
                    value={form.password} onChange={handle}
                    placeholder="••••••••"
                    className="input-field"
                    style={{ paddingRight:'2.75rem' }}
                    onFocus={() => setFocused('password')}
                    onBlur={() => setFocused('')}
                  />
                  <button
                    type="button"
                    onClick={() => setShow(!show)}
                    style={{
                      position:'absolute', right:'0.85rem', top:'50%',
                      transform:'translateY(-50%)',
                      color:'#475569', background:'none', border:'none',
                      cursor:'pointer', transition:'color 0.2s',
                      display:'flex', alignItems:'center',
                    }}
                    onMouseEnter={e => e.currentTarget.style.color='#a5b4fc'}
                    onMouseLeave={e => e.currentTarget.style.color='#475569'}
                  >
                    {show ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <div style={{ paddingTop:'0.5rem' }}>
                <button type="submit" disabled={loading} className="submit-btn">
                  <span className="shine" />
                  <span style={{ position:'relative', display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem' }}>
                    {loading ? (
                      <>
                        <Loader2 size={18} style={{ animation:'spin 1s linear infinite' }} />
                        <span>Authenticating</span>
                        <span style={{ display:'flex', gap:'3px' }}>
                          {[0,1,2].map(i => (
                            <span key={i} style={{
                              width:'4px', height:'4px', background:'white', borderRadius:'50%',
                              animation:`typingDot 1.2s ease-in-out infinite`,
                              animationDelay:`${i * 0.2}s`,
                            }} />
                          ))}
                        </span>
                      </>
                    ) : (
                      <>
                        <span>Sign In to Dashboard</span>
                        <ArrowRight size={17} style={{ transition:'transform 0.2s' }} />
                      </>
                    )}
                  </span>
                </button>
              </div>
            </form>

            {/* ── Footer ── */}
            <div style={{ marginTop:'1.75rem', textAlign:'center' }}>
              <div style={{
                display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem',
                marginBottom:'0.75rem',
              }}>
                {['admin', 'librarian', 'student'].map(role => (
                  <span key={role} style={{
                    padding:'0.2rem 0.6rem',
                    background:'rgba(99,102,241,0.1)',
                    border:'1px solid rgba(99,102,241,0.2)',
                    borderRadius:'999px',
                    fontSize:'0.65rem',
                    color:'#818cf8',
                    fontWeight:600,
                    textTransform:'uppercase',
                    letterSpacing:'0.06em',
                  }}>
                    {role}
                  </span>
                ))}
              </div>
              <p style={{ color:'#1e293b', fontSize:'0.75rem' }}>
                LibraryOS © 2026 · All rights reserved
              </p>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}
