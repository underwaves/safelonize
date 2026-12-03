/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        pastel: {
          pink: {
            50: '#FFF5F8',
            100: '#FFEBF2',
            200: '#FFD6E5',
            300: '#FFB8D1',
            400: '#FF8FB8',
            500: '#F46599',
            600: '#C82B67',
            700: '#A61E53',
          },
          blue: {
            50: '#F0F8FF',
            100: '#E8F4FD',
            200: '#CDE8FF',
            300: '#A8D4F7',
            400: '#77B9F5',
            500: '#479BF0',
            600: '#1D5D8F',
          },
          lavender: {
            50: '#FAF7FF',
            100: '#F5F0FF',
            200: '#E6D9FF',
            300: '#CEB8FF',
            400: '#B08FFF',
            500: '#7E4CE8',
            600: '#5D2FC1',
          },
          cream: {
            50: '#FFFDFB',
            100: '#FFF7F0',
            200: '#FEEDDF',
          },
          yellow: {
            50: '#FFFDF2',
            100: '#FFFBE6',
            200: '#FFF1B8',
            300: '#FFE480',
          },
          text: {
            main: '#5B3A52',
            muted: '#6E4964',
            subtle: '#75506B',
            light: '#F8EEF4',
          },
        },
      },
      fontFamily: {
        cute: ['"Mali"', '"Itim"', '"Noto Sans Thai Looped"', 'sans-serif'],
        heading: ['"Mali"', '"Noto Sans Thai Looped"', 'sans-serif'],
        body: ['"Noto Sans Thai Looped"', '"Mali"', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
        bubble: '9999px',
      },
      boxShadow: {
        fluffy: '0 8px 25px -5px rgba(255, 143, 184, 0.25), 0 4px 10px -2px rgba(255, 184, 209, 0.15)',
        'fluffy-blue': '0 8px 25px -5px rgba(168, 212, 247, 0.35), 0 4px 10px -2px rgba(205, 232, 255, 0.2)',
        'fluffy-lavender': '0 8px 25px -5px rgba(206, 184, 255, 0.35)',
        washi: '0 2px 6px rgba(91, 58, 82, 0.1)',
        'inner-soft': 'inset 0 2px 6px rgba(255, 184, 209, 0.15)',
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'float 8s ease-in-out infinite',
        'bounce-soft': 'bounceSoft 3s ease-in-out infinite',
        wiggle: 'wiggle 3s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-10px) rotate(2deg)' },
        },
        bounceSoft: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-2deg)' },
          '50%': { transform: 'rotate(2deg)' },
        },
      },
    },
  },
  plugins: [],
};
