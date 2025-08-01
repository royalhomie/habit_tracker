import { HabitsPage } from "@/components/habits-page"
import { AuthGuard } from "@/components/auth-guard"

export default function Habits() {
  return (
    <AuthGuard>
      <HabitsPage />
    </AuthGuard>
  )
}
