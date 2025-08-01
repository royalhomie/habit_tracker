import { StatsPage } from "@/components/stats-page"
import { AuthGuard } from "@/components/auth-guard"

export default function Stats() {
  return (
    <AuthGuard>
      <StatsPage />
    </AuthGuard>
  )
}
