// pages/index.js
import React from 'react'

import { Button, TextField, Typography, Box, IconButton } from '@mui/material'

import Logo from '@/components/layout/shared/LogoWhite'

import DialogModal from '@/components/dialog/dialog'
import LoginForm from '@/views/LoginForm'

const PromoPage = () => {
  return (
    <div
      className='h-screen flex flex-col justify-center items-center text-white relative overflow-hidden bg-cover bg-center'
      style={{ backgroundImage: "url('/asset/deligo_bg.jpg')" }} // Replace with your image path
    >
      <LoginForm />

      {/* <DialogModal
        triggerLabel='Log In for saved address / Sign Up'
        modalTitle=''
        saveButtonText=' '
        iconClassName=''
        tooltipLabel='Log In'
        buttonVariant='text'
        btnClasses='bg-gray-800 hover:bg-pink-700 rounded-full px-8 py-3 text-white font-semibold shadow-lg'
      >
        <LoginForm />
      </DialogModal> */}
    </div>
  )
}

export default PromoPage
