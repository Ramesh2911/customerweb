'use client'

import React from 'react'

import Slider from 'react-slick'
import IconButton from '@mui/material/IconButton'

function SampleNextArrow({ className, onClick }) {
  return (
    <IconButton
      onClick={onClick}
      className={`${className} !slick-prev !slick-arrow !absolute !z-10 bg-deligo-800 hover:!bg-deligo-600 hover:!text-white transition-all duration-300 !rounded-full`}
      size='large'
    >
      {/* <i className='ri-arrow-right-s-line text-xl' /> */}
    </IconButton>
  )
}

function SamplePrevArrow({ className, onClick }) {
  return (
    <IconButton
      onClick={onClick}
      className={`${className} !slick-prev !slick-arrow !absolute !z-10 bg-deligo-800 hover:!bg-deligo-600 hover:!text-white transition-all duration-300 !rounded-full`}
      size='large'
    >
      {/* <i className='ri-arrow-left-line text-xl' /> */}
    </IconButton>
  )
}

const SliderOne = ({ children }) => {
  const settings = {
    dots: false,
    arrows: true,
    infinite: true,
    speed: 1000,
    slidesToShow: 10,
    slidesToScroll: 1,
    nextArrow: <SampleNextArrow />,
    prevArrow: <SamplePrevArrow />,
    responsive: [
      { breakpoint: 1699, settings: { slidesToShow: 9 } },
      { breakpoint: 1599, settings: { slidesToShow: 8 } },
      { breakpoint: 1399, settings: { slidesToShow: 6 } },
      { breakpoint: 992, settings: { slidesToShow: 5 } },
      { breakpoint: 768, settings: { slidesToShow: 4 } },
      { breakpoint: 575, settings: { slidesToShow: 3 } },
      { breakpoint: 424, settings: { slidesToShow: 2 } },
      { breakpoint: 359, settings: { slidesToShow: 1 } }
    ]
  }

  return (
    <div id='featureSection' className='container container-lg mx-auto max-w-screen-xl px-4'>
      <div className='container mx-auto px-0'>
        <div className='relative mt-2'>
          <div>
            <Slider {...settings}>{children}</Slider>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SliderOne
