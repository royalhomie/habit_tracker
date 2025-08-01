import { ChallengesPage } from "@/components/challenges-page"
import { AuthGuard } from "@/components/auth-guard"

export default function Challenges() {
  return (
    <AuthGuard>
      <ChallengesPage />
    </AuthGuard>
  )
}
