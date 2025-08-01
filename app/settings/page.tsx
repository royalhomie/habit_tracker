import { SettingsPage } from "@/components/settings-page"
import { AuthGuard } from "@/components/auth-guard"

export default function Settings() {
  return (
    <AuthGuard>
      <SettingsPage />
    </AuthGuard>
  )
}
