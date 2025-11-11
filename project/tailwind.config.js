// tailwind.config.js
export default {
  darkMode: 'class', // enable class-based dark mode
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [require('daisyui')], // 👈 add daisyUI plugin
  daisyui: {
    themes: ["light", "dark"], // 👈 enable light and dark themes
  },
};


