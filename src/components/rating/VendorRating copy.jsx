'use client'

import React, { useState, useEffect, useCallback } from 'react'

import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Divider,
  Avatar,
  Alert,
  Snackbar,
  CircularProgress,
  Stack,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  useTheme,
  useMediaQuery,
  Skeleton
} from '@mui/material'

// Custom Rating component using Remix icons
const RemixRating = ({
  value,
  onChange,
  readOnly = false,
  size = 'medium',
  precision = 1,
  iconSizeClass,
  ...props
}) => {
  const stars = []
  const maxRating = 5

  const handleStarClick = (rating, event) => {
    event.preventDefault()
    event.stopPropagation()

    if (!readOnly && onChange) {
      console.log('Star clicked:', rating) // Debug log
      onChange(null, rating)
    }
  }

  for (let i = 1; i <= maxRating; i++) {
    const filled = value >= i
    const halfFilled = precision === 0.1 && value >= i - 0.5 && value < i

    stars.push(
      <button
        key={i}
        type='button'
        disabled={readOnly}
        onClick={e => handleStarClick(i, e)}
        style={{
          background: 'none',
          border: 'none',
          padding: '3px',
          cursor: readOnly ? 'default' : 'pointer',
          fontSize: size === 'small' ? '14px' : size === 'large' ? '28px' : '20px',
          outline: 'none',
          borderRadius: '4px'
        }}
        onMouseDown={e => e.preventDefault()}
      >
        <i
          className={`${filled ? 'ri-star-fill' : halfFilled ? 'ri-star-half-line' : 'ri-star-line'} ${iconSizeClass} p-1`}
          style={{
            color: filled || halfFilled ? '#eab308' : '#9ca3af',
            pointerEvents: 'none'
          }}
        />
      </button>
    )
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }} {...props}>
      {stars}
    </div>
  )
}

