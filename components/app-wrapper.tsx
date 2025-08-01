"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { SplashScreen } from "./splash-screen"

interface AppWrapperProps {
  children: React.ReactNode
}

export function AppWrapper({ children }: AppWrapperProps) {
  const [showSplash, setShowSplash] = useState(true)
  const [isFirstVisit, setIsFirstVisit] = useState(true)

  useEffect(() => {
    // Check if user has visited before
    const hasVisited = localStorage.getItem("habitflow-visited")
    if (hasVisited) {
      setIsFirstVisit(false)
      // Show splash for shorter time on return visits
      setTimeout(() => setShowSplash(false), 1500)
    } else {
      // First visit - show full splash experience
      localStorage.setItem("habitflow-visited", "true")
    }
  }, [])

  const handleSplashComplete = () => {
    setShowSplash(false)
  }

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />
  }

  return <>{children}</>
}
