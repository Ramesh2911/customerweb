import React from 'react'

import VendorRating from './VendorRating'

const VendorRatingExample = () => {
  // Example usage with different configurations
  return (
    <div className='space-y-8 p-6'>
      {/* Full Rating Component */}
      <div>
        <h2 className='text-2xl font-bold mb-4'>Full Rating Component</h2>
        <VendorRating
          vendorId={123}
          userId={456}
          vendorName='Deligo Store'
          showTitle={true}
          allowRating={true}
          showIndividualRatings={true}
          maxRatingsToShow={5}
        />
      </div>

      {/* Read-only Rating Display */}
      <div>
        <h2 className='text-2xl font-bold mb-4'>Read-only Rating Display</h2>
        <VendorRating
          vendorId={124}
          vendorName='Another Store'
          showTitle={true}
          allowRating={false}
          showIndividualRatings={true}
          maxRatingsToShow={3}
        />
      </div>

      {/* Compact Rating (no individual ratings) */}
      <div>
        <h2 className='text-2xl font-bold mb-4'>Compact Rating Display</h2>
        <VendorRating
          vendorId={125}
          vendorName='Quick Store'
          showTitle={false}
          allowRating={false}
          showIndividualRatings={false}
        />
      </div>
    </div>
  )
}

export default VendorRatingExample