const VendorRating = ({
  vendorId,
  userId,
  vendorName = 'Vendor',
  showTitle = true,
  allowRating = true,
  showIndividualRatings = true,
  maxRatingsToShow = 5,
  compact = false,
  showModal = false,
  onModalToggle = null
}) => {
  // Debug logging and fallback values
  const safeVendorId = vendorId || 'vendor_default'

  // Fix: userId can be 0 which is a valid user ID, so check for null/undefined instead
  const safeUserId = userId !== null && userId !== undefined ? userId : null

  console.log('VendorRating props:', {
    vendorId: safeVendorId,
    userId: safeUserId,
    vendorName,
    compact,
    allowRating
  })

  const [userRating, setUserRating] = useState(0)
  const [userReview, setUserReview] = useState('')
  const [tempRating, setTempRating] = useState(0)
  const [tempReview, setTempReview] = useState('')
  const [vendorData, setVendorData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false)
  const [expandedReviews, setExpandedReviews] = useState(false)
  const [detailModalOpen, setDetailModalOpen] = useState(showModal || false)
  const [reviewData, setReviewData] = useState(null)

  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  // Fetch vendor ratings on component mount
  const fetchVendorRatings = useCallback(async () => {
    if (!safeVendorId) return

    try {
      setLoading(true)
      const response = await fetch(`/api/rating/vendor/get-rating?vendor_id=${safeVendorId}`)
      const result = await response.json()

      if (result.success) {
        setVendorData(result.data)
      } else {
        showSnackbar(result.message || 'Failed to fetch ratings', 'error')
      }
    } catch (error) {
      console.error('Error fetching vendor ratings:', error)
      showSnackbar('Error loading ratings', 'error')
    } finally {
      setLoading(false)
    }
  }, [safeVendorId])

  // Fetch vendor reviews separately
  const fetchVendorReviews = useCallback(async () => {
    if (!safeVendorId) return

    try {
      const response = await fetch(`/api/review/vendor/get-review?vendor_id=${safeVendorId}`)
      const result = await response.json()

      if (result.success) {
        setReviewData(result.data)
      } else {
        console.log('No reviews found or error:', result.message)
      }
    } catch (error) {
      console.error('Error fetching vendor reviews:', error)
    }
  }, [safeVendorId])

  // Fetch user's specific rating
  const fetchUserRating = useCallback(async () => {
    if (!safeVendorId || safeUserId === null) return

    try {
      const response = await fetch(`/api/rating/vendor/get-rating?vendor_id=${safeVendorId}&user_id=${safeUserId}`)
      const result = await response.json()

      if (result.success && result.data) {
        setUserRating(result.data.rating)
        setTempRating(result.data.rating)
      }
    } catch (error) {
      console.error('Error fetching user rating:', error)
    }
  }, [safeVendorId, safeUserId])

  // Fetch user's specific review
  const fetchUserReview = useCallback(async () => {
    if (!safeVendorId || safeUserId === null) return

    try {
      const response = await fetch(`/api/review/vendor/get-review?vendor_id=${safeVendorId}&user_id=${safeUserId}`)
      const result = await response.json()

      if (result.success && result.data) {
        setUserReview(result.data.review || '')
        setTempReview(result.data.review || '')
      }
    } catch (error) {
      console.error('Error fetching user review:', error)
    }
  }, [safeVendorId, safeUserId])

  useEffect(() => {
    fetchVendorRatings()
    fetchVendorReviews()

    if (safeUserId !== null) {
      fetchUserRating()
      fetchUserReview()
    }
  }, [fetchVendorRatings, fetchVendorReviews, fetchUserRating, fetchUserReview, safeUserId])

  // Submit or update user rating
  const handleRatingSubmit = async () => {
    if (safeUserId === null) {
      showSnackbar('Please log in to rate this vendor', 'warning')

      return
    }

    if (tempRating === 0) {
      showSnackbar('Please select a rating', 'warning')

      return
    }

    try {
      setSubmitting(true)

      // Submit rating
      const ratingResponse = await fetch('/api/rating/vendor/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user_id: safeUserId,
          vendor_id: safeVendorId,
          rating: tempRating
        })
      })

      const ratingResult = await ratingResponse.json()

      if (!ratingResult.success) {
        showSnackbar(ratingResult.message || 'Failed to save rating', 'error')

        return
      }

      // Submit review if provided
      let reviewResult = { success: true }

      if (tempReview.trim()) {
        const reviewResponse = await fetch('/api/review/vendor/save', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            user_id: safeUserId,
            vendor_id: safeVendorId,
            review: tempReview.trim()
          })
        })

        reviewResult = await reviewResponse.json()
      }

      if (ratingResult.success && reviewResult.success) {
        setUserRating(tempRating)
        setUserReview(tempReview)
        showSnackbar('Rating and review saved successfully!', 'success')
        setReviewDialogOpen(false)

        // Refresh vendor data to get updated information
        await fetchVendorRatings()
        await fetchVendorReviews()
      } else {
        showSnackbar(reviewResult.message || 'Failed to save review', 'error')
      }
    } catch (error) {
      console.error('Error saving rating/review:', error)
      showSnackbar('Error saving rating/review', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  // Show snackbar notification
  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity })
  }

  // Get rating statistics
  const getRatingStats = () => {
    if (!vendorData?.summary) {
      return {
        average: 0,
        total: 0,
        distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
        percentage: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
      }
    }

    const { average_rating, total_ratings } = vendorData.summary

    // Calculate rating distribution
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }

    if (vendorData.ratings) {
      vendorData.ratings.forEach(rating => {
        distribution[rating.rating] = (distribution[rating.rating] || 0) + 1
      })
    }

    const percentage = {}

    Object.keys(distribution).forEach(star => {
      percentage[star] = total_ratings > 0 ? Math.round((distribution[star] / total_ratings) * 100) : 0
    })

    return {
      average: parseFloat(average_rating) || 0,
      total: total_ratings || 0,
      distribution,
      percentage
    }
  }

  const handleOpenReviewDialog = () => {
    console.log('Opening review dialog, userId:', safeUserId, 'vendorId:', safeVendorId) // Debug log
    setReviewDialogOpen(true)
  }

  const handleCloseReviewDialog = () => {
    setReviewDialogOpen(false)
    setTempRating(userRating)
    setTempReview(userReview)
  }

  const handleDetailModalToggle = () => {
    const newState = !detailModalOpen

    setDetailModalOpen(newState)

    if (onModalToggle) {
      onModalToggle(newState)
    }
  }

  const stats = getRatingStats()

  const displayedReviews = expandedReviews
    ? reviewData?.reviews || []
    : (reviewData?.reviews || []).slice(0, maxRatingsToShow)

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 2 }}>
        <Skeleton variant='rectangular' width={150} height={20} />
        {/* <Typography variant='body2' sx={{ ml: 2 }}>
            Loading ratings...
          </Typography> */}
      </Box>
    )
  }

  // Compact mode for order view
  if (compact) {
    return (
      <>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            cursor: 'pointer',
            '&:hover': { opacity: 0.8 },
            transition: 'opacity 0.2s'
          }}
          onClick={handleDetailModalToggle}
        >
          <RemixRating value={stats.average} precision={0.1} readOnly size='extra-small' />
          <Typography variant='body2' color='text.secondary'>
            {stats.average.toFixed(1)} ({stats.total})
          </Typography>
        </Box>

        {/* Detail Modal */}
        <Dialog
          open={detailModalOpen}
          onClose={handleDetailModalToggle}
          maxWidth={false}
          fullWidth={false}
          PaperProps={{
            sx: {
              borderRadius: 2,
              maxWidth: '500px',
              width: '95vw',
              margin: '16px',
              maxHeight: '90vh'
            }
          }}
        >
          <DialogTitle
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: 1,
              borderColor: 'divider',
              px: 3,
              py: 2
            }}
          >
            <Typography variant='h6' sx={{ fontWeight: 'semibold', fontSize: '1rem' }}>
              {vendorName} Ratings & Reviews
            </Typography>
            <IconButton onClick={handleDetailModalToggle} size='small'>
              <i className='ri-close-line' />
            </IconButton>
          </DialogTitle>
          <DialogContent sx={{ p: 0 }}>
            {/* Render full rating content in modal */}
            <Box sx={{ p: { xs: 3, sm: 4 } }}>
              {/* Overall Rating Summary */}
              <Card sx={{ boxShadow: 3, mb: 4 }}>
                <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
                  <Grid container spacing={5} alignItems='center'>
                    {/* Average Rating */}
                    <Grid item sm={4} xs={12}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant='h3' sx={{ fontWeight: 'bold', color: 'text.primary', mb: 2 }}>
                          {stats.average.toFixed(1)}
                        </Typography>
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mb: 2 }}>
                          <RemixRating value={stats.average} precision={0.1} readOnly size='medium' />
                        </Box>
                        <Typography variant='body2' color='text.secondary'>
                          Based on {stats.total} {stats.total === 1 ? 'review' : 'reviews'}
                        </Typography>
                      </Box>
                    </Grid>

                    {/* Rating Distribution */}
                    <Grid item sm={8} xs={12} className='px-2'>
                      <Stack spacing={1}>
                        {[5, 4, 3, 2, 1].map(star => (
                          <Box key={star} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Typography variant='body2' sx={{ width: '16px', fontWeight: 'medium' }}>
                              {star}
                            </Typography>
                            <i className='ri-star-fill' style={{ color: '#eab308', fontSize: '14px' }} />
                            <Box
                              sx={{
                                flex: 1,
                                bgcolor: 'grey.100',
                                borderRadius: '9999px',
                                height: '10px',
                                overflow: 'hidden'
                              }}
                            >
                              <Box
                                sx={{
                                  bgcolor: 'warning.main',
                                  height: '10px',
                                  borderRadius: '9999px',
                                  transition: 'all 0.3s'
                                }}
                                style={{ width: `${stats.percentage[star]}%` }}
                              />
                            </Box>
                            <Typography
                              variant='body2'
                              sx={{ color: 'text.secondary', width: '40px', textAlign: 'right', fontSize: '0.75rem' }}
                            >
                              {stats.percentage[star]}%
                            </Typography>
                          </Box>
                        ))}
                      </Stack>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>

              {/* Individual Reviews in Modal */}
              {showIndividualRatings && reviewData?.reviews && reviewData.reviews.length > 0 && (
                <Card sx={{ boxShadow: 3 }}>
                  <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                      <Typography variant='h6' sx={{ fontWeight: 'semibold', fontSize: '0.875rem' }}>
                        Customer Reviews ({reviewData.summary?.total_reviews || 0})
                      </Typography>
                      {reviewData.reviews.length > maxRatingsToShow && (
                        <Button onClick={() => setExpandedReviews(!expandedReviews)} variant='text' size='small'>
                          {expandedReviews ? 'Show Less' : `View All (${reviewData.reviews.length})`}
                        </Button>
                      )}
                    </Box>

                    <Stack spacing={2}>
                      {displayedReviews.map((review, index) => {
                        // Find matching rating for this user
                        const userRatingData = vendorData?.ratings?.find(r => r.user_id === review.user_id)
                        const userRating = userRatingData?.rating || 0

                        return (
                          <Box key={review.id || index}>
                            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                              <Avatar sx={{ bgcolor: 'blue.100', color: 'blue.600', width: 32, height: 32 }}>
                                {review.user_initials || <i className='ri-user-line' style={{ fontSize: '14px' }} />}
                              </Avatar>

                              <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 1 }}>
                                  <Typography
                                    variant='subtitle2'
                                    sx={{
                                      fontWeight: 'medium',
                                      fontSize: '0.875rem',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      whiteSpace: 'nowrap'
                                    }}
                                  >
                                    {review.user_name || 'Anonymous User'}
                                  </Typography>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    {userRating > 0 && <RemixRating value={userRating} size='small' readOnly />}
                                    <Typography variant='caption' color='text.secondary' sx={{ fontSize: '0.75rem' }}>
                                      {new Date(review.created_at).toLocaleDateString()}
                                    </Typography>
                                  </Box>
                                </Box>

                                {review.review && (
                                  <Typography
                                    variant='body2'
                                    sx={{
                                      mb: 2,
                                      fontSize: '0.875rem',
                                      display: '-webkit-box',
                                      WebkitLineClamp: 3,
                                      WebkitBoxOrient: 'vertical',
                                      overflow: 'hidden'
                                    }}
                                  >
                                    {review.review}
                                  </Typography>
                                )}

                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                                  <Chip
                                    icon={<i className='ri-thumb-up-line' style={{ fontSize: '12px' }} />}
                                    label={`${review.likes || 0}`}
                                    size='small'
                                    variant='outlined'
                                    sx={{ fontSize: '0.7rem', height: '20px' }}
                                  />
                                  {userRating > 0 && (
                                    <Chip
                                      label={`${userRating}/5`}
                                      size='small'
                                      color='primary'
                                      variant='outlined'
                                      sx={{ fontSize: '0.7rem', height: '20px' }}
                                    />
                                  )}
                                </Box>
                              </Box>
                            </Box>

                            {index < displayedReviews.length - 1 && <Divider sx={{ mt: 2 }} />}
                          </Box>
                        )
                      })}
                    </Stack>
                  </CardContent>
                </Card>
              )}

              {/* No Ratings State in Modal */}
              {stats.total === 0 && (
                <Card sx={{ boxShadow: 3 }}>
                  <CardContent sx={{ textAlign: 'center', py: 6 }}>
                    <i className='ri-star-line' style={{ fontSize: '2.5rem', color: '#9ca3af', marginBottom: '8px' }} />
                    <Typography variant='h6' color='text.secondary' sx={{ mb: 2, fontSize: '1rem' }}>
                      No ratings yet
                    </Typography>
                    <Typography variant='body2' color='text.secondary' sx={{ mb: 4, fontSize: '0.875rem' }}>
                      Be the first to rate this vendor!
                    </Typography>
                    {allowRating && (
                      <Button
                        variant='contained'
                        startIcon={<i className='ri-thumb-up-line' />}
                        onClick={handleOpenReviewDialog}
                        size='small'
                      >
                        Add Your Review
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )}
            </Box>
          </DialogContent>
        </Dialog>

        {/* Review Dialog for Compact Mode */}
        <Dialog open={reviewDialogOpen} onClose={handleCloseReviewDialog} fullWidth maxWidth='sm'>
          <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant='h6'>{userRating > 0 ? 'Edit Your Review' : 'Write a Review'}</Typography>
            <IconButton onClick={handleCloseReviewDialog} size='small'>
              <i className='ri-close-line' />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            <Box sx={{ py: 4 }}>
              <Typography variant='body2' sx={{ mb: 2 }}>
                How would you rate this vendor?
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
                <RemixRating
                  value={tempRating}
                  onChange={(event, newValue) => {
                    console.log('Rating changed:', newValue) // Debug log
                    setTempRating(newValue || 0)
                  }}
                  size='large'
                />
                <Typography variant='body2'>
                  {tempRating > 0 ? `${tempRating} star${tempRating !== 1 ? 's' : ''}` : 'Select rating'}
                </Typography>
              </Box>

              <TextField
                label='Your review (optional)'
                multiline
                rows={4}
                value={tempReview}
                onChange={e => setTempReview(e.target.value)}
                fullWidth
                variant='outlined'
                placeholder='Share your experience with this vendor...'
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 4, pb: 4 }}>
            <Button onClick={handleCloseReviewDialog}>Cancel</Button>
            <Button
              onClick={handleRatingSubmit}
              variant='contained'
              disabled={submitting || tempRating === 0}
              startIcon={submitting ? <CircularProgress size={20} /> : null}
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar for notifications in Compact Mode */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <Alert
            onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
            severity={snackbar.severity}
            sx={{ width: '100%' }}
            variant='filled'
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </>
    )
  }

  return (
    <Box sx={{ width: '100%', '& > * + *': { mt: 4 }, fontFamily: 'inherit' }}>
      {showTitle && (
        <Typography variant='h5' sx={{ fontWeight: 'semibold', mb: 4 }} component='h2'>
          {vendorName} Ratings & Reviews
        </Typography>
      )}

      {/* Overall Rating Summary */}
      <Card sx={{ boxShadow: 3 }}>
        <CardContent sx={{ p: { xs: 4, sm: 6 } }}>
          <Grid container spacing={2} alignItems='center'>
            {/* Average Rating */}
            <Grid item sm={4} xs={12}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant='h3' sx={{ fontWeight: 'bold', color: 'text.primary', mb: 2 }}>
                  {stats.average.toFixed(1)}
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mb: 2 }}>
                  <RemixRating value={stats.average} precision={0.1} readOnly size='medium' />
                </Box>
                <Typography variant='body2' color='text.secondary'>
                  Based on {stats.total} {stats.total === 1 ? 'review' : 'reviews'}
                </Typography>
              </Box>
            </Grid>

            {/* Rating Distribution */}
            <Grid item sm={8} xs={12} className='px-2'>
              <Stack spacing={1}>
                {[5, 4, 3, 2, 1].map(star => (
                  <Box key={star} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography variant='body2' sx={{ width: '16px', fontWeight: 'medium' }}>
                      {star}
                    </Typography>
                    <i className='ri-star-fill' style={{ color: '#eab308', fontSize: '14px' }} />
                    <Box
                      sx={{
                        flex: 1,
                        bgcolor: 'grey.100',
                        borderRadius: '9999px',
                        height: '10px',
                        overflow: 'hidden'
                      }}
                    >
                      <Box
                        sx={{
                          bgcolor: 'warning.main',
                          height: '10px',
                          borderRadius: '9999px',
                          transition: 'all 0.3s'
                        }}
                        style={{ width: `${stats.percentage[star]}%` }}
                      />
                    </Box>
                    <Typography
                      variant='body2'
                      sx={{ color: 'text.secondary', width: '40px', textAlign: 'right', fontSize: '0.75rem' }}
                    >
                      {stats.percentage[star]}%
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* User Rating Section */}
      {allowRating && (
        <Card sx={{ boxShadow: 3 }}>
          <CardContent sx={{ p: { xs: 4, sm: 6 } }}>
            <Typography variant='h6' sx={{ fontWeight: 'semibold', mb: 4 }}>
              {userRating > 0 ? 'Your Rating' : 'Rate This Vendor'}
            </Typography>

            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: { xs: 'flex-start', sm: 'center' },
                gap: 4
              }}
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
                <Typography variant='body2' color='text.secondary'>
                  {userRating > 0 ? 'Update your rating:' : 'How would you rate this vendor?'}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <RemixRating
                    value={tempRating}
                    onChange={(event, newValue) => setTempRating(newValue || 0)}
                    size={isMobile ? 'medium' : 'large'}
                  />
                  <Typography variant='body2' sx={{ ml: 1 }}>
                    {tempRating > 0 ? `${tempRating} star${tempRating !== 1 ? 's' : ''}` : 'Select rating'}
                  </Typography>
                </Box>

                {userReview && (
                  <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1, border: 1, borderColor: 'divider' }}>
                    <Typography variant='body2' sx={{ fontStyle: 'italic' }}>
                      &quot;{userReview}&quot;
                    </Typography>
                  </Box>
                )}
              </Box>

              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
                <Button
                  variant='outlined'
                  color='primary'
                  onClick={handleOpenReviewDialog}
                  startIcon={userRating > 0 ? <i className='ri-edit-line' /> : <i className='ri-thumb-up-line' />}
                  sx={{ mt: { xs: 2, sm: 0 } }}
                >
                  {userRating > 0 ? 'Edit Review' : 'Write Review'}
                </Button>

                {userRating > 0 && tempRating !== userRating && (
                  <Button
                    variant='contained'
                    color='primary'
                    onClick={handleRatingSubmit}
                    disabled={submitting}
                    startIcon={submitting ? <CircularProgress size={20} /> : null}
                    sx={{ mt: { xs: 2, sm: 0 } }}
                  >
                    {submitting ? 'Updating...' : 'Update Rating'}
                  </Button>
                )}
              </Box>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Individual Ratings */}
      {showIndividualRatings && vendorData?.ratings && vendorData.ratings.length > 0 && (
        <Card sx={{ boxShadow: 3 }}>
          <CardContent sx={{ p: { xs: 4, sm: 6 } }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
              <Typography variant='h6' sx={{ fontWeight: 'semibold' }}>
                Customer Reviews
              </Typography>
              {vendorData.ratings.length > maxRatingsToShow && (
                <Button onClick={() => setExpandedReviews(!expandedReviews)} variant='text' size='small'>
                  {expandedReviews ? 'Show Less' : `View All (${vendorData.ratings.length})`}
                </Button>
              )}
            </Box>

            <Stack spacing={3}>
              {displayedReviews.map((review, index) => (
                <Box key={review.id || index}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 3 }}>
                    <Avatar sx={{ bgcolor: 'blue.100', color: 'blue.600', width: 40, height: 40 }}>
                      {review.user_initials || <i className='ri-user-line' />}
                    </Avatar>

                    <Box sx={{ flex: 1 }}>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mb: 1 }}>
                        <Typography variant='subtitle2' sx={{ fontWeight: 'medium' }}>
                          {review.user_name || 'Anonymous User'}
                        </Typography>
                        <RemixRating value={review.rating} size='small' readOnly />
                        <Typography variant='caption' color='text.secondary'>
                          {new Date(review.created_at).toLocaleDateString()}
                        </Typography>
                      </Box>

                      {review.review && (
                        <Typography variant='body2' sx={{ mb: 2 }}>
                          {review.review}
                        </Typography>
                      )}

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Chip
                          icon={<i className='ri-thumb-up-line' />}
                          label={`${review.likes || 0}`}
                          size='small'
                          variant='outlined'
                        />
                        <Chip
                          label={`Rated ${review.rating} out of 5`}
                          size='small'
                          color='primary'
                          variant='outlined'
                        />
                      </Box>
                    </Box>
                  </Box>

                  {index < displayedReviews.length - 1 && <Divider sx={{ mt: 3 }} />}
                </Box>
              ))}
            </Stack>
          </CardContent>
        </Card>
      )}

      {/* No Ratings State */}
      {stats.total === 0 && (
        <Card sx={{ boxShadow: 3 }}>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <i className='ri-star-line' style={{ fontSize: '3rem', color: '#9ca3af', marginBottom: '8px' }} />
            <Typography variant='h6' color='text.secondary' sx={{ mb: 2 }}>
              No ratings yet
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ mb: 4 }}>
              Be the first to rate this vendor!
            </Typography>
            {allowRating && (
              <Button
                variant='contained'
                startIcon={<i className='ri-thumb-up-line' />}
                onClick={handleOpenReviewDialog}
              >
                Add Your Review
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Review Dialog */}
      <Dialog open={reviewDialogOpen} onClose={handleCloseReviewDialog} fullWidth maxWidth='sm'>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant='h6'>{userRating > 0 ? 'Edit Your Review' : 'Write a Review'}</Typography>
          <IconButton onClick={handleCloseReviewDialog} size='small'>
            <i className='ri-close-line' />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ py: 4 }}>
            <Typography variant='body2' sx={{ mb: 2 }}>
              How would you rate this vendor?
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
              <RemixRating
                value={tempRating}
                onChange={(event, newValue) => {
                  console.log('Rating changed:', newValue) // Debug log
                  setTempRating(newValue || 0)
                }}
                size='large'
              />
              <Typography variant='body2'>
                {tempRating > 0 ? `${tempRating} star${tempRating !== 1 ? 's' : ''}` : 'Select rating'}
              </Typography>
            </Box>

            <TextField
              label='Your review (optional)'
              multiline
              rows={4}
              value={tempReview}
              onChange={e => setTempReview(e.target.value)}
              fullWidth
              variant='outlined'
              placeholder='Share your experience with this vendor...'
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 4, pb: 4 }}>
          <Button onClick={handleCloseReviewDialog}>Cancel</Button>
          <Button
            onClick={handleRatingSubmit}
            variant='contained'
            disabled={submitting || tempRating === 0}
            startIcon={submitting ? <CircularProgress size={20} /> : null}
          >
            {submitting ? 'Submitting...' : 'Submit Review'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
          variant='filled'
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default VendorRating
