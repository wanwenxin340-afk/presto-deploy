export const theme = {
  colors: {
    primary: '#1a73e8',
    secondary: '#5f6368',
    background: '#f8f9fa',
    surface: '#ffffff',
    error: '#d93025',
    text: '#202124',
    border: '#dadce0',
    grey: '#eeeeee',
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
  },
  borderRadius: {
    sm: '4px',
    md: '8px',
    lg: '12px',
  },
  shadows: {
    sm: '0 1px 2px 0 rgba(60,64,67,.3), 0 1px 3px 1px rgba(60,64,67,.15)',
    md: '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)',
  },
};

export type ThemeType = typeof theme;
