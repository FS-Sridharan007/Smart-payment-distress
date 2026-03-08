/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        glass: 'rgba(255,255,255,0.08)'
      },
      boxShadow: {
        glass: '0 8px 30px rgba(0,0,0,0.25)'
      },
      backdropBlur: {
        glass: '12px'
      }
    }
  },
  plugins: []
}
