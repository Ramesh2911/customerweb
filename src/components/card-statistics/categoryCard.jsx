'use client'

import React from 'react'

import Link from 'next/link'

const FeatureCard = ({ item }) => {
  // Create a URL-safe category slug with encoded category ID
  const categoryName_slug = (item.title || 'category')
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')

  // Use URL-safe Base64 encoding to prevent URL issues
  const categoryIdToEncode = item.cid || item.id || 'default'

  const encodedCategoryId = btoa(categoryIdToEncode.toString())
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '') // Remove padding

  const categorySlug = `${categoryName_slug}-${encodedCategoryId}`

  return (
    <div className='feature-item text-center '>
      <div className='rounded-circle d-block m-auto'>
        <Link href={`/categories/${categorySlug}`} className='h-100 flex-center'>
          <img
            src={`asset${item.image}`}
            alt={item.title}
            width='auto'
            height={90}
            style={{ maxWidth: '90px' }}
            className='rounded-2xl overflow-hidden m-auto'
          />
        </Link>
      </div>
      <div className='mt-3 d-block'>
        <h6 className='text-sm mb-2'>
          <Link href={`/categories/${categorySlug}`} className='text-inherit'>
            {item.title}
          </Link>
        </h6>
        <span className='text-sm text-gray-400'>{item.subtitle}</span>
      </div>
    </div>
  )
}

export default FeatureCard
