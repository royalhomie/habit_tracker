const CACHE_NAME = "habitflow-v1"
const urlsToCache = [
  "/",
  "/habits",
  "/calendar",
  "/stats",
  "/achievements",
  "/manifest.json",
  "/icon-192x192.png",
  "/icon-512x512.png",
]

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(urlsToCache)))
})

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      // Return cached version or fetch from network
      return response || fetch(event.request)
    }),
  )
})

// Background sync for offline habit completions
self.addEventListener("sync", (event) => {
  if (event.tag === "habit-sync") {
    event.waitUntil(syncHabits())
  }
})

async function syncHabits() {
  // Sync offline habit completions when back online
  const offlineCompletions = await getOfflineCompletions()
  for (const completion of offlineCompletions) {
    try {
      await fetch("/api/habits/complete", {
        method: "POST",
        body: JSON.stringify(completion),
        headers: { "Content-Type": "application/json" },
      })
      await removeOfflineCompletion(completion.id)
    } catch (error) {
      console.error("Failed to sync completion:", error)
    }
  }
}

async function getOfflineCompletions() {
  // Get offline completions from IndexedDB
  return []
}

async function removeOfflineCompletion(id) {
  // Remove synced completion from IndexedDB
}
