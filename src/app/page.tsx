"use client";

import { useState, useEffect } from 'react';
import {
  Navigation2,
  Battery,
  ChevronUp,
  Snowflake,
  Volume2,
  Play,
  Pause,
  RotateCcw,
  Car as CarIcon,
  Phone
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import GameScene, { CarType } from './GameScene';

export default function CarDashboardSimulator() {
  const [speed, setSpeed] = useState(0);
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'paused'>('menu');
  const [selectedCar, setSelectedCar] = useState<CarType>('sedan');
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      if (gameState === 'playing' && (window as any).carSpeed !== undefined) {
        setSpeed((window as any).carSpeed);
      }
    }, 50);
    return () => clearInterval(timer);
  }, [gameState]);

  const cars: { id: CarType; name: string; preview: string; stats: string }[] = [
    { id: 'sedan', name: 'Standard Sedan', preview: '/previews/sedan.png', stats: 'Balanced & Smooth' },
    { id: 'sedan-sports' as any, name: 'Sports Sedan', preview: '/previews/sedan-sports.png', stats: 'Fast & Aggressive' },
    { id: 'suv', name: 'SUV Luxury', preview: '/previews/suv.png', stats: 'Stable & Powerful' },
    { id: 'truck', name: 'Heavy Truck', preview: '/previews/truck.png', stats: 'Unstoppable Force' },
  ];

  return (
    <div className="w-screen h-screen relative bg-black flex flex-col items-center justify-end overflow-hidden font-sans">

      {/* 1. THE VIEW (The windshield / World) */}
      <div className="absolute inset-0 z-0">
        <GameScene carType={selectedCar} isPaused={gameState !== 'playing'} />
      </div>

      {/* Vignette for realism */}
      <div className="absolute inset-0 z-10 pointer-events-none shadow-[inset_0_0_200px_rgba(0,0,0,1)]" />

      {/* 2. MENU OVERLAY */}
      <AnimatePresence>
        {gameState === 'menu' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[100] bg-black/80 backdrop-blur-xl flex flex-col items-center justify-center p-10"
          >
            <motion.h1
              initial={{ y: -20 }}
              animate={{ y: 0 }}
              className="text-6xl font-black text-white mb-12 italic tracking-tighter"
            >
              CHOOSE YOUR <span className="text-blue-500">RIDE</span>
            </motion.h1>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
              {cars.map((car) => (
                <motion.div
                  key={car.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedCar(car.id)}
                  className={`p-8 rounded-[3rem] border-2 cursor-pointer transition-all duration-300 flex flex-col items-center gap-4 ${selectedCar === car.id
                      ? 'bg-blue-600 border-blue-400 shadow-[0_0_50px_rgba(37,99,235,0.4)]'
                      : 'bg-white/5 border-white/10 hover:bg-white/10'
                    }`}
                >
                  <img src={car.preview} alt={car.name} className="w-40 h-40 object-contain drop-shadow-2xl" />
                  <div className="text-center">
                    <h3 className="text-2xl font-bold text-white uppercase tracking-tight leading-tight">{car.name}</h3>
                    <p className={`text-sm font-medium ${selectedCar === car.id ? 'text-blue-100' : 'text-slate-500'}`}>{car.stats}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.button
              whileHover={{ scale: 1.1, backgroundColor: '#2563eb' }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setGameState('playing')}
              className="px-16 py-6 bg-blue-600 text-white rounded-full text-2xl font-black flex items-center gap-4 shadow-xl shadow-blue-600/30"
            >
              <Play className="fill-current" /> START ENGINE
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. THE DASHBOARD (The physical console sticking up at the bottom) */}
      <div className="tesla-dashboard-physical z-20 flex flex-col relative">

        {/* Screen Content */}
        <div className="flex-1 flex overflow-hidden relative">

          <AnimatePresence>
            {gameState === 'paused' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-[110] bg-black/60 backdrop-blur-md flex flex-col items-center justify-center gap-8 pointer-events-auto"
              >
                <h2 className="text-4xl font-black text-white italic">GAME PAUSED</h2>
                <div className="flex gap-4">
                  <button
                    onClick={() => setGameState('playing')}
                    className="p-6 bg-blue-600 rounded-3xl text-white font-bold flex items-center gap-3"
                  >
                    <Play fill="white" /> RESUME
                  </button>
                  <button
                    onClick={() => setGameState('menu')}
                    className="p-6 bg-white/10 rounded-3xl text-white font-bold flex items-center gap-3 border border-white/10"
                  >
                    <RotateCcw /> MENU
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative z-10 w-full h-full flex pointer-events-none p-8">
            {/* Left HUD */}
            <section className="w-[35%] flex flex-col items-start bg-gradient-to-r from-black/20 to-transparent">
              <div className="flex flex-col mb-8">
                <span className="text-8xl font-black tracking-tighter tabular-nums text-white drop-shadow-2xl">{speed}</span>
                <span className="text-blue-500 font-black uppercase tracking-[0.4em] text-sm ml-2">MPH</span>
              </div>

              <div className="flex items-center gap-4 bg-black/60 backdrop-blur-2xl px-6 py-4 rounded-3xl border border-white/5 pointer-events-auto">
                <button
                  onClick={() => setGameState(gameState === 'playing' ? 'paused' : 'playing')}
                  className="flex items-center gap-3 text-white font-bold"
                >
                  {gameState === 'playing' ? <Pause fill="white" className="w-6 h-6" /> : <Play fill="white" className="w-6 h-6" />}
                  <span className="text-xl">{gameState === 'playing' ? 'D' : 'P'}</span>
                </button>
                <div className="w-px h-8 bg-white/10" />
                <div className="flex items-center gap-2 text-green-500">
                  <Battery className="w-6 h-6 fill-current" />
                  <span className="text-xl font-bold">84%</span>
                </div>
              </div>
            </section>

            {/* Right HUD: Navigation */}
            <section className="ml-auto w-[40%] flex flex-col items-end">
              <div className="bg-white/[0.03] backdrop-blur-3xl rounded-[2.5rem] p-6 border border-white/5 w-full pointer-events-auto shadow-2xl">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/30">
                    <Navigation2 className="w-10 h-10 text-white rotate-45" />
                  </div>
                  <div className="flex-1">
                    <div className="text-2xl font-bold text-white tracking-tight">Village Road</div>
                    <div className="text-slate-500 text-xs font-black uppercase tracking-widest">Cruising Active</div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Physical Control Bar */}
        <footer className="h-20 bg-black border-t border-white/5 flex items-center justify-between px-12 relative z-50">
          <div className="flex items-center gap-10">
            <CarIcon
              onClick={() => {
                if (gameState === 'playing') setGameState('paused');
                else setGameState('menu');
              }}
              className="w-6 h-6 text-slate-500 hover:text-blue-500 cursor-pointer transition-colors"
            />
            <div className="grid grid-cols-2 gap-[4px] cursor-pointer group">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="w-2.5 h-2.5 rounded-[2px] bg-slate-600 group-hover:bg-white transition-colors" />
              ))}
            </div>
            <Phone className="w-6 h-6 text-slate-500 hover:text-white cursor-pointer" />
          </div>

          <div className="flex items-center gap-10">
            <Volume2 className="w-6 h-6 text-slate-400" />
            <div className="flex items-center gap-6 bg-white/5 px-8 py-2 rounded-2xl border border-white/5">
              <span className="text-slate-600 font-bold">-</span>
              <span className="text-2xl font-black tabular-nums">72°</span>
              <span className="text-slate-600 font-bold">+</span>
            </div>
            <Snowflake className="w-6 h-6 text-blue-500" />
          </div>

          <div className="flex items-center gap-10">
            <div className="text-lg font-bold tabular-nums text-slate-300">
              {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
            <ChevronUp className="w-7 h-7 text-slate-800" />
          </div>
        </footer>
      </div>
    </div>
  );
}
