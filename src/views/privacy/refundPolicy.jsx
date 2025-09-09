import React from 'react'

import { Box, Typography, Paper, Divider } from '@mui/material'

const RefundPolicy = () => (
  <Box sx={{ py: 10, minHeight: '100vh' }} className='bg-deligo-600 dark:bg-opacity-30'>
    <Paper
      elevation={3}
      sx={{ maxWidth: 1000, mx: 'auto', display: 'block' }}
      className='p-6 bg-gradient-to-tl from-deligo-600 to-deligo-800 mt-2 mb-5 rounded-2xl shadow-[0px_5px_6px_0px_rgba(0,_0,_0,_0.6)]'
    >
      <Typography
        variant='h4'
        gutterBottom
        className='text-white font-semibold text-xl capitalize m-0 text-center mb-3'
      >
        {' '}
        Refund Policy
      </Typography>
      <Paper
        elevation={3}
        sx={{ p: 5, maxWidth: 1000, mx: 'auto', display: 'block' }}
        className='mt-2 mb-5 rounded-2xl'
      >
        <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>Purpose</h4>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          At DeliGo, we’re committed to providing a reliable, high-quality food delivery experience. If something goes
          wrong with your order, you may be eligible for a refund under the conditions described below.
        </p>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          At Deligo (also referred to as "we" or "us"), we connect local establishments and their customers, allowing
          the former to offer their products and/or services on our Website and App, which will then be delivered to the
          users by riders.
        </p>

        <Divider className='my-6 border border-gray-400' />
        <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>
          Situations Where Refunds May Be Granted
        </h4>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          We may issue full or partial refunds in the following situations:
        </p>
        <ul className='ml-6 list-disc'>
          <li>
            <span className='font-medium'>Your order was not delivered.</span>
          </li>
          <li>
            <span className='font-medium'>Your order is incomplete or contains incorrect items.</span>
          </li>
          <li>
            <span className='font-medium'>Food is damaged, spoiled, or unsafe to eat upon delivery.</span>
          </li>
          <li>
            <span className='font-medium'>
              The delivery is significantly delayed (typically over 60–90 minutes from the estimated time).
            </span>
          </li>
          <li>
            <span className='font-medium'>You were charged incorrectly (e.g. double charge or wrong amount).</span>
          </li>
        </ul>

        <Divider className='my-6 border border-gray-400' />
        <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>
          3. Situations Where Refunds Are Not Granted
        </h4>
        <p className='text-sm text-gray-700 dark:text-slate-200'>Refunds will not be granted in these cases:</p>
        <ul className='ml-6 list-disc'>
          <li>
            <span className='font-medium'>
              You changed your mind after the restaurant has started preparing the order.
            </span>
          </li>
          <li>
            <span className='font-medium'>
              The order contains minor issues (e.g. missing sauces or drinks) unless offered as goodwill.
            </span>
          </li>
          <li>
            <span className='font-medium'>
              You provided an incorrect delivery address or were unavailable at the time of delivery.
            </span>
          </li>
          <li>
            <span className='font-medium'>
              You consumed the food and later requested a refund (unless the food was clearly unsafe).
            </span>
          </li>
        </ul>

        <Divider className='my-6 border border-gray-400' />
        <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>4. How to Request a Refund</h4>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          You must submit your refund request within 24 hours of the delivery time.
        </p>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          Requests can be made through the DeliGo app or by contacting our customer support team.
        </p>
        <p>Please include:</p>
        <ul className='ml-6 list-disc'>
          <li>
            <span className='font-medium'>Your order number,</span>
          </li>
          <li>
            <span className='font-medium'>A brief description of the issue,</span>
          </li>
          <li>
            <span className='font-medium'>Photos, if applicable (e.g. damaged food or packaging).</span>
          </li>
        </ul>

        <Divider className='my-6 border border-gray-400' />
        <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>Refund Method</h4>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          Refunds are normally issued to your original payment method (e.g. credit/debit card, mobile wallet).
        </p>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          In some cases, we may offer a refund as DeliGo credits, which can be used for future orders.
        </p>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          Refunds are typically processed within 5–10 business days, depending on your bank or payment provider.
        </p>

        <Divider className='my-6 border border-gray-400' />
        <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>Who Is Responsible?</h4>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          If the issue is the result of an error by the restaurant, DeliGo may recover the refund amount from the
          restaurant.
        </p>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          If the issue is caused by the delivery courier, DeliGo may hold the courier accountable.
        </p>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          If the issue is due to a technical error or force majeure (e.g. weather, traffic, power failure), DeliGo may
          cover the cost as a gesture of goodwill.
        </p>
        <Divider className='my-6 border border-gray-400' />
        <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>Fraud Prevention</h4>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          To protect our platform and partners, DeliGo reserves the right to deny refunds in cases of:
        </p>
        <ul className='ml-6 list-disc'>
          <li>
            <span className='font-medium'>Repeated or excessive refund requests,</span>
          </li>
          <li>
            <span className='font-medium'>Suspicious or false claims,</span>
          </li>
          <li>
            <span className='font-medium'>Abuse of the refund system.</span>
          </li>
        </ul>

        <Divider className='my-6 border border-gray-400' />
        <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>Legal Notice</h4>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          This policy complies with Portuguese consumer protection laws, including DL 24/2014 (which implements EU
          Directive 2011/83/EU). Under these regulations, the right of withdrawal does not apply to perishable goods
          like food, once preparation has started.
        </p>
      </Paper>
    </Paper>
  </Box>
)

export default RefundPolicy
