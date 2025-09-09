'use client'

import React from 'react'

import useMediaQuery from '@mui/material/useMediaQuery'

import Slider from 'react-slick'
import IconButton from '@mui/material/IconButton'

function SampleNextArrow({ className, onClick }) {
  return (
    <IconButton
      onClick={onClick}
      className={`${className} !slick-next !slick-arrow !absolute !z-10 !right-0 bg-deligo-800 hover:!bg-deligo-600 hover:!text-white transition-all duration-300 !rounded-full`}
      size='large'
    >
      <i className='ri-arrow-right-s-line text-xl text-white' />
    </IconButton>
  )
}

function SamplePrevArrow({ className, onClick }) {
  return (
    <IconButton
      onClick={onClick}
      className={`${className} !slick-prev !slick-arrow !absolute !z-10 !left-0 bg-deligo-800 hover:!bg-deligo-600 hover:!text-white transition-all duration-300 !rounded-full`}
      size='large'
    >
      <i className='ri-arrow-left-line text-xl text-white' />
    </IconButton>
  )
}

const ProductSlider = ({ children }) => {
  const childrenArray = React.Children.toArray(children)
  const childCount = childrenArray.length

  // Add media query for breakpoint 575px
  const isAbove575 = useMediaQuery('(min-width:576px)')

  const settings = {
    dots: false,
    arrows: childCount > 1,
    infinite: childCount > 4,
    speed: 500,
    slidesToShow: Math.min(5, childCount),
    slidesToScroll: 1,
    nextArrow: <SampleNextArrow />,
    prevArrow: <SamplePrevArrow />,
    responsive: [
      {
        breakpoint: 1399,
        settings: {
          slidesToShow: Math.max(4, childCount),
          infinite: childCount > 4
        }
      },
      {
        breakpoint: 1199,
        settings: {
          slidesToShow: Math.max(4, childCount),
          infinite: childCount > 4
        }
      },
      {
        breakpoint: 992,
        settings: {
          slidesToShow: Math.min(3, childCount),
          infinite: childCount > 3
        }
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: Math.min(2, childCount),
          infinite: childCount > 2
        }
      },
      {
        breakpoint: 575,
        settings: {
          slidesToShow: 1,
          infinite: childCount > 1,
          centerMode: true,
          centerPadding: '0px'
        }
      }
    ]
  }

  return (
    <div className='relative'>
      {childCount <= 2 && isAbove575 ? (
        <div className='flex gap-4 justify-start flex-wrap'>{children}</div>
      ) : (
        <Slider {...settings} className='px-8'>
          {children}
        </Slider>
      )}
    </div>
  )
}

export default ProductSlider
