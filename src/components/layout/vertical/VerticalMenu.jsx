'use client'

// React Imports
import { useState, useEffect } from 'react'

// Third-party Imports
import axios from 'axios'
import PerfectScrollbar from 'react-perfect-scrollbar'

// MUI Imports
import Chip from '@mui/material/Chip'
import { useTheme } from '@mui/material/styles'

// Component Imports
import { Menu, SubMenu, MenuItem, MenuSection } from '@menu/vertical-menu'

// Hook Imports
import useVerticalNav from '@menu/hooks/useVerticalNav'

// Styled Component Imports
import StyledVerticalNavExpandIcon from '@menu/styles/vertical/StyledVerticalNavExpandIcon'

// Style Imports
import menuItemStyles from '@core/styles/vertical/menuItemStyles'
import menuSectionStyles from '@core/styles/vertical/menuSectionStyles'

const RenderExpandIcon = ({ open, transitionDuration }) => (
  <StyledVerticalNavExpandIcon open={open} transitionDuration={transitionDuration}>
    <i className='ri-arrow-right-s-line' />
  </StyledVerticalNavExpandIcon>
)

const VerticalMenu = ({ scrollMenu }) => {
  // Hooks
  const theme = useTheme()
  const { isBreakpointReached, transitionDuration } = useVerticalNav()
  const ScrollWrapper = isBreakpointReached ? 'div' : PerfectScrollbar

  const iconMap = {
    Grocery: 'ri-store-2-line',
    Food: 'ri-restaurant-2-line',
    Pharmacy: 'ri-medicine-bottle-line',
    Electronics: 'ri-cpu-line'
  }

  const [loading, setLoading] = useState(true)
  const [productCategory, setProductCategory] = useState([])

  useEffect(() => {
    const fetchProductCategory = async () => {
      try {
        setLoading(true)

        const response = await axios.get('/api/categories/parent-categories')
        let data = response.data

        // If API returns { success, data }, extract data
        if (data && data.success && Array.isArray(data.data)) {
          data = data.data
        }

        const categories = Array.isArray(data)
          ? data.map(item => ({
              label: item.category_name,
              id: item.cid
            }))
          : []

        setProductCategory(categories)
      } catch (error) {
        console.error('Error fetching category list:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchProductCategory()
  }, [])

  return (
    // eslint-disable-next-line lines-around-comment
    /* Custom scrollbar instead of browser scroll, remove if you want browser scroll only */
    <ScrollWrapper
      {...(isBreakpointReached
        ? {
            className: 'bs-full overflow-y-auto overflow-x-hidden',
            onScroll: container => scrollMenu(container, false)
          }
        : {
            options: { wheelPropagation: false, suppressScrollX: true },
            onScrollY: container => scrollMenu(container, true)
          })}
    >
      <Menu
        menuItemStyles={menuItemStyles(theme)}
        renderExpandIcon={({ open }) => <RenderExpandIcon open={open} transitionDuration={transitionDuration} />}
        renderExpandedMenuItemIcon={{ icon: <i className='ri-circle-line' /> }}
        menuSectionStyles={menuSectionStyles(theme)}
      >
        <MenuItem icon={<i className='ri-home-3-line' />} href='/'>
          Home
        </MenuItem>
        {productCategory.map(category => (
          <MenuItem
            key={category.id}
            icon={<i className={iconMap[category.label] || 'ri-circle-line'} />}
            href={`/${category.label.toLowerCase()}`}
          >
            {category.label}
          </MenuItem>
        ))}
        <MenuSection label='Account & Orders'>
          <MenuItem href='/profile' icon={<i className='ri-account-circle-line' />}>
            Profile
          </MenuItem>
          <MenuItem href='/orders' icon={<i className='ri-shopping-bag-3-line' />}>
            Orders
          </MenuItem>
          {/* <MenuItem href='#' icon={<i className='ri-settings-2-line' />}>
            Settings 
          </MenuItem>*/}
        </MenuSection>
      </Menu>
    </ScrollWrapper>
  )
}

export default VerticalMenu
