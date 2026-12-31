/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Barlow Condensed"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      colors: {
        canvas: '#F4F5F4',
        ink: '#111312',
        forest: {
          DEFAULT: '#153D2A',
          deep: '#0D2B1D',
          light: '#2A6345'
        },
        terracotta: {
          DEFAULT: '#A93C11',
          deep: '#732006'
        }
      },
      boxShadow: {
        soft: '0 8px 28px rgba(17, 19, 18, 0.06)',
        card: '0 14px 36px rgba(17, 19, 18, 0.08)',
        dock: '0 12px 34px rgba(17, 19, 18, 0.14)'
      }
    }
  },
  plugins: []
};
