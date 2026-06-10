/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./screens/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          900: '#1e3a8a',
        },
        campus: {
          blue: '#1e40af',
          green: '#059669',
          orange: '#ea580c',
        },
        // Vercel-inspired Light Mode Palette
        geist: {
          black: '#000000',
          dark: '#FFFFFF', // Main background (White)
          gray: '#F5F5F5', // Card background (Light Gray)
          border: '#EAEAEA', // Subtle border
          surface: '#FAFAFA', // Hover/Active states
          text: '#000000', // Primary text
          subtext: '#666666', // Secondary text
          blue: '#0070F3', // Accent blue
          cyan: '#50E3C2', // Accent cyan
          purple: '#7928CA', // Accent purple
          pink: '#FF0080', // Accent pink
          success: '#0070F3', // Using blue for success in Vercel style often, or green
          error: '#FF4545',
          warning: '#F5A623',
        }
      },
      fontFamily: {
        // Assuming system fonts for now, can add custom fonts later if needed
        sans: ['System', 'sans-serif'],
      }
    },
  },
  plugins: [],
}

