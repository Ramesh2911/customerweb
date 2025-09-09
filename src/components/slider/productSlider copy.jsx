'use client'

import React from 'react'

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
  // Get the number of children to determine if we need infinite scroll
  const childrenArray = React.Children.toArray(children)
  const childCount = childrenArray.length

  const settings = {
    dots: false,
    arrows: childCount > 1, // Only show arrows if there's more than 1 item
    infinite: childCount > 4, // Only infinite if we have more items than slidesToShow
    speed: 500,
    slidesToShow: Math.min(5, childCount), // Don't show more slides than we have items
    slidesToScroll: 1,
    nextArrow: <SampleNextArrow />,
    prevArrow: <SamplePrevArrow />,
    responsive: [
      {
        breakpoint: 1399,
        settings: {
          slidesToShow: Math.min(4, childCount),
          infinite: childCount > 4
        }
      },
      {
        breakpoint: 1199,
        settings: {
          slidesToShow: Math.min(4, childCount),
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
          infinite: childCount > 1
        }
      }
    ]
  }

  // return (
  //   <div className='relative'>
  //     <div>
  //       <Slider {...settings} className='px-8'>
  //         {children}
  //       </Slider>
  //     </div>
  //   </div>
  // )

  return (
    <div className='relative'>
      {childCount <= 2 ? (
        <div className='flex flex-wrap mr-2 justify-start'>{children}</div>
      ) : (
        <Slider {...settings} className='px-8'>
          {children}
        </Slider>
      )}
    </div>
  )
}

export default ProductSlider
