// Context Imports
import { VerticalNavProvider } from '@menu/contexts/verticalNavContext'
import { SettingsProvider } from '@core/contexts/settingsContext'
import ThemeProvider from '@components/theme'
import ClientProviders from '@components/ClientProviders'

// Component Imports
import UpgradeToProButton from '@components/upgrade-to-pro-button'

// Util Imports
import { getMode, getSettingsFromCookie } from '@core/utils/serverHelpers'

import Footer from '@components/layout/vertical/Footer'

const Providers = async props => {
  // Props
  const { children, direction } = props

  // Vars (await required if these use cookies/headers)
  const mode = await getMode() // ⬅️ await here
  const settingsCookie = await getSettingsFromCookie() // ⬅️ and here

  return (
    <VerticalNavProvider>
      <SettingsProvider settingsCookie={settingsCookie} mode={mode}>
        <ThemeProvider direction={direction}>
          <ClientProviders>
            {children}
            {/* <UpgradeToProButton /> */}
          </ClientProviders>
        </ThemeProvider>
      </SettingsProvider>
    </VerticalNavProvider>
  )
}

export default Providers
