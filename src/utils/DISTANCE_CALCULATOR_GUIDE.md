# Distance Calculator Utility - Usage Guide

## Installation

The utility is located at `src/utils/distanceCalculator.js` and can be imported anywhere in your project.

## Quick Start

### Basic Usage

```javascript
import { getDistanceInfo } from '@/utils/distanceCalculator'

// Calculate distance between user and vendor
const userLat = 40.7128
const userLng = -74.006
const vendorLat = 40.7589
const vendorLng = -73.9851

const distance = getDistanceInfo(userLat, userLng, vendorLat, vendorLng)
console.log(distance.formatted) // "4.8km"
console.log(distance.distance) // 4.8
console.log(distance.isAvailable) // true
```

### Multiple Vendors

```javascript
import { calculateMultipleDistances, sortByDistance } from '@/utils/distanceCalculator'

const vendors = [
  { id: 1, name: 'Store A', latitude: 40.7589, longitude: -73.9851 },
  { id: 2, name: 'Store B', latitude: 40.6892, longitude: -74.0445 }
]

// Add distance info to all vendors
const vendorsWithDistance = calculateMultipleDistances(userLat, userLng, vendors)

// Sort by distance (nearest first)
const sortedVendors = sortByDistance(vendorsWithDistance, 'asc')
```

### Filter by Distance

```javascript
import { filterByDistance } from '@/utils/distanceCalculator'

// Get only vendors within 5km
const nearbyVendors = filterByDistance(vendorsWithDistance, 5)
```

### Find Nearest Vendor

```javascript
import { findNearestVendor } from '@/utils/distanceCalculator'

const nearest = findNearestVendor(userLat, userLng, vendors)
console.log(`Nearest: ${nearest.name} - ${nearest.distanceText}`)
```

## Function Reference

### `getDistanceInfo(userLat, userLng, vendorLat, vendorLng, options)`

**Main function for calculating and formatting distance**

**Parameters:**

- `userLat` (number): User's latitude
- `userLng` (number): User's longitude
- `vendorLat` (number): Vendor's latitude
- `vendorLng` (number): Vendor's longitude
- `options` (object, optional):
  - `unit` ('km' | 'miles'): Unit of measurement (default: 'km')
  - `showDecimals` (boolean): Show decimal places (default: true)

**Returns:**

```javascript
{
  distance: 4.8,           // Raw distance in specified unit
  formatted: "4.8km",      // Formatted string
  isAvailable: true        // Whether calculation was successful
}
```

### `calculateDistance(userLat, userLng, vendorLat, vendorLng, unit)`

**Basic distance calculation only**

**Returns:** Raw distance number or null if invalid coordinates

### `formatDistance(distance, unit, showDecimals)`

**Format distance number to string**

**Returns:** Formatted string (e.g., "4.8km", "850m", "2.1mi")

### `calculateMultipleDistances(userLat, userLng, vendors, options)`

**Calculate distances for multiple vendors**

**Parameters:**

- `vendors` (array): Array of vendor objects
- `options.latKey` (string): Property name for latitude (default: 'latitude')
- `options.lngKey` (string): Property name for longitude (default: 'longitude')

**Returns:** Array of vendors with added distance properties

### `sortByDistance(vendors, order)`

**Sort vendors by distance**

**Parameters:**

- `order` ('asc' | 'desc'): Sort order (default: 'asc')

### `filterByDistance(vendors, maxDistance, unit)`

**Filter vendors within distance**

### `findNearestVendor(userLat, userLng, vendors, options)`

**Find closest vendor**

## Usage Examples

### Cart Controller (Your Current Usage)

```javascript
import { getDistanceInfo } from '@/utils/distanceCalculator'

const distanceInfo = getDistanceInfo(latitude, longitude, vendorLat, vendorLng)

// Add to store object
const store = {
  // ... other properties
  distance: distanceInfo.distance,
  distanceText: distanceInfo.formatted,
  distanceAvailable: distanceInfo.isAvailable
}
```

### Vendor List Component

```javascript
import { calculateMultipleDistances, sortByDistance } from '@/utils/distanceCalculator'

const VendorList = ({ userLocation, vendors }) => {
  const vendorsWithDistance = calculateMultipleDistances(userLocation.lat, userLocation.lng, vendors)

  const sortedVendors = sortByDistance(vendorsWithDistance)

  return (
    <div>
      {sortedVendors.map(vendor => (
        <div key={vendor.id}>
          {vendor.name} - {vendor.distanceText}
        </div>
      ))}
    </div>
  )
}
```

### Delivery Fee Calculator

```javascript
import { calculateDistance } from '@/utils/distanceCalculator'

const calculateDeliveryFee = (userLat, userLng, vendorLat, vendorLng) => {
  const distance = calculateDistance(userLat, userLng, vendorLat, vendorLng)

  if (!distance) return 'Delivery unavailable'
  if (distance <= 2) return 'Free delivery'
  if (distance <= 5) return '€2.99 delivery'
  if (distance <= 10) return '€4.99 delivery'
  return '€7.99 delivery'
}
```

### Search Nearby Stores

```javascript
import { calculateMultipleDistances, filterByDistance } from '@/utils/distanceCalculator'

const findNearbyStores = (userLat, userLng, allStores, maxDistance = 10) => {
  const storesWithDistance = calculateMultipleDistances(userLat, userLng, allStores)
  return filterByDistance(storesWithDistance, maxDistance)
}
```

## Units Support

### Kilometers (default)

- Distances < 1km show as meters (e.g., "850m")
- Distances ≥ 1km show as kilometers (e.g., "4.8km")

### Miles

```javascript
getDistanceInfo(userLat, userLng, vendorLat, vendorLng, { unit: 'miles' })
```

- Distances < 1mi show as feet (e.g., "2640ft")
- Distances ≥ 1mi show as miles (e.g., "3.2mi")

## Error Handling

All functions handle invalid coordinates gracefully:

- Returns `null` for distance when coordinates are invalid
- Returns "Distance unavailable" for formatted text
- `isAvailable` flag indicates successful calculation

## Performance Tips

1. **Cache user location** - Don't recalculate user's location on every render
2. **Debounce location updates** - Avoid excessive calculations during location changes
3. **Pre-calculate for lists** - Use `calculateMultipleDistances` for better performance
4. **Filter before sorting** - Use `filterByDistance` before `sortByDistance` for large lists
