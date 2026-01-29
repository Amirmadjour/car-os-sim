"use client";

import { useState, useEffect } from 'react';
import { 
  Navigation2, 
  Battery, 
  Settings, 
  Play, 
  SkipBack, 
  SkipForward,
  Car,
  Zap,
  Phone,
  LayoutGrid,
  ChevronUp,
  Snowflake,
  Volume2
} from 'lucide-react';
import { motion } from 'framer-motion';
import GameScene from './GameScene';

export default function CarDashboardSimulator() {
  const [speed, setSpeed] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      // Poll real-time speed from 3D Physics Engine
      if ((window as any).carSpeed !== undefined) {
        setSpeed((window as any).carSpeed);
      }
    }, 50);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-screen h-screen relative bg-black flex flex-col items-center justify-end overflow-hidden">
      
      {/* 1. THE VIEW (The windshield / World) */}
      <div className="absolute inset-0 z-0">
        <GameScene />
      </div>

      {/* Vignette for realism */}
      <div className="absolute inset-0 z-10 pointer-events-none shadow-[inset_0_0_200px_rgba(0,0,0,1)]" />

      {/* 2. THE DASHBOARD (The physical console sticking up at the bottom) */}
      <div className="tesla-dashboard-physical z-20 flex flex-col">
        
        {/* Screen Content */}
        <div className="flex-1 flex overflow-hidden relative">
          
          {/* HUD Overlay on Dashboard Screen */}
          <div className="relative z-10 w-full h-full flex pointer-events-none p-8">
            {/* Left HUD: Critical Data */}
            <section className="w-[35%] flex flex-col items-start bg-gradient-to-r from-black/20 to-transparent">
               <div className="flex flex-col mb-8">
                  <span className="text-8xl font-black tracking-tighter tabular-nums text-white drop-shadow-2xl">{speed}</span>
                  <span className="text-blue-500 font-black uppercase tracking-[0.4em] text-sm ml-2">MPH</span>
               </div>

               <div className="flex items-center gap-4 bg-black/60 backdrop-blur-2xl px-6 py-4 rounded-3xl border border-white/5 pointer-events-auto">
                  <span className="text-2xl font-bold text-blue-500">D</span>
                  <div className="w-px h-8 bg-white/10" />
                  <div className="flex items-center gap-2 text-green-500">
                    <Battery className="w-6 h-6 fill-current" />
                    <span className="text-xl font-bold">84%</span>
                  </div>
               </div>
            </section>

            {/* Right HUD: Navigation Window */}
            <section className="ml-auto w-[40%] flex flex-col items-end">
               <div className="bg-white/[0.03] backdrop-blur-3xl rounded-[2.5rem] p-6 border border-white/5 w-full pointer-events-auto shadow-22xl">
                  <div className="flex items-center gap-6">
                     <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/30">
                        <Navigation2 className="w-10 h-10 text-white rotate-45" />
                     </div>
                     <div className="flex-1">
                        <div className="text-2xl font-bold text-white tracking-tight">Sunset Blvd</div>
                        <div className="text-slate-500 text-xs font-black uppercase tracking-widest">Route Active</div>
                     </div>
                  </div>
                  
                  <div className="mt-6 flex justify-between items-end">
                     <div>
                        <div className="text-3xl font-black text-white italic">1.2 <span className="text-sm font-normal text-slate-500 uppercase not-italic">mi</span></div>
                        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">To Destination</div>
                     </div>
                     <div className="text-right">
                        <div className="text-3xl font-black text-blue-500 italic">4 <span className="text-sm font-normal text-slate-500 uppercase not-italic">min</span></div>
                        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Travel Time</div>
                     </div>
                  </div>
               </div>
            </section>
          </div>
        </div>

        {/* Physical Control Bar (Bottom of Dashboard) */}
        <footer className="h-20 bg-black border-t border-white/5 flex items-center justify-between px-12 relative z-50">
          <div className="flex items-center gap-10">
            <Car className="w-6 h-6 text-slate-500 hover:text-white cursor-pointer transition-colors" />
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
