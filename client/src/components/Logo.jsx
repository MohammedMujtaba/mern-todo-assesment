import { Typography } from '@mui/material';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import { colors } from '../theme';

const Logo = () => (
  <Typography
    component="h1"
    className="flex items-center select-none"
    sx={{ fontSize: { xs: 32, sm: 40 }, letterSpacing: 2, lineHeight: 1 }}
  >
    <span style={{ color: '#6B6B6B' }}>TO</span>
    <span style={{ color: colors.orange }}>D</span>
    <CheckCircleOutlineRoundedIcon sx={{ color: colors.orange, fontSize: '1.05em' }} />
  </Typography>
);

export default Logo;
