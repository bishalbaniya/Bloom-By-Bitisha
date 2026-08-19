/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // controlled pink family — primary identity
        cream: '#FFF9F5', // warm cream base
        blush: '#FBE4E8', // soft blush backgrounds
        rose: '#E98FA5', // elegant pink — primary
        roseLight: '#F6BCC8', // soft pink
        roseDeep: '#B95770', // deep rose — contrast, hover

        // typography & depth
        plum: '#49333D', // deep plum text
        muted: '#7A5A68', // secondary text

        // supporting accents — used sparingly
        sage: '#A8C5A0', // botanical green
        peach: '#F2B08F', // warm peach
        orange: '#E89A72', // muted orange

        // warm dark theme (never pure black)
        night: '#21191E',
        nightSurface: '#2C2026',
        nightCard: '#35252D',
        nightText: '#FFF4F0',
        nightMuted: '#D8C5CB',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 14px 45px -14px rgba(75, 51, 61, 0.18)',
        lift: '0 22px 60px -20px rgba(217, 111, 136, 0.35)',
        rose: '0 18px 45px rgba(185, 87, 112, 0.28)',
      },
    },
  },
  plugins: [],
};