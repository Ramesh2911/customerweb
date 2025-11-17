import React from 'react'

import ProductRating from '@/components/rating/ProductRating'

// Example usage of ProductRating component
const ProductRatingExample = () => {
  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Product Rating System Demo</h1>

      {/* Full Product Rating Component */}
      <ProductRating
        productId='123'
        userId={null} // Will be auto-detected from localStorage
        productName='Sample Product'
        showTitle={true}
        allowRating={true}
        showIndividualRatings={true}
        maxRatingsToShow={5}
        compact={false}
      />

      <div style={{ marginTop: '40px' }}>
        <h2>Compact Mode Example</h2>
        {/* Compact Product Rating Component */}
        <ProductRating productId='123' userId={null} productName='Sample Product' compact={true} allowRating={true} />
      </div>

      <div style={{ marginTop: '40px' }}>
        <h2>Usage Examples:</h2>
        <pre style={{ background: '#f5f5f5', padding: '15px', borderRadius: '5px' }}>
          {`// Basic usage
<ProductRating
  productId="123"
  productName="Product Name"
/>

// With user ID specified
<ProductRating
  productId="123"
  userId="456"
  productName="Product Name"
  allowRating={true}
/>

// Compact mode for lists/cards
<ProductRating
  productId="123"
  productName="Product Name"
  compact={true}
/>

// Read-only mode
<ProductRating
  productId="123"
  productName="Product Name"
  allowRating={false}
  showIndividualRatings={true}
/>`}
        </pre>
      </div>

      <div style={{ marginTop: '40px' }}>
        <h2>Features:</h2>
        <ul>
          <li>✅ Product rating system (1-5 stars)</li>
          <li>✅ Product review system with text comments</li>
          <li>✅ Purchase verification (users can only rate purchased products)</li>
          <li>✅ CRUD operations (Create, Read, Update, Delete)</li>
          <li>✅ Compact mode for product lists</li>
          <li>✅ Modal view for detailed ratings/reviews</li>
          <li>✅ Rating distribution visualization</li>
          <li>✅ User authentication integration</li>
          <li>✅ Responsive design</li>
        </ul>
      </div>

      <div style={{ marginTop: '40px' }}>
        <h2>Database Tables:</h2>
        <ul>
          <li>
            <strong>hr_product_rating:</strong> Stores user ratings for products
          </li>
          <li>
            <strong>hr_product_review:</strong> Stores user reviews for products
          </li>
        </ul>
      </div>

      <div style={{ marginTop: '40px' }}>
        <h2>API Endpoints Created:</h2>
        <ul>
          <li>
            <strong>GET/POST /api/rating/product/get-rating:</strong> Fetch product ratings
          </li>
          <li>
            <strong>POST /api/rating/product/save:</strong> Save/update product ratings
          </li>
          <li>
            <strong>DELETE /api/rating/product/delete:</strong> Delete product ratings
          </li>
          <li>
            <strong>GET/POST /api/review/product/get-review:</strong> Fetch product reviews
          </li>
          <li>
            <strong>POST /api/review/product/save:</strong> Save/update product reviews
          </li>
          <li>
            <strong>DELETE /api/review/product/delete:</strong> Delete product reviews
          </li>
          <li>
            <strong>POST /api/order/check-user-product:</strong> Verify user purchase history
          </li>
        </ul>
      </div>
    </div>
  )
}

export default ProductRatingExample
