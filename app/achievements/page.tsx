import { AchievementsPage } from "@/components/achievements-page"
import { AuthGuard } from "@/components/auth-guard"

export default function Achievements() {
  return (
    <AuthGuard>
      <AchievementsPage />
    </AuthGuard>
  )
}
