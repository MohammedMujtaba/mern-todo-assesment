import { createTheme } from '@mui/material/styles';

export const colors = {
  orange: '#D9822B',
  blue: '#6FB1CE',
  beige: '#F2EDE7',
  grey: '#F4F4F4',
  line: '#B7CFD9',
  red: '#E79A9A',
  text: '#2F2F2F',
  muted: '#8A8A8A',
};

const theme = createTheme({
  palette: {
    primary: { main: colors.orange, contrastText: '#fff' },
    secondary: { main: colors.blue, contrastText: '#fff' },
    text: { primary: colors.text, secondary: colors.muted },
  },
  typography: {
    fontFamily: "'Poppins', sans-serif",
    button: { textTransform: 'none' },
  },
  shape: { borderRadius: 12 },
});

export default theme;
