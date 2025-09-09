'use client'
import { Commet } from 'react-loading-indicators'

const Loader = () => {
  return (
    <div className='flex justify-center items-center h-full'>
      <Commet
        variant='bounce'
        color={['#83183d', '#9d1745', '#dc3173', '#eb4990']}
        size='medium'
        text=''
        textColor=''
      />
    </div>
  )
}

export default Loader
