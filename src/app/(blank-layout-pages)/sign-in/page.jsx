// Component Imports
import SignIn from '@/views/signIn'

// Server Action Imports
import { getServerMode } from '@core/utils/serverHelpers'

// Auth Hook Import
import { AuthGuard } from '@/hooks/useAuthRedirect'

const SignInPage = () => {
  // Vars
  const mode = getServerMode()

  return (
    <AuthGuard>
      <SignIn mode={mode} />
    </AuthGuard>
  )
}

export default SignInPage
