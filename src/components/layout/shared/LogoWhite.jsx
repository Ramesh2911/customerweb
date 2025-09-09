'use client'

// Third-party Imports
import styled from '@emotion/styled'

// Component Imports
import MaterioLogo from '@core/svg/Logo'

// Config Imports
import themeConfig from '@configs/themeConfig'

const LogoText = styled.span`
  color: ${({ color }) => color ?? 'var(--mui-palette-text-primary)'};
  font-size: 1.25rem;
  line-height: 1.2;
  font-weight: 600;
  letter-spacing: 0.15px;
  text-transform: uppercase;
  margin-inline-start: 10px;
`

const Logo = ({ color, logoHeight = 50 }) => {
  return (
    <div className='flex items-center min-bs-[24px]'>
      <img height={logoHeight} src='/images/logos/logo-w.png' alt='Logo' />
      {/* <LogoText color={color}>{themeConfig.templateName}</LogoText> */}
    </div>
  )
}

export default Logo
