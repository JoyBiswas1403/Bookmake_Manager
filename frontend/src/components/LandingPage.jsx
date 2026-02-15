import { useState, useEffect, useRef } from 'react';
import { Bookmark, Sparkles, ArrowRight, Zap, Shield, Search } from 'lucide-react';

/**
 * Landing Page — "Curate Everything"
 * Cinematic dark hero with 3D perspective grid, parallax floating card, and launch transition.
 */
export default function LandingPage({ onLaunch }) {
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [launched, setLaunched] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {
        function handleMouseMove(e) {
            const cx = window.innerWidth / 2;
            const cy = window.innerHeight / 2;
            setMousePos({
                x: ((e.clientX - cx) / cx) * 10,  // max ±10 degrees
                y: ((e.clientY - cy) / cy) * -10,
            });
        }
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    function handleLaunch() {
        setLaunched(true);
        setTimeout(onLaunch, 600);
    }

    return (
        <div
            ref={containerRef}
            className={`fixed inset-0 flex flex-col items-center justify-center overflow-hidden transition-all duration-700
        ${launched ? 'opacity-0 scale-105' : 'opacity-100 scale-100'}`}
            style={{ background: '#050505' }}
        >
            {/* Perspective Grid Floor */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ perspective: '500px' }}>
                <div
                    className="absolute w-[200%] h-[200%] left-[-50%] opacity-[0.06]"
                    style={{
                        backgroundImage: `
              linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)
            `,
                        backgroundSize: '60px 60px',
                        transform: 'perspective(500px) rotateX(60deg)',
                        transformOrigin: 'center top',
                        animation: 'grid-flow 4s linear infinite',
                        top: '40%',
                    }}
                />
            </div>

            {/* Spotlight gradient following mouse */}
            <div
                className="absolute inset-0 pointer-events-none transition-opacity duration-300"
                style={{
                    background: `radial-gradient(600px circle at ${50 + mousePos.x * 3}% ${50 + mousePos.y * -3}%, rgba(99,102,241,0.08), transparent 60%)`,
                }}
            />

            {/* Content */}
            <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-3xl">
                {/* Badge */}
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-xs text-[#A1A1AA] mb-8 animate-fade-in">
                    <Sparkles size={14} className="text-indigo-400" />
                    <span>Your Personal Bookmark OS</span>
                </div>

                {/* Headline */}
                <h1
                    className="text-headline text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-[#E4E4E7] mb-6 leading-[0.9] animate-fade-in"
                    style={{ animationDelay: '0.1s', animationFillMode: 'both' }}
                >
                    Curate<br />
                    <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 text-transparent bg-clip-text">
                        Everything.
                    </span>
                </h1>

                {/* Subheading */}
                <p
                    className="text-[#A1A1AA] text-base sm:text-lg max-w-lg mb-10 leading-relaxed animate-fade-in"
                    style={{ animationDelay: '0.2s', animationFillMode: 'both' }}
                >
                    A bookmark manager that feels like an operating system. <br className="hidden sm:block" />
                    Fast. Beautiful. Keyboard-first.
                </p>

                {/* CTA Button */}
                <button
                    onClick={handleLaunch}
                    className="group relative flex items-center gap-3 px-8 py-4 rounded-2xl text-white font-semibold text-lg
            bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-[length:200%_100%]
            hover:shadow-[0_0_40px_rgba(99,102,241,0.3)] transition-all duration-300
            shimmer-btn btn-press cursor-pointer animate-fade-in"
                    style={{ animationDelay: '0.35s', animationFillMode: 'both' }}
                >
                    <Zap size={20} />
                    Launch App
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>

                {/* Keyboard hint */}
                <p
                    className="text-[#52525B] text-xs mt-4 animate-fade-in"
                    style={{ animationDelay: '0.45s', animationFillMode: 'both' }}
                >
                    Press <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-[#A1A1AA] text-[10px] font-mono">Enter</kbd> to launch
                </p>
            </div>

            {/* 3D Floating Card Preview */}
            <div
                className="absolute bottom-[-30px] sm:bottom-[-10px] w-[90%] max-w-2xl pointer-events-none animate-fade-in"
                style={{
                    animationDelay: '0.5s',
                    animationFillMode: 'both',
                    transform: `perspective(1000px) rotateX(${mousePos.y * 0.5}deg) rotateY(${mousePos.x * 0.3}deg)`,
                    transition: 'transform 0.3s ease-out',
                }}
            >
                <div className="glass rounded-2xl p-5 shadow-2xl">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="flex gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-red-400/60" />
                            <div className="w-3 h-3 rounded-full bg-yellow-400/60" />
                            <div className="w-3 h-3 rounded-full bg-green-400/60" />
                        </div>
                        <div className="flex-1 flex items-center gap-2 px-3 py-1 rounded-lg bg-white/5 border border-white/5">
                            <Search size={12} className="text-[#52525B]" />
                            <span className="text-[#52525B] text-xs">Search bookmarks...</span>
                        </div>
                    </div>
                    {/* Fake bookmark rows */}
                    {[
                        { title: 'React Documentation', url: 'react.dev', tag: 'react' },
                        { title: 'Tailwind CSS', url: 'tailwindcss.com', tag: 'css' },
                        { title: 'GitHub', url: 'github.com', tag: 'dev' },
                    ].map((item, i) => (
                        <div key={i} className="flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 bg-white/[0.02]">
                            <Bookmark size={14} className="text-indigo-400/60" />
                            <span className="text-sm text-[#E4E4E7]">{item.title}</span>
                            <span className="ml-auto url-mono text-[#52525B]">{item.url}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400">{item.tag}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Features strip at bottom */}
            <div
                className="absolute bottom-6 sm:bottom-10 flex items-center gap-6 sm:gap-10 text-xs text-[#52525B] animate-fade-in"
                style={{ animationDelay: '0.6s', animationFillMode: 'both' }}
            >
                {[
                    { icon: <Zap size={14} />, text: 'Instant Search' },
                    { icon: <Shield size={14} />, text: 'Local Storage' },
                    { icon: <Sparkles size={14} />, text: 'Tag System' },
                ].map((f, i) => (
                    <div key={i} className="flex items-center gap-1.5">
                        {f.icon}
                        <span>{f.text}</span>
                    </div>
                ))}
            </div>

            {/* Enter key listener */}
            <EnterListener onPress={handleLaunch} />
        </div>
    );
}

function EnterListener({ onPress }) {
    useEffect(() => {
        function handler(e) {
            if (e.key === 'Enter') onPress();
        }
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [onPress]);
    return null;
}
