"use client";

import { useState, useEffect } from 'react';
import { 
  Navigation2, 
  Battery, 
  Wind, 
  Music, 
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

export default function TeslaDashboard() {
  const [speed, setSpeed] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    const speedTimer = setInterval(() => {
      setSpeed(prev => {
        if (prev < 65) return prev + Math.floor(Math.random() * 2);
        return prev + (Math.random() > 0.5 ? 1 : -1);
      });
    }, 1000);
    return () => {
      clearInterval(timer);
      clearInterval(speedTimer);
    };
  }, []);

  return (
    <div className="tesla-screen flex flex-col">
      {/* Main Tesla Split Layout */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Side: Vehicle Visualization (Tesla Style) */}
        <section className="w-[40%] bg-gradient-to-b from-[#0f0f0f] to-[#050505] p-8 flex flex-col border-r border-white/5 relative">
          
          {/* Top Info Bar */}
          <div className="flex justify-between items-start mb-12">
             <div className="flex flex-col">
               <span className="text-6xl font-black tracking-tighter tabular-nums">{speed}</span>
               <span className="text-slate-500 font-bold uppercase tracking-widest text-xs">MPH</span>
             </div>
             <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-xl border border-white/10">
                <span className="text-lg font-bold">P</span>
                <span className="text-lg font-bold text-slate-600">R</span>
                <span className="text-lg font-bold text-slate-600">N</span>
                <span className="text-lg font-bold text-slate-600">D</span>
             </div>
          </div>

          {/* Car Visualization Placeholder */}
          <div className="flex-1 flex flex-col items-center justify-center relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(61,90,254,0.05)_0%,transparent_70%)]" />
              <Car className="w-64 h-64 text-slate-800 opacity-40 mb-8" />
              
              {/* Lane Markers */}
              <div className="absolute bottom-20 flex gap-32">
                 <div className="w-1 h-32 bg-gradient-to-t from-slate-800 to-transparent rounded-full" />
                 <div className="w-1 h-32 bg-gradient-to-t from-slate-800 to-transparent rounded-full" />
              </div>
          </div>

          {/* Bottom Vehicle Stats */}
          <div className="grid grid-cols-2 gap-4 mt-auto">
             <div className="bg-white/[0.03] p-4 rounded-2xl flex flex-col gap-1 border border-white/5">
                <div className="flex items-center justify-between text-[#34c759]">
                  <Battery className="w-4 h-4" />
                  <span className="text-xs font-bold">84%</span>
                </div>
                <span className="text-xl font-black italic">284 <span className="text-xs font-normal text-slate-500 uppercase not-italic">mi</span></span>
             </div>
             <div className="bg-white/[0.03] p-4 rounded-2xl flex flex-col gap-1 border border-white/5">
                <div className="flex items-center justify-between text-blue-400">
                  <Zap className="w-4 h-4" />
                  <span className="text-xs font-bold">AVG</span>
                </div>
                <span className="text-xl font-black italic">212 <span className="text-xs font-normal text-slate-500 uppercase not-italic">wh/mi</span></span>
             </div>
          </div>
        </section>

        {/* Right Side: Map & Entertainment */}
        <section className="flex-1 relative bg-slate-900 overflow-hidden">
          {/* Map Layer */}
          <div className="absolute inset-0 bg-[#0a0a0c]">
             {/* Simple Map Visualization */}
             <div className="absolute inset-0 opacity-10" 
                  style={{ backgroundImage: 'linear-gradient(#444 1px, transparent 1px), linear-gradient(90deg, #444 1px, transparent 1px)', backgroundSize: '80px 80px' }} />
             
             {/* Map Controls */}
             <div className="absolute top-6 right-6 flex flex-col gap-3">
               <MapControl icon={<Navigation2 className="w-5 h-5" />} />
               <MapControl icon={<Settings className="w-5 h-5" />} />
             </div>
          </div>

          {/* Destination Overlay */}
          <div className="absolute top-6 left-6 w-96 bg-black/80 backdrop-blur-2xl rounded-3xl p-6 border border-white/10 shadow-2xl">
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center">
                   <Navigation2 className="w-8 h-8 text-blue-400 rotate-45" />
                </div>
                <div className="flex-1">
                  <div className="text-2xl font-bold">Main Street</div>
                  <div className="text-slate-400 font-medium text-sm">Follow road for 1.2 miles</div>
                </div>
              </div>
          </div>

          {/* Music Mini Player (Floating over map) */}
          <motion.div 
            drag="y"
            dragConstraints={{ top: 0, bottom: 200 }}
            className="absolute bottom-8 left-8 right-8 bg-[#111111]/95 backdrop-blur-xl rounded-[2.5rem] p-6 border border-white/10 shadow-2xl flex items-center gap-6"
          >
             <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-xl flex-shrink-0">
                <img src="https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=200&h=200&fit=crop" className="w-full h-full object-cover" />
             </div>
             <div className="flex-1">
                <h4 className="text-lg font-bold">Midnight City</h4>
                <p className="text-slate-500 text-sm font-medium">M83</p>
                <div className="h-1 w-full bg-white/10 rounded-full mt-3">
                   <div className="h-full w-[45%] bg-white rounded-full" />
                </div>
             </div>
             <div className="flex items-center gap-6 px-4">
                <SkipBack className="w-6 h-6 text-slate-400" />
                <Play className="w-8 h-8 fill-white" />
                <SkipForward className="w-6 h-6 text-slate-400" />
             </div>
          </motion.div>
        </section>
      </div>

      {/* Bottom Control Bar - Signature Tesla Style */}
      <footer className="h-20 bg-black border-t border-white/10 flex items-center justify-between px-12 relative z-50">
        <div className="flex items-center gap-10">
          <Car className="w-6 h-6 text-slate-500 hover:text-white cursor-pointer transition-colors" />
          <GridIcon />
          <Phone className="w-6 h-6 text-slate-500 hover:text-white cursor-pointer" />
        </div>

        {/* Center Climate Controls */}
        <div className="flex items-center gap-8">
           <Volume2 className="w-6 h-6 text-slate-500" />
           <div className="flex items-center gap-4 bg-white/5 px-6 py-2 rounded-2xl">
              <span className="text-slate-500 font-bold">-</span>
              <span className="text-2xl font-black">72°</span>
              <span className="text-slate-500 font-bold">+</span>
           </div>
           <Snowflake className="w-6 h-6 text-blue-400" />
        </div>

        <div className="flex items-center gap-10">
           <div className="text-right">
              <div className="text-lg font-bold uppercase tracking-tight">
                {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
           </div>
           <ChevronUp className="w-6 h-6 text-slate-700" />
        </div>
      </footer>
    </div>
  );
}

function MapControl({ icon }: { icon: React.ReactNode }) {
  return (
    <div className="w-12 h-12 bg-black/60 backdrop-blur-xl rounded-2xl flex items-center justify-center border border-white/10 shadow-xl cursor-pointer hover:bg-black/80 transition-colors">
      {icon}
    </div>
  );
}

function GridIcon() {
  return (
    <div className="grid grid-cols-2 gap-[3px] cursor-pointer group">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="w-2.5 h-2.5 rounded-[2px] bg-slate-500 group-hover:bg-white transition-colors" />
      ))}
    </div>
  );
}
