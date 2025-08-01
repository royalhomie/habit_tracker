import { CalendarPage } from "@/components/calendar-page"
import { AuthGuard } from "@/components/auth-guard"

export default function Calendar() {
  return (
    <AuthGuard>
      <CalendarPage />
    </AuthGuard>
  )
}
