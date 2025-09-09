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
        {' '}
        Terms and Conditions
      </Typography>
      <Paper
        elevation={3}
        sx={{ p: 5, maxWidth: 1000, mx: 'auto', display: 'block' }}
        className='mt-2 mb-5 rounded-2xl'
      >
        <Typography variant='body1' className='text-gray-700 dark:text-slate-200 whitespace-pre-line' component='div'>
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>GENERAL CONDITIONS</h4>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            These Terms and Conditions set out the rules for the use of Deligo's website (hereinafter referred to as the
            "Website") and mobile application (hereinafter referred to as the "App") for all Users.
          </p>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            At Deligo (also referred to as "we" or "us"), we connect local establishments and their customers, allowing
            the former to offer their products and/or services on our Website and App, which will then be delivered to
            the users by riders.
          </p>

          <Divider className='my-6 border border-gray-400' />
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>DEFINITIONS</h4>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            The terms used in this document have the following meanings:
          </p>
          <p className='mb-2 text-gray-700 dark:text-slate-200'>
            <span className='font-bold'>Deligo:</span> Pixelmiracle Lda., with the taxpayer number 518.758.176, with
            registered office at Avenida do Brasil, no. 43, 6.º Dto., 1700-062 Lisbon, Portugal.
          </p>
          <p className='mb-2 text-gray-700 dark:text-slate-200'>
            <span className='font-bold'>User:</span> visitor of the Website or App which is registered on the Website or
            App, who holds an active Account, who has logged into it and who uses the Services on the Website or App, in
            accordance with the provisions of these Terms and Conditions.
          </p>
          <p className='mb-2 text-gray-700 dark:text-slate-200'>
            <span className='font-bold'>App:</span> software developed by Deligo and made available through the Play
            Store and App Store platforms, intended to be installed on the User's mobile device, through which the User
            can use the Services offered in the App.
          </p>
          <p className='mb-2 text-gray-700 dark:text-slate-200'>
            <span className='font-bold'>Account:</span> a section of the Website or App assigned to the User upon
            completion of the Registration process, which allows the User to perform specific actions within the Website
            or App.
          </p>
          <p className='mb-2 text-gray-700 dark:text-slate-200'>
            <span className='font-bold'>Registration:</span> a single action of creating an Account by the User, on the
            Website or App, in accordance with the rules set out in these Terms and Conditions.
          </p>
          <p className='mb-2 text-gray-700 dark:text-slate-200'>
            <span className='font-bold'>Services:</span> services provided electronically by Deligo to Users on the
            Website or App.
          </p>
          <p className='mb-2 text-gray-700 dark:text-slate-200'>
            <span className='font-bold'>Rider:</span> services providers of Deligo who freely choose to offer their
            delivery services through our Website or App.
          </p>
          <p className='mb-2 text-gray-700 dark:text-slate-200'>
            <span className='font-bold'>Establishment:</span> local stores or merchants who make their products and/or
            services available for purchase on our Website or App.
          </p>

          <Divider className='my-6 border border-gray-400' />
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>CONTACT INFORMATION</h4>
          <p className='text-sm text-gray-700 dark:text-slate-200'>You can contact Deligo at:</p>
          <ul className='ml-6 list-disc'>
            <li>
              <span className='font-medium'>E-mail: geral.deligo@gmail.com</span>
            </li>
            <li>
              <span className='font-medium'>Telephone/mobile: +351 920 136 680</span>
            </li>
            <li>
              <span className='font-medium'>Using the interactive chat available on the website and in the app.</span>
            </li>
          </ul>

          <Divider className='my-6 border border-gray-400' />
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>INTELLECTUAL PROPERTY RIGHTS</h4>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            Unless otherwise stated, all rights in and to the Website and App, including all intellectual property
            rights in the name, domain, Website, forms, logos, graphics or other materials, belong to Deligo, or Deligo
            is authorized to use them, and may only be used in the manner specified and in accordance with these Terms
            and Conditions and applicable laws.
          </p>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            It is forbidden to copy, reproduce, modify, multiply or distribute any part of the Website or App without
            Deligo's prior written consent, except as expressly permitted by applicable law and these Terms and
            Conditions.
          </p>

          <Divider className='my-6 border border-gray-400' />
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>SEARCH RESULTS AND ORDERING</h4>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            Information on the main parameters that determine the order in which Establishments are presented to Users
            are included on the pages of the Website and App where the search results are available.
          </p>

          <Divider className='my-6 border border-gray-400' />
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>PLATFORM INTEGRATION</h4>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            The App and the Website are interconnected under these Terms and Conditions. In particular, the User Account
            created on either the Website or the App allows the User to log in and access the Services on both
            platforms, subject to the terms and conditions set out below.
          </p>
          <Divider className='my-6 border border-gray-400' />
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>
            USER REGISTRATION AND ACCOUNT CREATION
          </h4>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            The Website and App may only be used in accordance with these Terms and Conditions. In order to use the App,
            the User needs to install it on a mobile device compatible with the Google Play Store or the App Store, as
            well as have Internet access on that device. In order to place orders, the User must create an Account in
            the App or on the Website. The following requirements must be met:
          </p>
          <ul className='ml-6 list-disc'>
            <li>
              <span className='font-medium'>Be at least 18 years old;</span>
            </li>
            <li>
              <span className='font-medium'>
                Acceptance of these Terms and Conditions and Deligo's Privacy and Cookies Policy;
              </span>
            </li>
            <li>
              <span className='font-medium'>
                Fill in the Account Registration form with all the information requested.
              </span>
            </li>
          </ul>
          <p className='mt-2 text-gray-700 dark:text-slate-200'>
            The following data is required to create the User Account:
          </p>
          <ul className='ml-6 list-disc'>
            <li>Name;</li>
            <li>Email;</li>
            <li>Phone number;</li>
            <li>Address;</li>
            <li>Payment details.</li>
          </ul>
          <p className='mt-4 text-gray-700 dark:text-slate-200'>
            Once the User has filled in the above details and set a password, Deligo will confirm the creation of the
            Account to the User, as well as any other information required by law. In order to use certain features of
            the App, it may be necessary to enable location services on the mobile device and provide the App with
            access to such services. In order to optimize the provision of services that require access to the location
            services of the mobile device, it is recommended that the App be authorized to access these services at all
            times.
          </p>
          <p className='mt-4 text-gray-700 dark:text-slate-200'>
            Users may not use the Website or App in violation of the law or these Terms and Conditions. The data
            provided by the User must be true, accurate and complete, and the User is obliged to update it, where
            applicable. If the information provided by the User proves to be false, inaccurate or incomplete, or if
            Deligo considers that there are reasonable grounds to doubt the truthfulness, accuracy or completeness of
            such information, we may deny such User access to and use of the Website or App. The User declares that the
            data provided in the Registration form is true and does not violate the rights of third parties. The User is
            obliged to enter only up-to-date and factually correct data, which is not misleading for Riders or Deligo,
            on the Website or in the App, and, when necessary, to immediately change such data independently using the
            features available in Users’ Account. In order to use all the services and functionalities available,
            verification may be required from the User. If the User is unable to complete the verification of his/her
            Account, Deligo has the right to terminate the Account or restrict the use of some or all of its
            functionalities until verification is completed.
          </p>

          <Divider className='my-6 border border-gray-400' />
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>USERS' RIGHTS AND OBLIGATIONS</h4>
          <ul className='ml-6 list-decimal'>
            <li>
              Use the Website and App in a manner consistent with the law and the provisions of these Terms and
              Conditions, respecting any rights of third parties;
            </li>
            <li>Not to use devices, software or methods that may disrupt the operation of the Website or App;</li>
            <li>
              Not to engage in any activities aimed at circumventing these Terms and Conditions, the rating system,
              including comments, or obligations to Deligo, in particular by creating new accounts;
            </li>
            <li>Not create fake accounts;</li>
            <li>Not disclose their Account data to third parties or allow them access to it.</li>
          </ul>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            The User shall be solely responsible for any use of their Account by third parties. The User must notify
            Deligo as soon as they become aware that their Account has been or is being improperly used, or if their
            data is improperly accessed, using the available channels. The User is responsible for all access to their
            Account, under the terms of the legislation in force. Deligo shall not be liable for any loss or damage
            arising from unauthorized access to or unlawful use of the User's Account. It is expressly forbidden to use
            the Account for illicit purposes, which may harm the rights or interests of third parties, or which may in
            any way damage, affect or harm Deligo, the App and/or the Website. Users are also prohibited from using the
            App and the Website in a way that may affect their normal use and exploitation by other Users.
          </p>

          <Divider className='my-6 border border-gray-400' />
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>ORDERS</h4>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            Users have access to the Establishments available in Deligo’s Website and App and may purchase the products
            available. Purchases made through our Website and App include the delivery of the respective products by one
            of Deligo’s Riders who is available to deliver the products to the User’s address. The Users understand and
            accept that the products displayed in our Website and App, as well as the respective description, price,
            photographs and any additional details, are provided to Deligo by the corresponding Establishments. In light
            of this, Deligo shall not be responsible for any errors pertaining to such details. If the User finds an
            error or imprecision regarding the characteristics of any product or order, we request that the error or
            imprecision be reported as soon as feasible, in order for us to correct them. We shall, at all times, remove
            or correct any products or features from the Website or the App if we have reasons to believe that there is
            a mistake or imprecision. All products listed on our Website or App are subject to availability and,
            therefore, there is a possibility that they are found unavailable during the execution of the order. In this
            situation, the User shall be refunded of all costs, in accordance with our refund rules.
          </p>

          <Divider className='my-6 border border-gray-400' />
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>DELIVERY</h4>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            Users may follow the delivery of their order through the tracking feature of the Website or App. The exact
            location of the order is approximate and indicative, as its accuracy may depend on the Rider's technical
            equipment and Internet access. Users are responsible for correctly indicating the delivery address and for
            verifying the location on the map. In case the order cannot be delivery due to the incompleteness or
            incorrectness of the address, the User shall bear all costs associated with the delivery and the products
            purchased. Moreover, Deligo and the Rider are not responsible for any failure or error regarding the
            delivery in case the User has not provided the correct or intended address. Each order has a specific
            section where the User can write additional instructions regarding the delivery. If the User is not present
            on the delivery address and therefore the order cannot be completed, the User shall bear all costs
            pertaining to the products and the delivery. The Rider is not responsible for verifying the identity of the
            person receiving the order. Accordingly, the User is responsible for being present at the delivery address
            at the time of delivery. If the order is delivered to another person present at the correct address, the
            delivery shall be considered completed. Neither Deligo nor the Rider shall be liable for deliveries made to
            the correct address but received by a different person. If the products received have any problem or error,
            the User may contact Deligo on the Website or App.
          </p>

          <Divider className='my-6 border border-gray-400' />
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>PROMOTIONS</h4>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            We may organize temporary and occasional promotions, discount codes, contests or loyalty or partnership
            programs. The terms and conditions of such events will always be specified on the Website or in the App.
          </p>

          <Divider className='my-6 border border-gray-400' />
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>PRICING AND INVOICING</h4>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            The prices of products available on the Website and in the App are defined by the Establishments and are not
            controlled by Deligo. The prices displayed on the Website and in the App are the prices in force at the time
            the order is finalized by the User and may be different from those displayed in the physical stores of each
            Establishment. Prices applicable to any products may be changed at any time. This change will be
            communicated to the User before placing any order. In addition to the prices of the products, we will charge
            a delivery fee and a service fee for each order, which are calculated at the end of the ordering procedure,
            and which depend on the quantities and type of products purchased. Prices include value added tax (VAT) in
            force on the date of the order. Any change in the applicable VAT rate will be automatically reflected in the
            price of products sold on this Site. As per applicable laws, we may charge an extra amount for packages
            necessary to ensure the safe delivery of the products. This amount will be displayed at the end of the
            ordering procedure, alongside the price of the products, the delivery fee and the service fee.
          </p>

          <Divider className='my-6 border border-gray-400' />
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>PAYMENT METHODS</h4>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            The payment methods available for each other are specified in the final stage of the ordering process.
            Unless otherwise specified, Deligo accepts the following payment methods: credit card, debit card, Paypal,
            MBway, Apple Pay, and Google Pay. If, for any reason, payment of an order is unsuccessful, such order shall
            not be fulfilled. If the order has already been completed, Deligo shall block the User’s Account until
            payment is finalized.
          </p>

          <Divider className='my-6 border border-gray-400' />
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>REFUNDS</h4>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            In case the User reports any error with the order, Deligo may refund the User partially or wholly, at our
            own discretion. For that, the User must contact Deligo’s support team, providing all details deemed
            necessary to prove the errors. Notwithstanding, any refund processed by Deligo is done at our own
            discretion, depending on the specific circumstances and if we believe that there are reasonable grounds to
            justify such refund. Refunds shall be made to the payment method selected by the User, within the timeframe
            specified during the process.
          </p>

          <Divider className='my-6 border border-gray-400' />
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>REVIEWS</h4>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            Users may, if they wish, leave reviews of the orders received and the respective Establishments. Users can
            rate orders and Establishments from 1 to 5 stars, as well as write a review of up to 100 characters, on the
            three days that follow the receipt of the order. The evaluations made by Users can be displayed in the App
            and on the Website, with the identification of the User responsible for them. Users may not leave offensive,
            abusive, false or discriminatory reviews, either towards the Establishment, any other Users or Deligo.
            Deligo does not carry out any prior verification of the reviews and will publish all reviews written by
            Users, whether negative, positive or neutral. However, we will take action against opinions or comments that
            embed illicit content or that in any way are disrespectful towards the Establishment, another User or any
            third party.
          </p>

          <Divider className='my-6 border border-gray-400' />
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>CANCELATION OF ORDERS</h4>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            Deligo may cancel an order at any time. If the cancellation of an order is required, Deligo shall promptly
            notify the User and process the corresponding refund, unless the cancellation is due to reasons solely
            attributable to the User.
          </p>

          <Divider className='my-6 border border-gray-400' />
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>
            RETURN OF PRODUCTS AND RIGHT OF WITHDRAWAL
          </h4>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            The User may return any of the products purchased, unless they are perishable. All returns shall be directly
            handled by the Establishment and Deligo shall not be responsible for any returns and/or refunds of products
            purchased on the Website or the App. In order to initiate a return, the User must contact the Establishment
            directly, using the contact information available on the Website or the App. In case the user is unable to
            contact the Establishment to request a return, Deligo’s customer service shall provide the necessary help to
            facilitate the contact.
          </p>

          <Divider className='my-6 border border-gray-400' />
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>CANCELING YOUR USER ACCOUNT</h4>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            Users may cancel their Account in the App or on the Website at any time. Deligo reserves the right to
            suspend and/or delete any Accounts if it has reasonable grounds to believe that they do not comply with the
            creation requirements, or if there is reasonable suspicion of any unlawful use or use contrary to these
            Terms and Conditions. Furthermore, Deligo reserves the right to block or delete a User’s Account, in any of
            the following situations:
          </p>
          <ul className='ml-6 list-decimal'>
            <li>If doubts arise as to the accuracy or completeness of the data provided by the User;</li>
            <li>The User is violating these Terms and Conditions and/or any applicable laws;</li>
            <li>
              If the User's actions or omissions have a negative effect on Deligo's reputation or are otherwise
              detrimental to us;
            </li>
            <li>
              If we receive a complaint regarding the User's activity or, in any other case, if we have doubts regarding
              compliance with these Terms and Conditions;
            </li>
            <li>If the number of canceled transactions has exceeded [NUMBER] in the last [month] months.</li>
          </ul>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            If a User falls within one or more of the abovementioned criteria, we will send a request to the User’s
            email address to cease the infringements within a certain period. If the request is deemed ineffective, we
            shall block or delete the User’s Account, without prejudice to the exercise of any other rights that may be
            applicable to Deligo under these Terms and Conditions and/or the applicable laws.
          </p>

          <Divider className='my-6 border border-gray-400' />
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>INTELLECTUAL PROPERTY RIGHTS</h4>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            Unless otherwise specified, all copyright, trademarks and other intellectual or industrial property rights
            inherent to the software, the Website, the App and other content in general, are owned by Deligo or are
            being used by us with the permission of the respective owner. Access, viewing or downloading of Website or
            App content must respect the intellectual property rights that protect such content. In particular, it is
            prohibited to extract, use, reproduce or disseminate the content of the Website or App for commercial
            purposes and to alter or incorporate it into any article, publication or other website. Nothing on this
            Website or App can be interpreted as granting any license, authorization or right to use any intellectual
            property right mentioned. Incorrect or abusive use or use of the brand or any other content of the Website
            or App is expressly prohibited, except as provided in these Terms and Conditions. All content on the Website
            or App that belongs to Establishments or Users are subject to their control and responsibility. As such, all
            disputes or damages pertaining to content not owned by Deligo shall be directly resolved by the respective
            owners.
          </p>

          <Divider className='my-6 border border-gray-400' />
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>PROTECTION OF PERSONAL DATA</h4>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            Personal data is collected and processed by Deligo in accordance with applicable laws, including Regulation
            (EU) 2016/679 of the European Parliament and of the Council of 27 April 2016 on the protection of natural
            persons with regard to the processing of personal data and on the free movement of such data (General Data
            Protection Regulation - GDPR), and Law no. 58/2019, of 8 August, and in accordance with our Privacy and
            Cookies Policy.
          </p>

          <Divider className='my-6 border border-gray-400' />
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>WARRANTIES AND LIABILITY</h4>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            Each User is personally responsible for configuring the telecommunications resources that allow access to
            the Website or App, as well as for covering connection and equipment costs for Internet access and use of
            the Website or App. Deligo shall not be held responsible for any damage any User may suffer as a result of
            use of the Website or the App. In addition, Deligo declines any responsibility for any indirect damages,
            regardless of their cause, origin, nature or consequences, including costs that may result from the
            acquisition of products offered on the Website or App, loss of profits, clients, data or other loss of
            intangible assets that may result from anyone's access to our Website or App or the impossibility of
            accessing them, or from the reliability attributed to any information that results directly or indirectly
            from them. Deligo is not responsible for the delivery of the order, including the real and estimated times,
            or the condition of the products, as these parameters depend on the Establishments and the Riders and are
            not within the control of Deligo. Deligo is not liable for failure to comply with the obligations set forth
            herein if the failure to comply is due to any act of any third party, even if foreseeable, results from any
            fault of the User, or from a force majeure event, or any other event that is not reasonably within the
            control of Deligo. Deligo assumes no responsibility for any failure or non-conformity of its services caused
            by circumstances beyond its control. These circumstances may include, but are not limited to, failures in
            the functioning of the Website or App resulting from the law, acts of the State or public authorities, acts
            of war, terrorism, strikes, physical blockades and natural disasters. The information available on our
            Website or App is provided “as is” without any type of warranty, express or implied, particularly in
            relation to the integrity, accuracy, timeliness, non-infringement, availability, reliability or completeness
            of the information, products, or services contained on our Website or App or its suitability for the use
            that the User intends to make. Deligo rejects any responsibility for any direct, indirect and/or accidental
            damages resulting from the User's use or inability to use the content and services contained on our Website
            or App.
          </p>

          <Divider className='my-6 border border-gray-400' />
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>
            COMPLAINTS AND SETTLEMENT OF DISPUTES
          </h4>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            The User may submit complaints regarding the Website or the App, in writing to Deligo’s customer service.
            All complaints regarding the products purchased or the order shall be addressed exclusively to the
            respective Establishments. Users may resort to alternative dispute resolution bodies. In Portugal, the
            following entities are available:
          </p>
          <ul className='ml-6 list-decimal'>
            <li>
              National Centre for Consumer Conflict Information and Arbitration (CNIACC) –{' '}
              <a href='https://www.cniacc.pt/pt' target='_blank' rel='noopener noreferrer'>
                https://www.cniacc.pt/pt
              </a>
            </li>
            <li>
              Consumer Conflict Arbitration Centre for the Coimbra Region (CACRC) –{' '}
              <a href='https://cacrc.pt' target='_blank' rel='noopener noreferrer'>
                https://cacrc.pt
              </a>
            </li>
            <li>
              Lisbon Consumer Conflict Arbitration Centre (CACCL) –{' '}
              <a href='https://www.centroarbitragemlisboa.pt/' target='_blank' rel='noopener noreferrer'>
                https://www.centroarbitragemlisboa.pt/
              </a>
            </li>
            <li>
              Arbitration Centre of the Autonomous University of Lisbon (CAUAL) –{' '}
              <a href='https://arbitragem.grupoautonoma.pt/' target='_blank' rel='noopener noreferrer'>
                https://arbitragem.grupoautonoma.pt/
              </a>
            </li>
            <li>
              Consumer Conflict Arbitration Centre of the Autonomous Region of Madeira (CACC RAM) –{' '}
              <a href='https://www.madeira.gov.pt/cacc/' target='_blank' rel='noopener noreferrer'>
                https://www.madeira.gov.pt/cacc/
              </a>
            </li>
            <li>
              Porto Consumer Information and Arbitration Centre (CICAP) –{' '}
              <a href='https://cicap.pt/' target='_blank' rel='noopener noreferrer'>
                https://cicap.pt/
              </a>
            </li>
            <li>
              TRIAVE – Consumer Conflict Arbitration Centre of the Ave, Tâmega and Sousa Regions –{' '}
              <a href='https://www.triave.pt/' target='_blank' rel='noopener noreferrer'>
                https://www.triave.pt/
              </a>
            </li>
            <li>
              CIAB – Consumer Information, Mediation and Arbitration Centre – Consumer Arbitration Court –{' '}
              <a href='https://ciab.pt/' target='_blank' rel='noopener noreferrer'>
                https://ciab.pt/
              </a>
            </li>
            <li>
              Algarve Consumer Conflict Arbitration Centre –{' '}
              <a href='https://www.consumoalgarve.pt/index.php/pt/' target='_blank' rel='noopener noreferrer'>
                https://www.consumoalgarve.pt/index.php/pt/
              </a>
            </li>
          </ul>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            Consumer disputes of low economic value (up to € 5,000.00) are subject to necessary arbitration, and the
            Service Provider is obliged to accept their resolution by arbitration if the Consumer submits such disputes
            to one of the alternative dispute resolution entities.
          </p>

          <Divider className='my-6 border border-gray-400' />
          <h4 className='font-semibold text-deligo-600 dark:text-slate-200 mb-3'>FINAL PROVISIONS</h4>
          <p className='text-sm text-gray-700 dark:text-slate-200'>
            Unless otherwise required by law, any disputes arising in connection with these Terms and Conditions shall
            be governed by the laws of Portugal. If one or more provisions of these Terms and Conditions are annulled or
            declared void as such by application of any law, regulation or as a result of a final decision of a
            competent court, the remaining provisions will remain in full force and effect. These Terms and Conditions
            may be updated at any time. Therefore, we recommend that you visit this document regularly. Each order
            placed is subject to the Terms and Conditions in force at that moment. Whenever there is a change to these
            Terms and Conditions, we will publish them on this page. Furthermore, if the changes can impact the
            relationship between Deligo and the Users, we will publish a more detailed notice and/or notify you by
            email, if you have an Account.
          </p>
        </Typography>
      </Paper>
    </Paper>
  </Box>
)

export default PrivacyPolicy
