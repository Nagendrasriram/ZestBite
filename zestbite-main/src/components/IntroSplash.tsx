import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const FoodMascot = () => (
  <motion.svg
    viewBox="0 0 200 200"
    className="w-40 h-40 md:w-52 md:h-52"
    initial={{ scale: 0, rotate: -30 }}
    animate={{ scale: 1, rotate: 0 }}
    transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
  >
    {/* Bowl body */}
    <motion.ellipse
      cx="100" cy="130" rx="70" ry="40"
      fill="hsl(16, 85%, 58%)"
      initial={{ scaleX: 0 }}
      animate={{ scaleX: 1 }}
      transition={{ delay: 0.4, duration: 0.4 }}
    />
    <motion.ellipse
      cx="100" cy="125" rx="65" ry="35"
      fill="hsl(35, 90%, 55%)"
      initial={{ scaleX: 0 }}
      animate={{ scaleX: 1 }}
      transition={{ delay: 0.5, duration: 0.4 }}
    />

    {/* Food items popping out */}
    <motion.circle
      cx="80" cy="105" r="12"
      fill="hsl(120, 60%, 50%)"
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.7, type: 'spring', stiffness: 300 }}
    />
    <motion.circle
      cx="105" cy="98" r="10"
      fill="hsl(0, 75%, 55%)"
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.8, type: 'spring', stiffness: 300 }}
    />
    <motion.circle
      cx="125" cy="108" r="9"
      fill="hsl(45, 90%, 60%)"
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.9, type: 'spring', stiffness: 300 }}
    />

    {/* Eyes */}
    <motion.g
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.6 }}
    >
      <circle cx="80" cy="70" r="10" fill="white" />
      <circle cx="120" cy="70" r="10" fill="white" />
      <motion.circle
        cx="82" cy="70" r="5"
        fill="hsl(20, 25%, 12%)"
        animate={{ cy: [70, 68, 70] }}
        transition={{ repeat: Infinity, duration: 2, repeatDelay: 1 }}
      />
      <motion.circle
        cx="122" cy="70" r="5"
        fill="hsl(20, 25%, 12%)"
        animate={{ cy: [70, 68, 70] }}
        transition={{ repeat: Infinity, duration: 2, repeatDelay: 1 }}
      />
      {/* Blush */}
      <circle cx="65" cy="80" r="6" fill="hsl(350, 80%, 80%)" opacity="0.5" />
      <circle cx="135" cy="80" r="6" fill="hsl(350, 80%, 80%)" opacity="0.5" />
    </motion.g>

    {/* Smile */}
    <motion.path
      d="M 88 82 Q 100 95 112 82"
      stroke="hsl(20, 25%, 12%)"
      strokeWidth="3"
      fill="none"
      strokeLinecap="round"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ delay: 0.7, duration: 0.4 }}
    />

    {/* Steam */}
    <motion.path
      d="M 85 55 Q 80 40 85 30"
      stroke="hsl(30, 20%, 75%)"
      strokeWidth="2.5"
      fill="none"
      strokeLinecap="round"
      animate={{ opacity: [0.3, 0.7, 0.3], y: [0, -5, 0] }}
      transition={{ repeat: Infinity, duration: 2 }}
    />
    <motion.path
      d="M 100 50 Q 95 35 100 25"
      stroke="hsl(30, 20%, 75%)"
      strokeWidth="2.5"
      fill="none"
      strokeLinecap="round"
      animate={{ opacity: [0.5, 0.8, 0.5], y: [0, -6, 0] }}
      transition={{ repeat: Infinity, duration: 2.2, delay: 0.3 }}
    />
    <motion.path
      d="M 115 55 Q 110 40 115 30"
      stroke="hsl(30, 20%, 75%)"
      strokeWidth="2.5"
      fill="none"
      strokeLinecap="round"
      animate={{ opacity: [0.4, 0.7, 0.4], y: [0, -4, 0] }}
      transition={{ repeat: Infinity, duration: 1.8, delay: 0.6 }}
    />
  </motion.svg>
);

interface IntroSplashProps {
  onComplete: () => void;
}

const IntroSplash = ({ onComplete }: IntroSplashProps) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  const handleSkip = () => setVisible(false);

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <motion.div
          key="intro-splash"
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
          style={{
            background: 'linear-gradient(145deg, hsl(30 50% 98%) 0%, hsl(35 60% 94%) 40%, hsl(16 40% 92%) 100%)',
          }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        >
          {/* Floating background orbs */}
          <motion.div
            className="absolute w-64 h-64 rounded-full opacity-20"
            style={{ background: 'hsl(16, 85%, 58%)', filter: 'blur(80px)', top: '10%', right: '15%' }}
            animate={{ x: [0, 20, 0], y: [0, -15, 0] }}
            transition={{ repeat: Infinity, duration: 5 }}
          />
          <motion.div
            className="absolute w-48 h-48 rounded-full opacity-15"
            style={{ background: 'hsl(35, 90%, 55%)', filter: 'blur(60px)', bottom: '20%', left: '10%' }}
            animate={{ x: [0, -15, 0], y: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 4.5 }}
          />

          {/* Mascot */}
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
          >
            <FoodMascot />
          </motion.div>

          {/* Text */}
          <motion.h1
            className="mt-6 text-3xl md:text-4xl font-bold text-foreground"
            style={{ fontFamily: 'Space Grotesk, system-ui, sans-serif' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.5 }}
          >
            Welcome to{' '}
            <span className="gradient-text">ZestBites</span>
          </motion.h1>

          <motion.p
            className="mt-2 text-muted-foreground text-base md:text-lg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1, duration: 0.5 }}
          >
            Getting things ready for you...
          </motion.p>

          {/* Loading dots */}
          <motion.div
            className="flex gap-1.5 mt-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.3 }}
          >
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-2.5 h-2.5 rounded-full bg-primary"
                animate={{ scale: [1, 1.4, 1], opacity: [0.4, 1, 0.4] }}
                transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
              />
            ))}
          </motion.div>

          {/* Skip button */}
          <motion.button
            onClick={handleSkip}
            className="absolute bottom-10 text-sm text-muted-foreground hover:text-foreground transition-colors underline underline-offset-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
          >
            Skip
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default IntroSplash;
