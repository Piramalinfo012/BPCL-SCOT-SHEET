import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useNavigate } from 'react-router-dom';
import logo from '../Assets/PPPl Logo copy.png';

const LoginPage: React.FC = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const { login, loading } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!username || !password) {
            setError("Please enter both username and password");
            return;
        }
        setError('');
        const success = await login(username, password);
        if (success) {
            navigate('/');
        } else {
            setError("Invalid credentials. Please check your username and password.");
        }
    };

    return (
        <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center p-4 relative overflow-hidden">
            <style>{`
                @keyframes lp-blob {
                    0%, 100% { transform: translate(0px, 0px) scale(1); }
                    33% { transform: translate(30px, -40px) scale(1.15); }
                    66% { transform: translate(-25px, 25px) scale(0.9); }
                }
                @keyframes lp-float {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-8px); }
                }
                @keyframes lp-shine {
                    0% { transform: translateX(-150%) skewX(-20deg); }
                    100% { transform: translateX(250%) skewX(-20deg); }
                }
                @keyframes lp-shimmer {
                    0%, 100% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                }
                .lp-blob-1 { animation: lp-blob 9s ease-in-out infinite; }
                .lp-blob-2 { animation: lp-blob 11s ease-in-out infinite reverse; }
                .lp-blob-3 { animation: lp-blob 13s ease-in-out infinite; }
                .lp-float { animation: lp-float 4s ease-in-out infinite; }
                .lp-shine::after {
                    content: '';
                    position: absolute;
                    top: 0; left: 0; height: 100%; width: 40%;
                    background: linear-gradient(120deg, transparent, rgba(255,255,255,0.45), transparent);
                    animation: lp-shine 3.2s ease-in-out infinite;
                }
                .lp-grid {
                    background-image: linear-gradient(rgba(212,175,55,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(212,175,55,0.06) 1px, transparent 1px);
                    background-size: 42px 42px;
                }
                .lp-gold-text {
                    background: linear-gradient(90deg, #b8860b, #f4d675, #d4af37, #f9e79f, #b8860b);
                    background-size: 300% 300%;
                    -webkit-background-clip: text;
                    background-clip: text;
                    color: transparent;
                    animation: lp-shimmer 6s ease-in-out infinite;
                }
                .lp-sheen::before {
                    content: '';
                    position: absolute;
                    top: -60%;
                    left: -60%;
                    width: 45%;
                    height: 220%;
                    background: linear-gradient(120deg, transparent, rgba(255, 221, 150, 0.07), transparent);
                    transform: rotate(20deg);
                    animation: lp-shine 6.5s ease-in-out infinite;
                    pointer-events: none;
                }
            `}</style>

            <button
                type="button"
                onClick={toggleTheme}
                className="theme-toggle-btn absolute top-4 right-4 sm:top-6 sm:right-6 z-20 p-2.5 rounded-full bg-[#141414] border border-amber-400/20 text-amber-400 hover:text-amber-300 shadow-lg"
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
                <i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i>
            </button>

            {/* Animated background accents */}
            <div className="absolute inset-0 lp-grid"></div>
            <div className="absolute top-[-15%] left-[-10%] w-[55%] h-[55%] bg-amber-500/10 blur-[140px] rounded-full lp-blob-1"></div>
            <div className="absolute bottom-[-20%] right-[-10%] w-[55%] h-[55%] bg-yellow-600/[0.06] blur-[140px] rounded-full lp-blob-2"></div>
            <div className="absolute top-[30%] right-[15%] w-[30%] h-[30%] bg-amber-300/[0.06] blur-[120px] rounded-full lp-blob-3"></div>

            <div className="relative z-10 w-full max-w-md rounded-[2.5rem] p-px bg-linear-to-br from-amber-400/40 via-yellow-500/15 to-amber-500/40 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.85)] scale-100 hover:scale-[1.01] transition-transform duration-500">
            <div className="lp-sheen relative overflow-hidden bg-[#141414] backdrop-blur-xl p-6 sm:p-10 rounded-[2.4rem] border border-amber-400/10">
                <div className="text-center mb-6">
                    <div className="relative inline-block mb-4 lp-float">
                        <div className="absolute inset-0 bg-linear-to-br from-amber-400/20 via-yellow-500/10 to-amber-300/20 blur-2xl rounded-full scale-[1.8]"></div>
                        <div className="relative z-10 p-1 rounded-full bg-linear-to-br from-amber-300 via-yellow-500 to-amber-600 shadow-lg shadow-amber-500/30">
                            <img src={logo} alt="Logo" className="h-16 w-16 rounded-full bg-white object-contain p-1.5" />
                        </div>
                    </div>
                    <h1 className="text-3xl font-black tracking-tight leading-none mb-1.5 lp-gold-text">
                        BPCL SCOT<span> SHEET</span>
                    </h1>
                    <p className="text-slate-400 font-medium text-xs">Sign in to access your dashboard</p>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-950/40 border-l-4 border-red-500 rounded-r-xl flex items-center space-x-3 text-red-400 text-[10px] font-black uppercase tracking-wider animate-in slide-in-from-top-2">
                        <i className="fa-solid fa-triangle-exclamation text-sm"></i>
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 px-1">
                    <div className="group">
                        <label className="block text-[10px] font-black text-amber-200/70 uppercase tracking-widest mb-1.5 px-1">Username</label>
                        <div className="relative group/input h-12">
                            <input
                                type="text"
                                className="w-full h-full pl-11 pr-4 bg-[#1c1c1c] border-2 border-amber-400/20 rounded-xl focus:border-amber-400 focus:bg-[#1c1c1c] focus:shadow-[0_0_0_4px_rgba(212,175,55,0.15)] outline-none font-bold text-amber-50 transition-all placeholder:text-slate-500 shadow-inner text-sm"
                                placeholder="Enter your username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                            />
                            <div className="absolute left-3.5 inset-y-0 flex items-center justify-center w-6 text-amber-500/50 group-focus-within/input:text-amber-400 transition-colors duration-300">
                                <i className="fa-solid fa-user-circle text-base"></i>
                            </div>
                        </div>
                    </div>

                    <div className="group">
                        <label className="block text-[10px] font-black text-amber-200/70 uppercase tracking-widest mb-1.5 px-1">Password</label>
                        <div className="relative group/input h-12">
                            <input
                                type={showPassword ? "text" : "password"}
                                className="w-full h-full pl-11 pr-12 bg-[#1c1c1c] border-2 border-amber-400/20 rounded-xl focus:border-amber-400 focus:bg-[#1c1c1c] focus:shadow-[0_0_0_4px_rgba(212,175,55,0.15)] outline-none font-bold text-amber-50 transition-all placeholder:text-slate-500 shadow-inner text-sm"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <div className="absolute left-3.5 inset-y-0 flex items-center justify-center w-6 text-amber-500/50 group-focus-within/input:text-amber-400 transition-colors duration-300">
                                <i className="fa-solid fa-shield-halved text-base"></i>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-2 inset-y-0 w-10 flex items-center justify-center text-amber-500/50 hover:text-amber-400 transition-all focus:outline-none px-1"
                            >
                                <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-base`}></i>
                            </button>
                        </div>
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full py-4 rounded-xl text-[#1c1408] font-black uppercase tracking-[0.2em] text-[11px] shadow-lg transition-all relative overflow-hidden group shadow-[0_6px_0_0_rgba(146,110,17,1)] active:shadow-none active:translate-y-[4px] ${loading
                                ? 'bg-amber-300/60 shadow-none cursor-wait translate-y-[4px]'
                                : 'bg-linear-to-r from-amber-300 via-yellow-400 to-amber-500 hover:from-amber-200 hover:to-amber-400 lp-shine'
                                }`}
                        >
                            {loading ? (
                                <span className="flex items-center justify-center space-x-2 relative z-10">
                                    <i className="fa-solid fa-spinner fa-spin"></i>
                                    <span>Verifying...</span>
                                </span>
                            ) : (
                                <span className="flex items-center justify-center space-x-2 relative z-10">
                                    <span>Sign In Access</span>
                                    <i className="fa-solid fa-arrow-right-long text-[10px]"></i>
                                </span>
                            )}
                        </button>
                    </div>
                </form>

                <div className="mt-8 pt-6 border-t border-amber-400/10 text-center">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                        Developed By <span className="text-amber-400 font-black">Deepak Sahu</span>
                    </p>
                </div>
            </div>
            </div>
        </div>
    );
};

export default LoginPage;
