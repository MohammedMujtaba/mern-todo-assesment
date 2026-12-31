import { IconButton, Tooltip, Typography } from '@mui/material';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

const Header = () => {
  const { user, logout } = useAuth();

  return (
    <header className="relative flex h-14 items-center justify-center" style={{ background: colors.beige }}>
      <Logo />
      <div className="absolute right-3 flex items-center gap-1 sm:right-6">
        <Typography variant="body2" color="text.secondary" className="hidden sm:block">
          {user.name}
        </Typography>
        <Tooltip title="Log out">
          <IconButton size="small" onClick={logout}>
            <LogoutRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </div>
    </header>
  );
};

export default Header;
