"use client";

import { useState, useEffect } from "react";
import { Target, Sparkles, Zap, Trophy, Flame } from "lucide-react";

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [currentPhase, setCurrentPhase] = useState(0);
  const [showElements, setShowElements] = useState(false);

  // Generate random styles for floating circles only on the client after mount
  const [circleStyles, setCircleStyles] = useState<
    Array<Record<string, string>>
  >([]);
  useEffect(() => {
    setCircleStyles(
      Array.from({ length: 20 }, () => ({
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        width: `${Math.random() * 60 + 20}px`,
        height: `${Math.random() * 60 + 20}px`,
        animationDelay: `${Math.random() * 3}s`,
        animationDuration: `${Math.random() * 3 + 2}s`,
      }))
    );
  }, []);

  // Generate random styles for particle effects only on the client after mount
  const [particleStyles, setParticleStyles] = useState<
    Array<Record<string, string>>
  >([]);
  useEffect(() => {
    setParticleStyles(
      Array.from({ length: 10 }, () => ({
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        animationDelay: `${Math.random() * 2}s`,
        animationDuration: `${Math.random() * 2 + 1}s`,
      }))
    );
  }, []);

  const phases = [
    { text: "Building habits...", icon: Target, color: "text-blue-500" },
    { text: "Creating streaks...", icon: Flame, color: "text-orange-500" },
    {
      text: "Unlocking achievements...",
      icon: Trophy,
      color: "text-yellow-500",
    },
    { text: "Ready to flow!", icon: Sparkles, color: "text-purple-500" },
  ];

  useEffect(() => {
    // Show elements after initial mount
    const showTimer = setTimeout(() => setShowElements(true), 100);

    // Phase progression
    const phaseTimer = setInterval(() => {
      setCurrentPhase((prev) => {
        if (prev < phases.length - 1) {
          return prev + 1;
        } else {
          clearInterval(phaseTimer);
          // Complete splash after final phase
          setTimeout(onComplete, 1000);
          return prev;
        }
      });
    }, 800);

    return () => {
      clearTimeout(showTimer);
      clearInterval(phaseTimer);
    };
  }, [onComplete]);

  const currentPhaseData = phases[currentPhase];
  const IconComponent = currentPhaseData.icon;

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 flex items-center justify-center overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        {/* Floating Circles */}
        {circleStyles.map((style, i) => (
          <div
            key={i}
            className={`absolute rounded-full bg-white/10 animate-float ${
              showElements ? "opacity-100" : "opacity-0"
            }`}
            style={style}
          />
        ))}

        {/* Gradient Orbs */}
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-gradient-to-r from-blue-400/30 to-purple-400/30 rounded-full blur-xl animate-pulse" />
        <div
          className="absolute bottom-1/4 right-1/4 w-40 h-40 bg-gradient-to-r from-pink-400/30 to-orange-400/30 rounded-full blur-xl animate-pulse"
          style={{ animationDelay: "1s" }}
        />
        <div
          className="absolute top-1/2 right-1/3 w-24 h-24 bg-gradient-to-r from-yellow-400/30 to-red-400/30 rounded-full blur-xl animate-pulse"
          style={{ animationDelay: "2s" }}
        />

        {/* Particle Effects */}
        <div className="absolute inset-0 pointer-events-none">
          {particleStyles.map((style, i) => (
            <div
              key={i}
              className={`absolute w-1 h-1 bg-white rounded-full animate-twinkle ${
                showElements ? "opacity-100" : "opacity-0"
              }`}
              style={style}
            />
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 text-center text-white">
        {/* Logo Animation */}
        <div
          className={`mb-8 transition-all duration-1000 ${
            showElements ? "scale-100 opacity-100" : "scale-50 opacity-0"
          }`}
        >
          <div className="relative">
            {/* Main Logo */}
            <div className="w-24 h-24 mx-auto mb-4 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center animate-bounce">
              <Target
                className="w-12 h-12 text-white animate-spin"
                style={{ animationDuration: "3s" }}
              />
            </div>

            {/* Sparkle Effects */}
            <div className="absolute -top-2 -right-2 animate-ping">
              <Sparkles className="w-6 h-6 text-yellow-300" />
            </div>
            <div
              className="absolute -bottom-2 -left-2 animate-ping"
              style={{ animationDelay: "0.5s" }}
            >
              <Zap className="w-5 h-5 text-blue-300" />
            </div>
            <div
              className="absolute top-1/2 -right-4 animate-ping"
              style={{ animationDelay: "1s" }}
            >
              <Sparkles className="w-4 h-4 text-pink-300" />
            </div>
          </div>
        </div>

        {/* App Name */}
        <div
          className={`mb-12 transition-all duration-1000 delay-300 ${
            showElements
              ? "translate-y-0 opacity-100"
              : "translate-y-8 opacity-0"
          }`}
        >
          <h1 className="text-5xl font-bold mb-2 bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent animate-pulse">
            HabitFlow
          </h1>
          <p className="text-xl text-white/80 font-light">
            Build Better Habits
          </p>
        </div>

        {/* Phase Indicator */}
        <div
          className={`transition-all duration-500 ${
            showElements
              ? "translate-y-0 opacity-100"
              : "translate-y-4 opacity-0"
          }`}
        >
          <div className="flex items-center justify-center gap-3 mb-6">
            <IconComponent
              className={`w-6 h-6 ${currentPhaseData.color} animate-bounce`}
            />
            <span className="text-lg font-medium">{currentPhaseData.text}</span>
          </div>

          {/* Progress Dots */}
          <div className="flex justify-center gap-2">
            {phases.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  index <= currentPhase ? "bg-white scale-125" : "bg-white/30"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Loading Animation */}
        <div
          className={`mt-8 transition-all duration-1000 delay-500 ${
            showElements
              ? "translate-y-0 opacity-100"
              : "translate-y-4 opacity-0"
          }`}
        >
          <div className="w-48 h-1 bg-white/20 rounded-full mx-auto overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 rounded-full transition-all duration-300 animate-shimmer"
              style={{
                width: `${((currentPhase + 1) / phases.length) * 100}%`,
                backgroundSize: "200% 100%",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
