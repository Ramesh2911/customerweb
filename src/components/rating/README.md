# Product Rating & Review System

This directory contains a complete product rating and review system that replicates the functionality of the VendorRating component but for products.

## Components

### ProductRating.jsx

A comprehensive React component for handling product ratings and reviews.

**Key Features:**

- ⭐ 5-star rating system
- 💬 Text reviews with validation
- 🔒 Purchase verification (users can only rate purchased products)
- ✏️ CRUD operations (Create, Read, Update, Delete)
- 📱 Responsive design with mobile support
- 🎨 Compact mode for product listings
- 📊 Rating distribution visualization
- 🔐 User authentication integration

**Props:**

```jsx
{
  productId: string,           // Required: Product ID
  userId?: string,             // Optional: User ID (auto-detected from localStorage)
  productName?: string,        // Optional: Product name for display
  showTitle?: boolean,         // Optional: Show/hide title (default: true)
  allowRating?: boolean,       // Optional: Allow rating input (default: true)
  showIndividualRatings?: boolean, // Optional: Show individual reviews (default: true)
  maxRatingsToShow?: number,   // Optional: Limit reviews shown (default: 5)
  compact?: boolean,           // Optional: Compact mode (default: false)
  showModal?: boolean,         // Optional: Show detail modal (default: false)
  onModalToggle?: function     // Optional: Modal toggle callback
}
```

### Usage Examples

```jsx
// Basic usage
<ProductRating
  productId="123"
  productName="Amazing Product"
/>

// With specific user
<ProductRating
  productId="123"
  userId="456"
  productName="Amazing Product"
  allowRating={true}
/>

// Compact mode for product cards
<ProductRating
  productId="123"
  productName="Amazing Product"
  compact={true}
/>

// Read-only mode
<ProductRating
  productId="123"
  productName="Amazing Product"
  allowRating={false}
  showIndividualRatings={true}
/>
```

## API Endpoints

### Product Rating APIs

**GET /api/rating/product/get-rating**

- Fetch product ratings and statistics
- Query params: `product_id` (required), `user_id` (optional)
- Returns: Rating statistics, individual ratings, or specific user rating

**POST /api/rating/product/save**

- Save or update product rating
- Body: `{ user_id, product_id, rating }`
- Validates: rating (1-5), user purchase history

**DELETE /api/rating/product/delete**

- Delete user's product rating
- Body: `{ user_id, product_id }`

### Product Review APIs

**GET /api/review/product/get-review**

- Fetch product reviews
- Query params: `product_id` (required), `user_id` (optional)
- Returns: All reviews or specific user review

**POST /api/review/product/save**

- Save or update product review
- Body: `{ user_id, product_id, review }`
- Validates: review length (min 10 characters), user purchase history

**DELETE /api/review/product/delete**

- Delete user's product review
- Body: `{ user_id, product_id }`

### Order Verification API

**POST /api/order/check-user-product**

- Check if user has purchased a specific product
- Body: `{ user_id, product_id }`
- Returns: Purchase status and order count

## Database Tables

### hr_product_rating

```sql
- rid (Primary Key)
- user_id (Foreign Key to hr_users)
- product_id (Foreign Key to products)
- rating (1-5 integer)
- created_time (Timestamp)
- modified_time (Timestamp)
```

### hr_product_review

```sql
- rid (Primary Key)
- user_id (Foreign Key to hr_users)
- product_id (Foreign Key to products)
- review (Text)
- created_time (Timestamp)
- modified_time (Timestamp)
```

## Security Features

1. **Purchase Verification**: Users can only rate/review products they have purchased
2. **User Authentication**: Integrates with existing authentication system
3. **Input Validation**: Server-side validation for all inputs
4. **SQL Injection Protection**: Uses parameterized queries
5. **Rate Limiting**: Natural rate limiting through purchase requirement

## Installation & Setup

1. **Component Installation**:

   ```jsx
   import { ProductRating } from '@/components/rating'
   ```

2. **Database Setup**:

   - Ensure `hr_product_rating` and `hr_product_review` tables exist
   - Tables should follow the structure shown above

3. **Dependencies**:
   - Material-UI (@mui/material)
   - React
   - Next.js API routes
   - MySQL database connection

## File Structure

```
src/components/rating/
├── ProductRating.jsx          # Main component
├── VendorRating.jsx          # Original vendor rating component
├── ProductRatingExample.jsx   # Usage examples and demo
├── index.js                  # Export file
└── README.md                 # This documentation

src/app/api/rating/product/
├── get-rating/route.js       # Get product ratings
├── save/route.js            # Save product rating
└── delete/route.js          # Delete product rating

src/app/api/review/product/
├── get-review/route.js      # Get product reviews
├── save/route.js           # Save product review
└── delete/route.js         # Delete product review

src/app/api/order/
└── check-user-product/route.js # Verify user purchases
```

## Styling

The component uses Material-UI components with custom styling and supports:

- Light/dark theme compatibility
- Responsive breakpoints
- Custom CSS classes for brand consistency
- Remix icons for star ratings and UI elements

## Error Handling

- Comprehensive error handling for all API calls
- User-friendly error messages
- Fallback states for loading and error conditions
- Network error resilience

## Performance Considerations

- Efficient database queries with proper indexing
- Lazy loading of reviews in compact mode
- Optimized re-renders with React hooks
- Debounced API calls to prevent spam

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile browsers (iOS Safari, Chrome Mobile)
- Responsive design for all screen sizes
