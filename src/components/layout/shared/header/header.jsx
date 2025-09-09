'use client'
import React, { useEffect, useState } from 'react'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

//import query from 'jquery'

import axios from 'axios'

import GoogleTranslate from '@components/layout/shared/GoogleTranslate'
import LocationFetcher from '@components/layout/shared/LocationFetcher'
import AccountMenuItem from '@components/layout/shared/AccountMenuItem' // If both files are in the same folder

import Phonenumber from '@components/layout/shared/Phonenumber'
import Emailaddress from '@components/layout/shared/Emailaddress'

const HeaderOne = () => {
  let pathname = usePathname()
  const [scroll, setScroll] = useState(false)
  const [categories, setCategories] = useState([])

  const [cartProductCount, SetCartProductCount] = useState('')
  const [userId, setUserId] = useState('')

  useEffect(() => {
    const tokenData = localStorage.getItem('user')

    let intervalId

    const countCartProduct = async userId => {
      try {
        const response = await axios.post('/api/product/cart/count', { userId })

        SetCartProductCount(response.data.count)
      } catch (error) {
        console.error('Failed to count cart products:', error)
      }
    }

    if (tokenData) {
      const token = JSON.parse(tokenData)
      const userIdFromToken = token.userID || ''

      setUserId(userIdFromToken)
      countCartProduct(userIdFromToken) // Initial fetch

      // ⏱️ Start polling every 10 seconds
      intervalId = setInterval(() => {
        countCartProduct(userIdFromToken)
      }, 10000)
    }

    return () => {
      // 🧹 Cleanup interval on component unmount
      if (intervalId) clearInterval(intervalId)
    }
  }, [])

  useEffect(() => {
    // const tokenData = localStorage.getItem("user");
    // const token = JSON.parse(tokenData);
    // const userIdFromToken = token.userID || "";
    // setUserId(userIdFromToken);
    // const countCartProduct = async (userId) => {
    //   try {
    //     const response = await axios.post("/api/product/cart/count", {
    //       userId,
    //     });
    //     SetCartProductCount(response.data.count); // Make sure this matches backend key
    //     console.log("Cart count response:", response.data);
    //   } catch (error) {
    //     console.error("Failed to count cart products:", error);
    //   }
    // };

    const fetchCategories = async () => {
      try {
        const response = await axios.get('/api/categories')

        setCategories(response.data)
      } catch (error) {
        console.error('Failed to fetch categories:', error)
      }
    }

    // ✅ call fetchCategories
    fetchCategories()

    //countCartProduct(userIdFromToken);
  }, [])

  //   useEffect(() => {
  //     if (typeof window !== 'undefined') {
  //       const handleScroll = () => {
  //         setScroll(window.pageYOffset > 150)
  //       }

  //       // Attach the scroll event listener
  //       window.addEventListener('scroll', handleScroll)

  //       // Initialize Select2
  //       const selectElement = query('.js-example-basic-single')

  //       selectElement.select2()

  //       // Cleanup function
  //       return () => {
  //         // Remove the scroll event listener
  //         window.removeEventListener('scroll', handleScroll)

  //         // Destroy Select2 instance if it exists
  //         if (selectElement.data('select2')) {
  //           selectElement.select2('destroy')
  //         }
  //       }
  //     }
  //   }, [])

  // Set the default language
  const [selectedLanguage, setSelectedLanguage] = useState('Eng')

  const handleLanguageChange = language => {
    setSelectedLanguage(language)
  }

  // Set the default currency
  const [selectedCurrency, setSelectedCurrency] = useState('EURO')

  const handleCurrencyChange = currency => {
    setSelectedCurrency(currency)
  }

  // Mobile menu support
  const [menuActive, setMenuActive] = useState(false)
  const [activeIndex, setActiveIndex] = useState(null)

  const handleMenuClick = index => {
    setActiveIndex(activeIndex === index ? null : index)
  }

  const handleMenuToggle = () => {
    setMenuActive(!menuActive)
  }

  // Search control support
  const [activeSearch, setActiveSearch] = useState(false)

  const handleSearchToggle = () => {
    setActiveSearch(!activeSearch)
  }

  // category control support
  const [activeCategory, setActiveCategory] = useState(false)

  const handleCategoryToggle = () => {
    setActiveCategory(!activeCategory)
  }

  const [activeIndexCat, setActiveIndexCat] = useState(null)

  const handleCatClick = index => {
    setActiveIndexCat(activeIndexCat === index ? null : index)
  }

  return (
    <>
      <div className='overlay' />
      <div className={`side-overlay ${(menuActive || activeCategory) && 'show'}`} />
      {/* ==================== Search Box Start Here ==================== */}
      <form action='#' className={`search-box ${activeSearch && 'active'}`}>
        <button
          onClick={handleSearchToggle}
          type='button'
          className='search-box__close position-absolute inset-block-start-0 inset-inline-end-0 m-16 w-48 h-48 border border-gray-100 rounded-circle flex-center text-white hover-text-gray-800 hover-bg-white text-2xl transition-1'
        >
          <i className='ph ph-x' />
        </button>
        <div className='container'>
          <div className='position-relative'>
            <input
              type='text'
              className='form-control py-16 px-24 text-xl rounded-pill pe-64'
              placeholder='Search for a product or brand'
            />
            <button
              type='submit'
              className='w-48 h-48 bg-main-600 rounded-circle flex-center text-xl text-white position-absolute top-50 translate-middle-y inset-inline-end-0 me-8'
            >
              <i className='ph ph-magnifying-glass' />
            </button>
          </div>
        </div>
      </form>
      {/* ==================== Search Box End Here ==================== */}
      {/* ==================== Mobile Menu Start Here ==================== */}
      <div className={`mobile-menu scroll-sm d-lg-none d-block ${menuActive && 'active'}`}>
        <button
          onClick={() => {
            handleMenuToggle()
            setActiveIndex(null)
          }}
          type='button'
          className='close-button'
        >
          <i className='ph ph-x' />{' '}
        </button>
        <div className='mobile-menu__inner'>
          <Link href='/' className='mobile-menu__logo'>
            <img src='assets/images/logo/logo.png' alt='Logo' />
          </Link>
          <div className='mobile-menu__menu'>
            {/* Nav Menu Start */}
            <ul className='nav-menu flex-align nav-menu--mobile'>
              {/* Home Menu */}
              <li
                onClick={() => handleMenuClick(0)}
                className={`on-hover-item nav-menu__item has-submenu ${activeIndex === 0 ? 'd-block' : ''}`}
              >
                <Link href='#' className='nav-menu__link'>
                  Home
                </Link>
                <ul
                  className={`on-hover-dropdown common-dropdown nav-submenu scroll-sm ${
                    activeIndex === 0 ? 'open' : ''
                  }`}
                >
                  <li className='common-dropdown__item nav-submenu__item'>
                    <Link
                      href='/'
                      className='common-dropdown__link nav-submenu__link hover-bg-neutral-100'
                      onClick={() => setActiveIndex(null)}
                    >
                      {' '}
                      Home Grocery
                    </Link>
                  </li>
                  <li className='common-dropdown__item nav-submenu__item'>
                    <Link
                      href='/index-two'
                      className='common-dropdown__link nav-submenu__link hover-bg-neutral-100'
                      onClick={() => setActiveIndex(null)}
                    >
                      {' '}
                      Home Electronics
                    </Link>
                  </li>
                  <li className='common-dropdown__item nav-submenu__item'>
                    <Link
                      href='/index-three'
                      className='common-dropdown__link nav-submenu__link hover-bg-neutral-100'
                      onClick={() => setActiveIndex(null)}
                    >
                      Home Fashion
                    </Link>
                  </li>
                </ul>
              </li>

              {/* Shop Menu */}
              <li
                onClick={() => handleMenuClick(1)}
                className={`on-hover-item nav-menu__item has-submenu ${activeIndex === 1 ? 'd-block' : ''}`}
              >
                <Link href='#' className='nav-menu__link'>
                  Shop
                </Link>
                <ul
                  className={`on-hover-dropdown common-dropdown nav-submenu scroll-sm ${
                    activeIndex === 1 ? 'open' : ''
                  }`}
                >
                  <li className='common-dropdown__item nav-submenu__item'>
                    <Link
                      href='/shop'
                      className='common-dropdown__link nav-submenu__link hover-bg-neutral-100'
                      onClick={() => setActiveIndex(null)}
                    >
                      {' '}
                      Shop
                    </Link>
                  </li>
                  <li className='common-dropdown__item nav-submenu__item'>
                    <Link
                      href='/product-details'
                      className='common-dropdown__link nav-submenu__link hover-bg-neutral-100'
                      onClick={() => setActiveIndex(null)}
                    >
                      {' '}
                      Shop Details
                    </Link>
                  </li>
                  <li className='common-dropdown__item nav-submenu__item'>
                    <Link
                      href='/product-details-two'
                      className='common-dropdown__link nav-submenu__link hover-bg-neutral-100'
                      onClick={() => setActiveIndex(null)}
                    >
                      {' '}
                      Shop Details Two
                    </Link>
                  </li>
                </ul>
              </li>

              {/* Pages Menu */}
              <li
                onClick={() => handleMenuClick(2)}
                className={`on-hover-item nav-menu__item has-submenu ${activeIndex === 2 ? 'd-block' : ''}`}
              >
                <span className='badge-notification bg-warning-600 text-white text-sm py-2 px-8 rounded-4'>New</span>
                <Link href='#' className='nav-menu__link'>
                  Pages
                </Link>
                <ul
                  className={`on-hover-dropdown common-dropdown nav-submenu scroll-sm ${
                    activeIndex === 2 ? 'open' : ''
                  }`}
                >
                  <li className='common-dropdown__item nav-submenu__item'>
                    <Link
                      href='/cart'
                      className='common-dropdown__link nav-submenu__link hover-bg-neutral-100'
                      onClick={() => setActiveIndex(null)}
                    >
                      {' '}
                      Cart
                    </Link>
                  </li>
                  <li className='common-dropdown__item nav-submenu__item'>
                    <Link
                      href='/wishlist'
                      className='common-dropdown__link nav-submenu__link hover-bg-neutral-100'
                      onClick={() => setActiveIndex(null)}
                    >
                      Wishlist
                    </Link>
                  </li>
                  <li className='common-dropdown__item nav-submenu__item'>
                    <Link
                      href='/checkout'
                      className='common-dropdown__link nav-submenu__link hover-bg-neutral-100'
                      onClick={() => setActiveIndex(null)}
                    >
                      {' '}
                      Checkout{' '}
                    </Link>
                  </li>
                  <li className='common-dropdown__item nav-submenu__item'>
                    <Link
                      href='/become-seller'
                      className='common-dropdown__link nav-submenu__link hover-bg-neutral-100'
                      onClick={() => setActiveIndex(null)}
                    >
                      Become Seller
                    </Link>
                  </li>
                  <li className='common-dropdown__item nav-submenu__item'>
                    <Link
                      href='/account'
                      className='common-dropdown__link nav-submenu__link hover-bg-neutral-100'
                      onClick={() => setActiveIndex(null)}
                    >
                      {' '}
                      Account
                    </Link>
                  </li>
                </ul>
              </li>

              {/* Vendors Menu */}
              <li
                onClick={() => handleMenuClick(3)}
                className={`on-hover-item nav-menu__item has-submenu ${activeIndex === 3 ? 'd-block' : ''}`}
              >
                <span className='badge-notification bg-tertiary-600 text-white text-sm py-2 px-8 rounded-4'>New</span>
                <Link href='#' className='nav-menu__link'>
                  Vendors
                </Link>
                <ul
                  className={`on-hover-dropdown common-dropdown nav-submenu scroll-sm ${
                    activeIndex === 3 ? 'open' : ''
                  }`}
                >
                  <li className='common-dropdown__item nav-submenu__item'>
                    <Link
                      href='/vendor'
                      className='common-dropdown__link nav-submenu__link hover-bg-neutral-100'
                      onClick={() => setActiveIndex(null)}
                    >
                      Vendors
                    </Link>
                  </li>
                  <li className='common-dropdown__item nav-submenu__item'>
                    <Link
                      href='/vendor-details'
                      className='common-dropdown__link nav-submenu__link hover-bg-neutral-100'
                      onClick={() => setActiveIndex(null)}
                    >
                      Vendor Details
                    </Link>
                  </li>
                  <li className='common-dropdown__item nav-submenu__item'>
                    <Link
                      href='/vendor-two'
                      className='common-dropdown__link nav-submenu__link hover-bg-neutral-100'
                      onClick={() => setActiveIndex(null)}
                    >
                      Vendors Two
                    </Link>
                  </li>
                  <li className='common-dropdown__item nav-submenu__item'>
                    <Link
                      href='/vendor-two-details'
                      className='common-dropdown__link nav-submenu__link hover-bg-neutral-100'
                      onClick={() => setActiveIndex(null)}
                    >
                      Vendors Two Details
                    </Link>
                  </li>
                </ul>
              </li>

              {/* Blog Menu */}
              <li
                onClick={() => handleMenuClick(4)}
                className={`on-hover-item nav-menu__item has-submenu ${activeIndex === 4 ? 'd-block' : ''}`}
              >
                <Link href='#' className='nav-menu__link'>
                  Blog
                </Link>
                <ul
                  className={`on-hover-dropdown common-dropdown nav-submenu scroll-sm ${
                    activeIndex === 4 ? 'open' : ''
                  }`}
                >
                  <li className='common-dropdown__item nav-submenu__item'>
                    <Link
                      href='/blog'
                      className='common-dropdown__link nav-submenu__link hover-bg-neutral-100'
                      onClick={() => setActiveIndex(null)}
                    >
                      {' '}
                      Blog
                    </Link>
                  </li>
                  <li className='common-dropdown__item nav-submenu__item'>
                    <Link
                      href='/blog-details'
                      className='common-dropdown__link nav-submenu__link hover-bg-neutral-100'
                      onClick={() => setActiveIndex(null)}
                    >
                      {' '}
                      Blog Details
                    </Link>
                  </li>
                </ul>
              </li>
              <li className='nav-menu__item'>
                <Link href='/shop' className='nav-menu__link' onClick={() => setActiveIndex(null)}>
                  Shop
                </Link>
              </li>

              {/* Contact Us Menu */}
              <li className='nav-menu__item'>
                <Link href='/contact' className='nav-menu__link' onClick={() => setActiveIndex(null)}>
                  Contact Us
                </Link>
              </li>
            </ul>
            {/* Nav Menu End */}
          </div>
        </div>
      </div>
      {/* ==================== Mobile Menu End Here ==================== */}
      {/* ======================= Middle Top Start ========================= */}
      <div className='header-top bg-main-600 flex-between'>
        <div className='container container-lg'>
          <div className='flex-between flex-wrap gap-8'>
            <ul className='flex-align flex-wrap d-none d-md-flex'>
              <li className='border-right-item'>
                <Link href='#' className='text-white text-sm hover-text-decoration-underline'>
                  About us
                </Link>
              </li>
              {/* <li className='border-right-item'>
                <Link
                  href='#'
                  className='text-white text-sm hover-text-decoration-underline'
                >
                  Free Delivery
                </Link>
              </li> */}
              <li className='border-right-item'>
                <Link href='#' className='text-white text-sm hover-text-decoration-underline'>
                  Returns Policy
                </Link>
              </li>
            </ul>
            <ul className='header-top__right flex-align flex-wrap'>
              <li className='on-hover-item border-right-item border-right-item-sm-space has-submenu arrow-white'>
                <Link href='#' className='text-white text-sm py-8'>
                  Help Center
                </Link>

                <ul className='on-hover-dropdown common-dropdown common-dropdown--sm max-h-200 scroll-sm px-0 py-8'>
                  <li className='nav-submenu__item'>
                    <Link
                      href='#'
                      className='nav-submenu__link hover-bg-gray-100 text-gray-500 text-xs py-6 px-16 flex-align gap-8 rounded-0'
                    >
                      <span className='text-sm d-flex'>
                        <i className='ph ph-headset' />
                      </span>
                      Call Center
                    </Link>
                  </li>
                  <li className='nav-submenu__item'>
                    <Link
                      href='#'
                      className='nav-submenu__link hover-bg-gray-100 text-gray-500 text-xs py-6 px-16 flex-align gap-8 rounded-0'
                    >
                      <span className='text-sm d-flex'>
                        <i className='ph ph-chat-circle-dots' />
                      </span>
                      Live Chat
                    </Link>
                  </li>
                </ul>
              </li>
              <li className='on-hover-item border-right-item border-right-item-sm-space has-submenu arrow-white'>
                {/* Language Selector */}
                <GoogleTranslate />
              </li>
              <li className='on-hover-item border-right-item border-right-item-sm-space has-submenu arrow-white'>
                {/* Display the selected currency */}
                <Link href='#' className='selected-text text-white text-sm py-8'>
                  {selectedCurrency}
                </Link>
                <ul className='selectable-text-list on-hover-dropdown common-dropdown common-dropdown--sm max-h-200 scroll-sm px-0 py-8'>
                  <li>
                    <Link
                      href='#'
                      className='hover-bg-gray-100 text-gray-500 text-xs py-6 px-16 flex-align gap-8 rounded-0'
                      onClick={() => handleCurrencyChange('EURO')}
                    >
                      <img
                        src='assets/images/thumbs/flag4.png'
                        alt=''
                        className='w-16 h-12 rounded-4 border border-gray-100'
                      />
                      EURO
                    </Link>
                  </li>
                </ul>
              </li>
              <AccountMenuItem />

              {/*
              <li className='border-right-item'>
                <Link
                  href='/account'
                  className='text-white text-sm py-8 flex-align gap-6'
                >
                  <span className='icon text-md d-flex'>
                    {" "}
                    <i className='ph ph-user-circle' />{" "}
                  </span>
                  <span className='hover-text-decoration-underline'>
                    My Account
                  </span>
                </Link>
              </li>
             */}
            </ul>
          </div>
        </div>
      </div>
      {/* ======================= Middle Top End ========================= */}
      {/* ======================= Middle Header Start ========================= */}
      <header className='header-middle bg-color-one border-bottom border-gray-100'>
        <div className='container container-lg'>
          <nav className='header-inner flex-between'>
            {/* Logo Start */}
            <div className='logo'>
              <Link href='/' className='link'>
                <img src='assets/images/logo/logo.png' alt='Logo' />
              </Link>
            </div>
            {/* Logo End  */}
            {/* form location Start */}
            <form action='#' className='flex-align flex-wrap form-location-wrapper'>
              <div className='search-category d-flex h-48 select-border-end-0 radius-end-0 search-form d-sm-flex d-none'>
                <select className='js-example-basic-single border border-gray-200 border-end-0' name='category'>
                  <option value=''>All Categories</option>
                  {categories.map(cat => (
                    <option key={cat.cid} value={cat.cid}>
                      {cat.category_name}
                    </option>
                  ))}
                </select>
                <div className='search-form__wrapper position-relative'>
                  <input
                    type='text'
                    className='search-form__input common-input py-13 ps-16 pe-18 rounded-end-pill pe-44'
                    placeholder='Search for a product or brand'
                  />
                  <button
                    type='submit'
                    className='w-32 h-32 bg-main-600 rounded-circle flex-center text-xl text-white position-absolute top-50 translate-middle-y inset-inline-end-0 me-8'
                  >
                    <i className='ph ph-magnifying-glass' />
                  </button>
                </div>
              </div>
              <div className='location-box bg-white flex-align gap-8 py-6 px-16 rounded-pill border border-gray-100'>
                <span className='text-gray-900 text-xl d-xs-flex d-none'>
                  <i className='ph ph-map-pin' />
                </span>
                <div className='line-height-1'>
                  <div className='line-height-1'>
                    <LocationFetcher />
                  </div>
                </div>
              </div>
            </form>
            {/* form location start */}
            {/* Header Middle Right start */}
            <div className='header-right flex-align d-lg-block d-none'>
              <div className='flex-align flex-wrap gap-12'>
                <button type='button' className='search-icon flex-align d-lg-none d-flex gap-4 item-hover'>
                  <span className='text-2xl text-gray-700 d-flex position-relative item-hover__text'>
                    <i className='ph ph-magnifying-glass' />
                  </span>
                </button>
                {/*<Link href='/wishlist' className='flex-align gap-4 item-hover'>
                  <span className='text-2xl text-gray-700 d-flex position-relative me-6 mt-6 item-hover__text'>
                    <i className='ph ph-heart' />
                    <span className='w-16 h-16 flex-center rounded-circle bg-main-600 text-white text-xs position-absolute top-n6 end-n4'>
                      2
                    </span>
                  </span>
                  <span className='text-md text-gray-500 item-hover__text d-none d-lg-flex'>
                    Wishlist
                  </span>
                </Link>*/}
                <Link href='/cart' className='flex-align gap-4 item-hover'>
                  <span className='text-2xl text-gray-700 d-flex position-relative me-6 mt-6 item-hover__text'>
                    <i className='ph ph-shopping-cart-simple' />
                    <span className='w-16 h-16 flex-center rounded-circle bg-main-600 text-white text-xs position-absolute top-n6 end-n4'>
                      {cartProductCount}
                    </span>
                  </span>
                  <span className='text-md text-gray-500 item-hover__text d-none d-lg-flex'>Cart</span>
                </Link>
              </div>
            </div>
            {/* Header Middle Right End  */}
          </nav>
        </div>
      </header>
      {/* ======================= Middle Header End ========================= */}
      {/* ==================== Header Start Here ==================== */}
      <header className={`header bg-white border-bottom border-gray-100 ${scroll && 'fixed-header'}`}>
        <div className='container container-lg'>
          <nav className='header-inner d-flex justify-content-between gap-8'>
            <div className='flex-align menu-category-wrapper'>
              {/* Category Dropdown Start */}
              <div className='category on-hover-item'>
                <button
                  onClick={handleCategoryToggle}
                  type='button'
                  className='category__button flex-align gap-8 fw-medium p-16 border-end border-start border-gray-100 text-heading'
                >
                  <span className='icon text-2xl d-xs-flex d-none'>
                    <i className='ph ph-dots-nine' />
                  </span>
                  <span className='d-sm-flex d-none'>All</span> Categories
                  <span className='arrow-icon text-xl d-flex'>
                    <i className='ph ph-caret-down' />
                  </span>
                </button>
                <div
                  className={`responsive-dropdown cat on-hover-dropdown common-dropdown nav-submenu p-0 submenus-submenu-wrapper ${
                    activeCategory && 'active'
                  }`}
                >
                  <button
                    onClick={() => {
                      handleCategoryToggle()
                      setActiveIndexCat(null)
                    }}
                    type='button'
                    className='close-responsive-dropdown rounded-circle text-xl position-absolute inset-inline-end-0 inset-block-start-0 mt-4 me-8 d-lg-none d-flex'
                  >
                    {' '}
                    <i className='ph ph-x' />{' '}
                  </button>
                  {/* Logo Start */}
                  <div className='logo px-16 d-lg-none d-block'>
                    <Link href='/' className='link'>
                      <img src='assets/images/logo/logo.png' alt='Logo' />
                    </Link>
                  </div>
                  {/* Logo End */}
                  <ul className='scroll-sm p-0 py-8 w-300 max-h-400 overflow-y-auto'>
                    {categories.length > 0 ? (
                      categories.map(cat => (
                        <li key={cat.cid}>
                          <Link
                            href={`/shop?category=${cat.cid}`}
                            className='text-gray-500 text-15 py-12 px-16 flex-align gap-8 rounded-0'
                          >
                            <span className='text-xl d-flex'>
                              <i className='ph ph-tag' />
                            </span>
                            <span>{cat.category_name}</span>
                          </Link>
                        </li>
                      ))
                    ) : (
                      <li className='text-center text-gray-500 py-12'>No active categories</li>
                    )}
                  </ul>
                </div>
              </div>
              {/* Category Dropdown End  */}
              {/* Menu Start  */}
              <div className='header-menu d-lg-block d-none'>
                {/* Nav Menu Start */}
                <ul className='nav-menu flex-align '>
                  <li className='on-hover-item nav-menu__item has-submenu'>
                    <Link href='#' className='nav-menu__link'>
                      Home
                    </Link>
                    <ul className='on-hover-dropdown common-dropdown nav-submenu scroll-sm'>
                      <li className='common-dropdown__item nav-submenu__item'>
                        <Link
                          href='/'
                          scroll={false}
                          className={`common-dropdown__link nav-submenu__link hover-bg-neutral-100 ${
                            pathname == '/' && 'activePage'
                          } `}
                        >
                          Home Grocery
                        </Link>
                      </li>
                      <li className='common-dropdown__item nav-submenu__item'>
                        <Link
                          href='/index-two'
                          scroll={false}
                          className={`common-dropdown__link nav-submenu__link hover-bg-neutral-100 ${
                            pathname == '/index-two' && 'activePage'
                          } `}
                        >
                          {' '}
                          Home Electronics
                        </Link>
                      </li>
                      <li className='common-dropdown__item nav-submenu__item'>
                        <Link
                          href='/index-three'
                          scroll={false}
                          className={`common-dropdown__link nav-submenu__link hover-bg-neutral-100 ${
                            pathname == '/index-three' && 'activePage'
                          } `}
                        >
                          Home Fashion
                        </Link>
                      </li>
                    </ul>
                  </li>
                  {/* <li className='on-hover-item nav-menu__item has-submenu'>
                    <Link href='#' className='nav-menu__link'>
                      Shop
                    </Link>
                    <ul className='on-hover-dropdown common-dropdown nav-submenu scroll-sm'>
                      <li className='common-dropdown__item nav-submenu__item'>
                        <Link
                          href='/shop'
                          scroll={false}
                          className={`common-dropdown__link nav-submenu__link hover-bg-neutral-100 ${
                            pathname == "/shop" && "activePage"
                          } `}
                        >
                          {" "}
                          Shop
                        </Link>
                      </li>
                      <li className='common-dropdown__item nav-submenu__item'>
                        <Link
                          href='/product-details'
                          scroll={false}
                          className={`common-dropdown__link nav-submenu__link hover-bg-neutral-100 ${
                            pathname == "/product-details" && "activePage"
                          } `}
                        >
                          {" "}
                          Shop Details
                        </Link>
                      </li>
                      <li className='common-dropdown__item nav-submenu__item'>
                        <Link
                          href='/product-details-two'
                          scroll={false}
                          className={`common-dropdown__link nav-submenu__link hover-bg-neutral-100 ${
                            pathname == "/product-details-two" && "activePage"
                          } `}
                        >
                          {" "}
                          Shop Details Two
                        </Link>
                      </li>
                    </ul>
                  </li> */}
                  {/* <li className='on-hover-item nav-menu__item has-submenu'>
                    <span className='badge-notification bg-warning-600 text-white text-sm py-2 px-8 rounded-4'>
                      New
                    </span>
                    <Link href='#' className='nav-menu__link'>
                      Pages
                    </Link>
                    <ul className='on-hover-dropdown common-dropdown nav-submenu scroll-sm'>
                      <li className='common-dropdown__item nav-submenu__item'>
                        <Link
                          href='/cart'
                          scroll={false}
                          className={`common-dropdown__link nav-submenu__link hover-bg-neutral-100 ${
                            pathname == "/cart" && "activePage"
                          } `}
                        >
                          {" "}
                          Cart
                        </Link>
                      </li>
                      <li className='common-dropdown__item nav-submenu__item'>
                        <Link
                          href='/wishlist'
                          scroll={false}
                          className={`common-dropdown__link nav-submenu__link hover-bg-neutral-100 ${
                            pathname == "/wishlist" && "activePage"
                          } `}
                        >
                          Wishlist
                        </Link>
                      </li>
                      <li className='common-dropdown__item nav-submenu__item'>
                        <Link
                          href='/checkout'
                          scroll={false}
                          className={`common-dropdown__link nav-submenu__link hover-bg-neutral-100 ${
                            pathname == "/checkout" && "activePage"
                          } `}
                        >
                          {" "}
                          Checkout{" "}
                        </Link>
                      </li>

                      <li className='common-dropdown__item nav-submenu__item'>
                        <Link
                          href='/become-seller'
                          scroll={false}
                          className={`common-dropdown__link nav-submenu__link hover-bg-neutral-100 ${
                            pathname == "/become-seller" && "activePage"
                          } `}
                        >
                          Become Seller
                        </Link>
                      </li>
                      <li className='common-dropdown__item nav-submenu__item'>
                        <Link
                          href='/account'
                          scroll={false}
                          className={`common-dropdown__link nav-submenu__link hover-bg-neutral-100 ${
                            pathname == "/account" && "activePage"
                          } `}
                        >
                          {" "}
                          Account
                        </Link>
                      </li>
                    </ul>
                  </li> */}
                  {/* <li className='on-hover-item nav-menu__item has-submenu'>
                    <span className='badge-notification bg-tertiary-600 text-white text-sm py-2 px-8 rounded-4'>
                      New
                    </span>
                    <Link href='#' className='nav-menu__link'>
                      Vendors
                    </Link>
                    <ul className='on-hover-dropdown common-dropdown nav-submenu scroll-sm'>
                      <li className='common-dropdown__item nav-submenu__item'>
                        <Link
                          href='/vendor'
                          scroll={false}
                          className={`common-dropdown__link nav-submenu__link hover-bg-neutral-100 ${
                            pathname == "/vendor" && "activePage"
                          } `}
                        >
                          Vendors
                        </Link>
                      </li>
                      <li className='common-dropdown__item nav-submenu__item'>
                        <Link
                          href='/vendor-details'
                          scroll={false}
                          className={`common-dropdown__link nav-submenu__link hover-bg-neutral-100 ${
                            pathname == "/vendor-details" && "activePage"
                          } `}
                        >
                          Vendor Details
                        </Link>
                      </li>
                      <li className='common-dropdown__item nav-submenu__item'>
                        <Link
                          href='/vendor-two'
                          scroll={false}
                          className={`common-dropdown__link nav-submenu__link hover-bg-neutral-100 ${
                            pathname == "/vendor-two" && "activePage"
                          } `}
                        >
                          Vendors Two
                        </Link>
                      </li>

                      <li className='common-dropdown__item nav-submenu__item'>
                        <Link
                          href='/vendor-two-details'
                          scroll={false}
                          className={`common-dropdown__link nav-submenu__link hover-bg-neutral-100 ${
                            pathname == "/vendor-two-details" && "activePage"
                          } `}
                        >
                          Vendors Two Details
                        </Link>
                      </li>
                    </ul>
                  </li> */}
                  {/* <li className='on-hover-item nav-menu__item has-submenu'>
                    <Link href='#' className='nav-menu__link'>
                      Blog
                    </Link>
                    <ul className='on-hover-dropdown common-dropdown nav-submenu scroll-sm'>
                      <li className='common-dropdown__item nav-submenu__item'>
                        <Link
                          href='/blog'
                          scroll={false}
                          className={`common-dropdown__link nav-submenu__link hover-bg-neutral-100 ${
                            pathname == "/blog" && "activePage"
                          } `}
                        >
                          {" "}
                          Blog
                        </Link>
                      </li>
                      <li className='common-dropdown__item nav-submenu__item'>
                        <Link
                          href='/blog-details'
                          scroll={false}
                          className={`common-dropdown__link nav-submenu__link hover-bg-neutral-100 ${
                            pathname == "/blog-details" && "activePage"
                          } `}
                        >
                          {" "}
                          Blog Details
                        </Link>
                      </li>
                    </ul>
                  </li> */}
                  <li className='nav-menu__item'>
                    <Link href='/shop' className='nav-menu__link' onClick={() => setActiveIndex(null)}>
                      Shop
                    </Link>
                  </li>
                  <li className='nav-menu__item'>
                    <Link
                      href='/contact'
                      scroll={false}
                      className={`nav-menu__link ${pathname == '/contact' && 'activePage'} `}
                    >
                      Contact Us
                    </Link>
                  </li>
                </ul>
                {/* Nav Menu End */}
              </div>
              {/* Menu End  */}
            </div>
            {/* Header Right start */}
            <div className='header-right flex-align'>
              <a
                href='tel:01234567890'
                className='bg-main-600 text-white p-12 h-100 hover-bg-main-800 flex-align gap-8 text-lg d-lg-flex d-none'
              >
                <div className='d-flex text-32'>
                  <i className='ph ph-phone-call' />
                </div>
                <Phonenumber />
              </a>
              <div className='me-16 d-lg-none d-block'>
                <div className='flex-align flex-wrap gap-12'>
                  {/*   <button
                    onClick={handleSearchToggle}
                    type='button'
                    className='search-icon flex-align d-lg-none d-flex gap-4 item-hover'
                  >
                    <span className='text-2xl text-gray-700 d-flex position-relative item-hover__text'>
                      <i className='ph ph-magnifying-glass' />
                    </span>
                  </button>
                 <Link
                    href='/wishlist'
                    className='flex-align gap-4 item-hover'
                  >
                    <span className='text-2xl text-gray-700 d-flex position-relative me-6 mt-6 item-hover__text'>
                      <i className='ph ph-heart' />
                      <span className='w-16 h-16 flex-center rounded-circle bg-main-600 text-white text-xs position-absolute top-n6 end-n4'>
                        2
                      </span>
                    </span>
                    <span className='text-md text-gray-500 item-hover__text d-none d-lg-flex'>
                      Wishlist
                    </span>
                  </Link>*/}
                  <Link href='/cart' className='flex-align gap-4 item-hover'>
                    <span className='text-2xl text-gray-700 d-flex position-relative me-6 mt-6 item-hover__text'>
                      <i className='ph ph-shopping-cart-simple' />
                      <span className='w-16 h-16 flex-center rounded-circle bg-main-600 text-white text-xs position-absolute top-n6 end-n4'>
                        4
                      </span>
                    </span>
                    <span className='text-md text-gray-500 item-hover__text d-none d-lg-flex'>Cart</span>
                  </Link>
                </div>
              </div>
              <button
                onClick={handleMenuToggle}
                type='button'
                className='toggle-mobileMenu d-lg-none ms-3n text-gray-800 text-4xl d-flex'
              >
                {' '}
                <i className='ph ph-list' />{' '}
              </button>
            </div>
            {/* Header Right End  */}
          </nav>
        </div>
      </header>
      {/* ==================== Header End Here ==================== */}
    </>
  )
}

export default HeaderOne
