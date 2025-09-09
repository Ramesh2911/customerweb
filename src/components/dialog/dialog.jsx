'use client'

import React, { useState } from 'react'

import Button from '@mui/material/Button'
import { styled } from '@mui/material/styles'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import { Typography, Box } from '@mui/material'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'

// Styled Dialog
const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    padding: theme.spacing(2)
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1)
  }
}))

// Reusable DialogModal Component
export default function DialogModal({
  triggerLabel,
  modalTitle,
  children,
  saveHandler,
  saveButtonText,
  iconClassName,
  tooltipLabel,
  buttonVariant,
  mb,
  p,
  ml,
  btnClasses,
  closeBtnClasses,
  closeButtonVariant
}) {
  const [open, setOpen] = useState(false)

  const handleOpen = () => setOpen(true)
  const handleClose = () => setOpen(false)

  return (
    <>
      {/* Trigger Button */}
      <Tooltip title={tooltipLabel}>
        <Button
          size='small'
          variant={buttonVariant || 'contained'}
          onClick={handleOpen}
          sx={{ padding: p || '8px 16px', marginLeft: ml || '8px', marginBottom: mb || '8px' }}
          className={btnClasses}
        >
          <i className={`${iconClassName} `} />
          {triggerLabel}
        </Button>
      </Tooltip>

      {/* Modal Dialog */}
      <BootstrapDialog
        onClose={handleClose}
        aria-labelledby='customized-dialog-title'
        open={open}
        className='p-2'
        maxWidth='lg'
      >
        <Box className='flex justify-end'>
          <IconButton aria-label='close' size='small' onClick={handleClose} color='error' className='mt-1 mx-2'>
            <i className='ri-close-circle-line' />
          </IconButton>
        </Box>

        <DialogTitle sx={{ m: 0, p: 2 }} id='customized-dialog-title' className='flex'>
          {modalTitle}
        </DialogTitle>

        <DialogContent>{children}</DialogContent>

        <DialogActions>
          {/* Save Button (optional handler) */}
          <Button
            variant={closeButtonVariant || 'text'}
            onClick={() => {
              saveHandler && saveHandler()
              handleClose()
            }}
            autoFocus
            className={closeBtnClasses}
          >
            {saveButtonText}
          </Button>
          {/* Close Button */}
          {/* <Button variant='filled' className='m-3' onClick={handleClose} color='error'>
            Close
          </Button> */}
        </DialogActions>
      </BootstrapDialog>
    </>
  )
}
