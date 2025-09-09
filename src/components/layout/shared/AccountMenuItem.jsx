'use client'
import React, { useEffect, useState } from 'react'

import Link from 'next/link'
import { useRouter } from 'next/navigation'

const AccountMenuItem = () => {
  const [userName, setUserName] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const userData = localStorage.getItem('user')

    if (userData) {
      try {
        const parsed = JSON.parse(userData)

        setUserName(parsed.userFirstName || 'My Account')
      } catch (err) {
        console.error('Invalid user data:', err)
      }
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUserName('')
    router.push('/')
  }

  const toggleDropdown = () => {
    setShowDropdown(prev => !prev)
  }

  // ✅ If not logged in — simple direct Link
  if (!userName) {
    return (
      <li className='border-right-item'>
        <Link href='/account' className='text-white text-sm py-8 flex-align gap-6'>
          <span className='icon text-md d-flex'>
            <i className='ph ph-user-circle' />
          </span>
          <span className='hover-text-decoration-underline'>Login / Register</span>
        </Link>
      </li>
    )
  }

  // ✅ If logged in — show dropdown with Profile and Logout
  return (
    <li className='border-right-item relative'>
      <div onClick={toggleDropdown} className='text-white text-sm py-8 flex-align gap-6 cursor-pointer'>
        <span className='icon text-md d-flex'>
          <i className='ph ph-user-circle' />
        </span>
        <span className='hover-text-decoration-underline'>{userName || 'My Account'}</span>
      </div>

      {userName && showDropdown && (
        <ul className='dropdown-menu-custom'>
          <li className='py-2 px-4 hover:bg-gray-100'>
            <Link href='/profile'>Profile</Link>
          </li>
          <li className='py-2 px-4 hover:bg-gray-100'>
            <button onClick={handleLogout}>Logout</button>
          </li>
        </ul>
      )}
    </li>
  )
}

export default AccountMenuItem
