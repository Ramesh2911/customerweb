'use client'

// Next Imports
import Link from 'next/link'

// MUI Imports
import IconButton from '@mui/material/IconButton'
import Badge from '@mui/material/Badge'

// Third-party Imports
import classnames from 'classnames'

// Component Imports
import NavToggle from './NavToggle'
import NavSearch from '@components/layout/shared/search'

import ProductSearch from '@components/searchComponent/searchComponent'

import ModeDropdown from '@components/layout/shared/ModeDropdown'
import GoogleTranslate from '@components/layout/shared/GoogleTranslate'
import UserDropdown from '@components/layout/shared/UserDropdown'

// Hook Imports
import { useCart } from '@/hooks/useCart'

// Util Imports
import { verticalLayoutClasses } from '@layouts/utils/layoutClasses'

import GoogleWidget from '@/components/GoogleTransalationWidget'

const NavbarContent = () => {
  const { cartCount } = useCart()

  return (
    <div className={classnames(verticalLayoutClasses.navbarContent, 'flex md:items-center justify-between is-full')}>
      <div className='flex items-center justify-between gap-[7px] mb-2'>
        <NavToggle />
        {/* <NavSearch /> */}
        <ProductSearch />
      </div>
      <div className='flex items-center justify-end mb-2'>
        {/* <GoogleTranslate /> */}
        <div style={{ minWidth: '150px' }} className='flex items-center justify-end'>
          <ModeDropdown />

          {/* Cart Icon with Badge */}
          <Link href='/cart' className='flex items-center mx-1'>
            <IconButton size='small' className='text-primary'>
              <Badge
                badgeContent={cartCount}
                color='primary'
                invisible={cartCount === 0}
                sx={{
                  '& .MuiBadge-badge': {
                    right: 3,
                    top: 0,
                    fontSize: '0.75rem',
                    height: 18,
                    width: 15
                  }
                }}
              >
                <i className='ri-shopping-bag-3-line text-[22px]' />
              </Badge>
            </IconButton>
          </Link>

          <UserDropdown />
        </div>
        <GoogleWidget />
      </div>
    </div>
  )
}

export default NavbarContent
