// Component Imports
import SignIn from '@/views/signIn'

// Server Action Imports
import { getServerMode } from '@core/utils/serverHelpers'

const SignInPage = () => {
  // Vars
  const mode = getServerMode()

  return <SignIn mode={mode} />
}

export default SignInPage
