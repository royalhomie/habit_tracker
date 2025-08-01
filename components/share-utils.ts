"use client"

export interface ShareData {
  title?: string
  text: string
  url?: string
}

export class ShareManager {
  static async share(data: ShareData): Promise<boolean> {
    // Try Web Share API first
    if (navigator.share) {
      try {
        // Check if the data can be shared
        if (navigator.canShare && !navigator.canShare(data)) {
          return false
        }

        await navigator.share(data)
        return true
      } catch (error) {
        // User cancelled or sharing failed
        if (error.name === "AbortError") {
          return false // User cancelled, don't show fallback
        }
        return false // Show fallback
      }
    }

    return false // Web Share API not supported
  }

  static async copyToClipboard(text: string): Promise<boolean> {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text)
        return true
      } else {
        // Fallback for older browsers
        const textArea = document.createElement("textarea")
        textArea.value = text
        textArea.style.position = "fixed"
        textArea.style.left = "-999999px"
        textArea.style.top = "-999999px"
        document.body.appendChild(textArea)
        textArea.focus()
        textArea.select()

        const result = document.execCommand("copy")
        document.body.removeChild(textArea)
        return result
      }
    } catch (error) {
      return false
    }
  }

  static isWebShareSupported(): boolean {
    return typeof navigator !== "undefined" && "share" in navigator
  }

  static canShare(data: ShareData): boolean {
    if (!this.isWebShareSupported()) return false
    if (!navigator.canShare) return true // Assume it can share if canShare is not available
    return navigator.canShare(data)
  }
}
