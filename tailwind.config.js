

const config = {
  darkMode: 'class', // ✅ Enable dark mode using class strategy

  content: ['./src/**/*.{js,ts,jsx,tsx,css}'],

  corePlugins: {
    preflight: false
  },

  important: '#__next',

  plugins: [require('tailwindcss-logical'), require('./src/@core/tailwind/plugin')],

  theme: {
    extend: {
      colors: {
        deligo: {
          50: '#fdf2f7',
          100: '#fce7f2',
          200: '#fbcfe5',
          300: '#f9a8cf',
          400: '#f472ae',
          500: '#eb4990',
          600: '#dc3173',
          700: '#bd1953',
          800: '#9d1745',
          900: '#83183d',
          950: '#500720'
        }
      },
      keyframes: {
        typing: {
          '0%': {
            width: '0%',
            visibility: 'hidden'
          },
          '100%': {
            width: '100%'
          }
        },
        blink: {
          '50%': {
            borderColor: 'transparent'
          },
          '100%': {
            borderColor: 'white'
          }
        }
      },
      animation: {
        typing: 'typing 4s steps(20) infinite alternate, blink .7s infinite'
      }
    }
  }
}

