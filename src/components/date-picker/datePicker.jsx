import React, { useState, useEffect } from 'react'

import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'

dayjs.extend(customParseFormat) // Enable custom date format parsing

const DynamicDatePicker = ({
  label,
  defaultValue,
  inputProps = {},
  onChange,
  name,
  minDate,
  maxDate,
  minDays,
  maxDays,
  inputLabelProps = {}
}) => {
  const [selectedDate, setSelectedDate] = useState(null)

  useEffect(() => {
    if (defaultValue) {
      const parsedDate = dayjs(defaultValue, 'DD-MM-YYYY', true)

      if (parsedDate.isValid()) {
        setSelectedDate(parsedDate)
      } else {
        console.error('Invalid defaultValue:', defaultValue)
      }
    }
  }, [defaultValue])

  // Determine minDate based on minDays or provided minDate
  const calculatedMinDate =
    minDays !== undefined
      ? dayjs().subtract(minDays, 'day')
      : minDate
        ? dayjs(minDate, 'DD-MM-YYYY')
        : null // Allow past selection if no restrictions

  // Determine maxDate based on maxDays or provided maxDate
  const calculatedMaxDate =
    maxDays !== undefined
      ? dayjs().add(maxDays, 'day')
      : maxDate
        ? dayjs(maxDate, 'DD-MM-YYYY')
        : null // Allow future selection if no restrictions

  const handleDateChange = newValue => {
    setSelectedDate(newValue)

    if (onChange) {
      onChange({
        target: {
          name,
          value: newValue ? newValue.format('DD-MM-YYYY') : ''
        }
      })
    }
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <DatePicker
        label={label || 'Select Date'}
        value={selectedDate}
        minDate={calculatedMinDate} // Allows unrestricted past selection if null
        maxDate={calculatedMaxDate} // Allows unrestricted future selection if null
        onChange={handleDateChange}
        format='DD-MM-YYYY'
        {...inputProps}
        slotProps={{
          textField: {
            ...inputProps,
            fullWidth: inputProps.fullWidth || true,
            ...inputLabelProps
          }
        }}
      />
    </LocalizationProvider>
  )
}

export default DynamicDatePicker
