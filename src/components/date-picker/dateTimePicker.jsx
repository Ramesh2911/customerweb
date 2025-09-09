import React, { useState, useEffect } from 'react';

import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';

dayjs.extend(customParseFormat); // Enable custom date format parsing

const DynamicDateTimePicker = ({
    label,
    defaultValue,
    inputProps = {},
    onChange,
    name,
    minDateTime,
    maxDateTime,
    minDays,
    maxDays,
    inputLabelProps = {}
}) => {
    const [selectedDateTime, setSelectedDateTime] = useState(null);

    useEffect(() => {
        if (defaultValue) {
            const parsedDate = dayjs(defaultValue, 'DD-MM-YYYY HH:mm:ss', true);

            if (parsedDate.isValid()) {
                setSelectedDateTime(parsedDate);
            } else {
                console.error('Invalid defaultValue:', defaultValue);
            }
        }
    }, [defaultValue]);

    // Calculate minDateTime: if minDays is provided, use (today - minDays)
    const calculatedMinDateTime =
        minDays !== undefined
            ? dayjs().subtract(minDays, 'day')
            : minDateTime
                ? dayjs(minDateTime, 'DD-MM-YYYY HH:mm:ss')
                : null; // No restriction if null

    // Calculate maxDateTime: if maxDays is provided, use (today + maxDays)
    const calculatedMaxDateTime =
        maxDays !== undefined
            ? dayjs().add(maxDays, 'day')
            : maxDateTime
                ? dayjs(maxDateTime, 'DD-MM-YYYY HH:mm:ss')
                : null; // No restriction if null

    const handleDateTimeChange = newValue => {
        setSelectedDateTime(newValue);

        if (onChange) {
            onChange({
                target: {
                    name,
                    value: newValue ? newValue.format('DD-MM-YYYY HH:mm:ss') : ''
                }
            });
        }
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DateTimePicker
                label={label || 'Select Date & Time'}
                value={selectedDateTime}
                minDateTime={calculatedMinDateTime}
                maxDateTime={calculatedMaxDateTime}
                onChange={handleDateTimeChange}
                format='DD-MM-YYYY HH:mm:ss'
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
    );
};

export default DynamicDateTimePicker;
