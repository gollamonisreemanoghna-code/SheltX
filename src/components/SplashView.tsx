import React from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, Sparkles } from 'lucide-react';
import { useTranslation } from '../context/LanguageContext';

interface SplashViewProps {
  onComplete: () => void;
}

export const SplashView: React.FC<SplashViewProps> = ({ onComplete }) => {
  const { t } = useTranslation();

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050505] text-white overflow-hidden p-6">
      {/* Background Royal Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#C5A059]/10 rounded-full blur-3xl pointer-events-none animate-pulse" />

      {/* Main Logo Card */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="relative z-10 flex flex-col items-center text-center max-w-sm"
      >
        <div className="relative mb-6">
          <div className="relative w-28 h-28 rounded-2xl bg-[#0A0A0A] border border-[#C5A059]/40 shadow-2xl flex items-center justify-center p-4">
            <ShieldAlert className="w-16 h-16 text-[#C5A059]" />
            <motion.div
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute top-2 right-2"
            >
              <Sparkles className="w-5 h-5 text-[#C5A059]" />
            </motion.div>
          </div>
        </div>

        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-4xl font-extrabold tracking-tight text-[#C5A059] mb-2 font-sans"
        >
          {t('appTitle')}
        </motion.h1>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-xs font-semibold tracking-widest text-[#C5A059] uppercase mb-6 px-4 py-1.5 rounded-full bg-[#C5A059]/10 border border-[#C5A059]/20 backdrop-blur-md"
        >
          {t('sheltrxIntelligence')}
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-gray-300 text-sm leading-relaxed mb-8 px-2 font-medium"
        >
          {t('tagline')}
        </motion.p>

        {/* Loading Bar */}
        <div className="w-full bg-[#111] rounded-full h-1.5 overflow-hidden border border-[#222] mb-4">
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 2.2, ease: 'easeInOut' }}
            onAnimationComplete={onComplete}
            className="h-full bg-[#C5A059] rounded-full shadow-md"
          />
        </div>

        <span className="text-[11px] text-gray-500 font-medium">
          Loading Security Core & Google Maps SDK...
        </span>
      </motion.div>
    </div>
  );
};


