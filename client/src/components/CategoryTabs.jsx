import { Tab, Tabs } from '@mui/material';
import { colors } from '../theme';

const CATEGORIES = ['Personal', 'Professional'];

const CategoryTabs = ({ value, onChange }) => (
  <Tabs
    value={value}
    onChange={(event, category) => onChange(category)}
    variant="fullWidth"
    sx={{
      background: colors.grey,
      '& .MuiTabs-indicator': { height: 3 },
      '& .MuiTab-root': { fontSize: { xs: 15, sm: 18 }, fontWeight: 600, letterSpacing: 1 },
      '& .MuiTab-root:not(.Mui-selected)': { color: colors.muted },
      '& .Mui-selected': { color: `${colors.text} !important` },
    }}
  >
    {CATEGORIES.map((category) => (
      <Tab key={category} label={category} value={category} />
    ))}
  </Tabs>
);

export default CategoryTabs;
