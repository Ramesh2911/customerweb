// app/store/[vendorName]/page.jsx

import React from 'react'

import StorePageController from '@/components/controller/store/StorePageController'

export default async function VendorStorePage({ params }) {
  // Extract vendor ID from the URL slug
  const getVendorIdFromSlug = slug => {
    try {
      // URL decode the slug first to handle encoded characters
      const decodedSlug = decodeURIComponent(slug)

      // Split the decoded slug to get the encoded part (everything after the last dash)
      const parts = decodedSlug.split('-')
      const encodedVendorId = parts[parts.length - 1]

      // Decode the URL-safe base64 encoded vendor ID
      // Convert URL-safe characters back to standard base64
      let base64Safe = encodedVendorId.replace(/-/g, '+').replace(/_/g, '/')

      // Add padding if needed
      while (base64Safe.length % 4) {
        base64Safe += '='
      }

      const vendorId = Buffer.from(base64Safe, 'base64').toString('utf-8')

      return vendorId
    } catch (error) {
      console.error('Error decoding vendor ID:', error)
      console.error('Encoded vendor ID was:', slug)

      return null
    }
  }

  // Extract vendor name for display (everything except the encoded ID)
  const getVendorNameFromSlug = slug => {
    // URL decode the slug first
    const decodedSlug = decodeURIComponent(slug)
    const parts = decodedSlug.split('-')

    // Remove the last part (encoded ID) and rejoin
    return parts
      .slice(0, -1)
      .join(' ')
      .replace(/\b\w/g, l => l.toUpperCase())
  }

  const vendorSlug = params.vendorName
  const vendorId = getVendorIdFromSlug(vendorSlug)
  const vendorName = getVendorNameFromSlug(vendorSlug)

  // Debug logging
  console.log('Store Page Debug:')
  console.log('- Vendor Slug:', vendorSlug)
  console.log('- Decoded Vendor ID:', vendorId)
  console.log('- Decoded Vendor Name:', vendorName)

  return (
    <div>
      <StorePageController vendorId={vendorId} vendorName={vendorName} vendorSlug={vendorSlug} />
    </div>
  )
}
