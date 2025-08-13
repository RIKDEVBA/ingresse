// src/styles/theme.ts
import { extendTheme } from '@chakra-ui/react';

export const theme = extendTheme({
  styles: {
    global: {
      body: {
        bg: '#121212',
        color: 'white',
      }
    }
  },
  colors: {
    yellow: {
      50: '#fffff0',
      100: '#fefcbf',
      200: '#faf089',
      300: '#f6e05e',
      400: '#ecc94b',
      500: '#ffdb88',  // Primary color
      600: '#d69e2e',
      700: '#b7791f',
      800: '#975a16',
      900: '#744210',
    },
  },
  fonts: {
    heading: 'Teko, system-ui, sans-serif',
    body: 'Inter, system-ui, sans-serif',
  },
});
