"use client"

import { useEffect } from "react"

interface HapticFeedbackProps {
  trigger: boolean
}

export function HapticFeedback({ trigger }: HapticFeedbackProps) {
  useEffect(() => {
    if (trigger && "vibrate" in navigator) {
      // Vibrate for 200ms
      navigator.vibrate(200)
    }
  }, [trigger])

  return null
}
