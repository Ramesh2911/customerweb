// Component Imports
import Register from '@views/Register'

// Auth Hook Import
import { AuthGuard } from '@/hooks/useAuthRedirect'

const RegisterPage = () => {
  return (
    <AuthGuard>
      <Register />
    </AuthGuard>
  )
}

export default RegisterPage
