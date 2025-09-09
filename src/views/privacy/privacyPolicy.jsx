import React from 'react'

import { Box, Typography, Paper, Divider } from '@mui/material'

const PrivacyPolicy = () => (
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
        Privacy Policy
      </Typography>
      <Paper
        elevation={3}
        sx={{ p: 5, maxWidth: 1000, mx: 'auto', display: 'block' }}
        className='mt-2 mb-5 rounded-2xl'
      >
        {/* <Typography variant='h4' className='mb-8 font-bold text-gray-800 text-center'>
      </Typography>

      <Divider sx={{ mb: 4, borderColor: 'grey.300' }} /> */}

        <p className='text-sm text-gray-700 dark:text-slate-200'>
          At Deligo, we connect local establishments and their customers, allowing the former to offer their products
          and/or services on our Website and App, which will then be delivered to the users (also referred to as “you”
          or “your”) by riders. In order to provide you with this service, we access and process personal data.
        </p>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          We value the protection of your personal data and we are committed to respecting your privacy. In this Privacy
          Policy, we inform you about how we collect and process the personal data of everyone who accesses and browses
          our Website or App. We have endeavoured to make this policy as clear as possible, but if anything is unclear,
          please visit the “Contact Us” section below to find out how you may reach out to us. Your personal data will
          be processed to ensure compliance with the applicable legislation, namely Regulation (EU) 2016/679 of the
          European Parliament and of the Council of 27 April 2016 or the General Data Protection Regulation ("GDPR") and
          Law no. 58/2019 of 8 August, which guarantees the implementation of the GDPR in the Portuguese legal system.
        </p>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          At Deligo (also referred to as "we" or "us"), we connect local establishments and their customers, allowing
          the former to offer their products and/or services on our Website and App, which will then be delivered to the
          users by riders.
        </p>

        <Divider className='my-6 border border-gray-400' />

        <h4 className='font-semibold text-deligo-600 dark:text-white mb-3'>1. Who We Are</h4>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          The data controller of all personal information collected through our Website or App is PIXELMIRACLE, LDA., a
          company registered at the Commercial Registry Office under the legal entity identification number 518.758.176,
          with its registered address at Avenida do Brasil, no. 43, 6.º Dto., 1700-062 Lisbon, Portugal (hereinafter
          referred to as “Deligo”). Throughout this Privacy Policy, Deligo may be referred to as “we”, “our”, “us”,
          “Company” or simply “Deligo”. The data controller is the legal entity which, alone or jointly with others,
          determines the purposes and means of the processing of your personal data.
        </p>

        <Divider className='my-6 border border-gray-400' />

        <h4 className='font-semibold text-deligo-600 dark:text-white mb-3'>2. Scope</h4>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          We collect certain information through our Website and App, including through the products and services
          provided. This Privacy Policy lays out our policies and procedures surrounding the collection and handling of
          any such data that identifies an individual user or that could be used to contact or locate them personally.
          This Privacy Policy applies only to our Website and App and to the products and services provided through
          them. It does not apply to any third-party site or service linked to our website or app, or recommended and/or
          referred, through our products or services. Namely, it does not apply to any of the establishments available
          on our website or app. This Privacy Policy also applies to the processing of data we collect from you for
          application analysis purposes, whether you apply for a job at Deligo or wish to become a rider.
        </p>

        <Divider className='my-6 border border-gray-400' />

        <h4 className='font-semibold text-deligo-600 dark:text-white mb-3'>3. Personal Data We Collect</h4>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          Personal data means any information relating to an identified or identifiable natural person (the data
          subject), that is, who can be identified, directly or indirectly, in particular by reference to an identifier
          such as a name, an identification number, location data, an online identifier or to one or more factors
          specific to the physical, physiological, genetic, mental, economic, cultural or social identity of that
          person. The information we collect about you and the way we collect it may vary according to the products or
          services you use, contract or purchase. We only collect the data that we consider essential to navigate our
          Website and App, to provide you with the products and/or services you request, to manage your orders and
          deliveries, to record and invoice your orders, to ensure that they are delivered to you and, if you show
          interest, to send you our latest news. In addition, and if applicable, we also collect the necessary data to
          analyze and respond to your job applications, whether you apply for a job at Deligo or wish to become a rider.
          In particular, we process the following categories and types of personal data:
        </p>
        <Box sx={{ pl: 2, mb: 2 }}>
          <ul style={{ marginTop: 8, marginBottom: 8 }}>
            <li>
              <b>Identification data:</b> name, tax identification number (NIF)
            </li>
            <li>
              <b>Contact data:</b> delivery address, email address, telephone number
            </li>
            <li>
              <b>Purchase and billing data:</b> billing address, credit/debit card number
            </li>
            <li>
              <b>Connection and location data:</b> IP address, type of device and country through which you access our
              Website or App
            </li>
            <li>
              <b>CV Data:</b> Education background, professional experience, skills, certifications
            </li>
          </ul>
        </Box>
        <Typography variant='body1' sx={{ mb: 2 }}>
          We also collect data related to the use of our Website and App, such as pages visited, time spent on each
          page, products added to the shopping cart, etc.
        </Typography>

        <Divider className='my-6 border border-gray-400' />

        <h4 className='font-semibold text-deligo-600 dark:text-white mb-3'>
          4. Why Do We Process Your Data and For What Purposes?
        </h4>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          Under the applicable data protection laws, we will ensure that your personal data is processed lawfully,
          fairly, and transparently, without adversely affecting your rights. We process your personal data on the
          following grounds:
        </p>
        <Box sx={{ pl: 2, mb: 2 }}>
          <ul>
            <li>
              For contractual purposes or pre-contractual due diligence, such as allowing you to create an account and
              order a product, locate your order, process the payments, or analyze your job application
            </li>
            <li>Compliance with applicable legal obligations</li>
            <li>Your consent</li>
            <li>Our legitimate interests</li>
          </ul>
        </Box>
        <Typography variant='body1' sx={{ mb: 2 }} className='text-gray-800 dark:text-gray-400'>
          We use the data you provide to provide you with the best possible experience. In particular, we collect and
          process your personal data to:
        </Typography>
        <Box sx={{ pl: 2, mb: 2 }}>
          <ul>
            <li>Create an account</li>
            <li>Allow communication with our customer support and clarify any doubts</li>
            <li>Managing your orders</li>
            <li>Location of the rider</li>
            <li>
              Communication of offers, new services or products, commercial campaigns, events, satisfaction surveys and
              other advertising and marketing communications
            </li>
            <li>Analysis of your job application</li>
          </ul>
        </Box>
        <Typography variant='body1' sx={{ mb: 2 }} className='text-gray-800 dark:text-gray-400'>
          The following table identifies some of the purposes for which we collect and process your personal data:
        </Typography>
        <Box sx={{ overflowX: 'auto', mb: 2 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.95rem' }}>
            <thead>
              <tr className='bg-slate-200 dark:bg-deligo-600'>
                <th style={{ border: '1px solid #ddd', padding: '8px' }}>Purpose</th>
                <th style={{ border: '1px solid #ddd', padding: '8px' }}>Data Categories</th>
                <th style={{ border: '1px solid #ddd', padding: '8px' }}>Legal Basis</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>Account creation</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>Identification and contact data</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>Execution of the contract</td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                  Management of your order and the service provided
                </td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                  Identification data, contact data, location data
                </td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>Execution of the contract</td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                  Communicating with our customer support agents
                </td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                  Identification data, contact data, location data
                </td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>Execution of the contract</td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>Payment processing</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                  Identification data, purchase and billing data
                </td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                  Performance of contract, Compliance with legal obligations, Deligo's legitimate interests
                </td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                  Management of our relationship with the customer
                </td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>Identification and contact data</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                  Execution of the contract, Compliance with legal obligations, Deligo's legitimate interests
                </td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                  Ensure the full operation of our Website and App
                </td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                  Identification data, contact data and connection and location data
                </td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                  Deligo's legitimate interests, Compliance with legal obligations
                </td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                  Sending newsletters and other marketing communications
                </td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>Identification and contact data</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>Your consent</td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>Recruitment</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>Identification and contact data, CV Data</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                  Your consent, Deligo's legitimate interests
                </td>
              </tr>
            </tbody>
          </table>
        </Box>
        <Divider className='my-6 border border-gray-400' />

        <h4 className='font-semibold text-deligo-600 dark:text-white mb-3'>
          5. The Cookies We Collect and The Use We Give Them
        </h4>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          A cookie is a small amount of data, which often includes a unique identifier that is sent to your computer or
          mobile phone (referred to here as a “device”) browser. It is stored on your device’s hard drive. Cookies give
          us usage data, like how often you visit, where you go on the website, and what you do on the Website and/or
          App. We use cookies so that our Website and App can remember you and provide you with the information you are
          most likely to need, and to compile statistical anonymous information also. Please note we collect certain
          information from all users, including Website and/or App visitors who simply visit and/or explore our Website
          or App. We may also use third-party cookies on our Website and/or App to deliver advertising displayed to you
          on third-party sites. We may also use cookie information to know when you return to our Website after visiting
          these third-party sites. Additionally, we may also use analytics services to help analyse how users use the
          website or app. Similarly to cookies, we may also use Web beacons. Web beacons are used as a mechanism to help
          us track your visits to our Website and/or App, and whether you open our emails. The pages of our Website and
          App, and the emails we send you, may contain Web beacons. Moreover, we may use several third-party services
          that embed web beacons on our Website and/or App for similar tracking purposes. Please be aware that blocking
          all or some cookies may affect some functionalities of our Website e/ou App.
        </p>

        <Divider className='my-6 border border-gray-400' />

        <h4 className='font-semibold text-deligo-600 dark:text-white mb-3'>6. With Whom We Share Your Data</h4>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          In order to provide you with our services, we may share your data with various people, including:
        </p>
        <Box sx={{ pl: 2, mb: 2 }}>
          <ul>
            <li>The riders who collects and delivers your order</li>
            <li>The establishment or place that offers and sells the product</li>
            <li>Payment service providers</li>
            <li>Telecommunications service providers and other technological support services</li>
          </ul>
        </Box>
        <h4 className='font-semibold text-deligo-600 dark:text-white mb-3'>
          However, these shares are made solely and exclusively for the fulfilment of the purposes for which the data is
          collected and in accordance with our instructions, in strict compliance with the rules on the processing of
          personal data and information security. We may also share your personal data with third parties when:
        </h4>
        <Box sx={{ pl: 2, mb: 2 }}>
          <ul>
            <li>You have expressly consented thereto</li>
            <li>The communication is made as part of the fulfilment of a legal obligation or court order</li>
          </ul>
        </Box>

        <Divider className='my-6 border border-gray-400' />

        <h4 className='font-semibold text-deligo-600 dark:text-white mb-3'>
          7. How Long Will We Keep Your Personal Data?
        </h4>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          Your personal data will only be kept for the period of time necessary to fulfil the purposes for which it was
          collected or for the periods of time required by law.
        </p>

        <Divider className='my-6 border border-gray-400' />

        <h4 className='font-semibold text-deligo-600 dark:text-white mb-3'>8. Protection of Personal Data</h4>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          We have implemented technical and organisational measures to ensure the confidentiality of your personal data,
          protecting it from accidental or unlawful destruction, loss, alteration, unauthorised disclosure or access and
          against other unlawful forms of data processing. Any entity we subcontract will be bound by security measures
          equivalent to those we implement, acting at all times under our duly documented instructions.
        </p>

        <Divider className='my-6 border border-gray-400' />

        <h4 className='font-semibold text-deligo-600 dark:text-white mb-3'>9. Exercise Your Rights</h4>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          We make every effort to ensure that your personal information is correct, updated and complete, in accordance
          with the purposes for which we use it. In accordance with the GDPR, you have the right, at any time, to access
          and object to the processing of your personal information, as well as the right to update, correct and delete
          data collected by us that is incomplete, incorrect, or outdated. You can exercise these rights by contacting
          us using the contact details provided below. Below you may find your rights:
        </p>
        <Box sx={{ pl: 2, mb: 2 }}>
          <ul>
            <li>
              Right of access: to obtain from the confirmation as to whether or not your personal data are being
              processed and to obtain clear, transparent and easily understandable information about how we use your
              personal data.
            </li>
            <li>
              Right to rectification: you have the right to rectify your personal data if it is incorrect or out of date
              and/or to complete it if it is incomplete. You may do this directly in your account.
            </li>
            <li>
              Right to erasure of data ("right to be forgotten"): this right is not absolute, as we may have legal or
              legitimate reasons to retain your personal data.
            </li>
            <li>
              Right to withdraw consent: you can withdraw your consent at any time. Withdrawing consent does not affect
              the legality of the consent previously given.
            </li>
            <li>
              Right to data portability: you have the right to receive personal data concerning you in a structured,
              commonly used and machine-readable format, and the right to transmit this data to another organisation.
              This applies only to the data you have provided whose processing is based on your consent or on a
              contract, and if the processing is carried out by automated means.
            </li>
            <li>
              Right to object: under certain circumstances, you may object to the processing of your personal data.
            </li>
            <li>
              Right to restriction of processing: under certain circumstances, you may ask us to restrict the use of
              your data to storage only, to stop using it for all other purposes or to retain data that should be
              deleted.
            </li>
            <li>
              Submit a complaint to the National Data Protection Authority (CNPD): you also have the right to lodge a
              complaint with the data protection authority in Portugal when your rights have been violated, or your
              personal information is or is being used in a way that you believe does not comply with the applicable
              legislation. Contact details for the National Data Protection Authority are available here, along with
              details on how to make a complaint.
            </li>
          </ul>
        </Box>

        <Divider className='my-6 border border-gray-400' />

        <h4 className='font-semibold text-deligo-600 dark:text-white mb-3'>10. Automated Individual Decision-Making</h4>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          We do not anticipate that any decisions that have legal or other effects on you will be made using purely
          automated means. However, it is possible that, in the future, we resort to automated decision making. If this
          is the case, we will previously request your consent to such decision making, as per the requirements of
          article 22 of the GDPR. We will also update this policy and will notify you of such changes. We may also use
          artificial intelligence to assist with our automated decision making. Similarly, we will inform you and ask
          for your consent if that is the case. All processing activities carried out by Deligo or one of our service
          providers comply with current AI legislation, in particular with Regulation (EU) 2024/1689 of the European
          Parliament and of the Council of 13 June 2024 laying down harmonised rules on artificial intelligence (the "AI
          Act").
        </p>

        <Divider className='my-6 border border-gray-400' />

        <h4 className='font-semibold text-deligo-600 dark:text-white mb-3'>
          11. Amendment of This Privacy and Cookies Policy
        </h4>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          We reserve the right to revise this Privacy Policy from time to time. We will date and post the most current
          version of this Privacy Policy on our website and our app. Any changes will be effective on the date indicated
          at the top of the revised Privacy Policy. If in our sole discretion we deem a revision to this Privacy Policy
          to be material, we will notify you by email to the email address associated with your account. Your continued
          access or use of any portion of our services constitutes your acceptance of such changes. If you object to
          such changes, you must delete your account by the effective date of such changes.
        </p>

        <Divider className='my-6 border border-gray-400' />

        <h4 className='font-semibold text-deligo-600 dark:text-white mb-3'>12. Contact</h4>
        <p className='text-sm text-gray-700 dark:text-slate-200'>
          If you have any questions about this Privacy Policy or wish to exercise your rights to access, update or
          correct any personal information, please contact us using the following contact details:
          <br />
          Address: [-]
          <br />
          Telephone: [-]
          <br />
          E-mail: [-]
          <br />
          Lisbon, Effective Date: [.]
        </p>
      </Paper>
    </Paper>
  </Box>
)

export default PrivacyPolicy
