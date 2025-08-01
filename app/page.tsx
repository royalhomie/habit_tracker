import { InteractiveDashboard } from "@/components/interactive-dashboard"
import { AuthGuard } from "@/components/auth-guard"

export default function Home() {
  return (
    <AuthGuard>
      <InteractiveDashboard />
    </AuthGuard>
  )
}
