// Component Imports
import Login from '@/views/Login'

// Server Action Imports
import { getServerMode } from '@core/utils/serverHelpers'

// Auth Hook Import
import { AuthGuard } from '@/hooks/useAuthRedirect'

const LoginPage = () => {
  // Vars
  const mode = getServerMode()

  return (
    <AuthGuard>
      <Login mode={mode} />
    </AuthGuard>
  )
}

export default LoginPage
