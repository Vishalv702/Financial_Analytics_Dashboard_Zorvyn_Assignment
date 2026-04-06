import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Box, InputBase, IconButton, Tooltip, Select, MenuItem, Typography, Chip } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded';
import { useApp } from '../context/AppContext';

const PAGE_META = {
  '/dashboard':    { title:'Dashboard Overview', sub:'Your financial summary at a glance' },
  '/transactions': { title:'All Transactions',   sub:'Browse, filter and manage your records' },
  '/insights':     { title:'Financial Insights', sub:'Smart observations from your data' },
};

export default function Navbar({ onSearch }) {
  const { role, theme, toggleTheme, switchRole } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchVal, setSearchVal] = useState('');
  const meta = PAGE_META[location.pathname] || { title:'Finova', sub:'' };

  const handleSearch = (val) => {
    setSearchVal(val);
    onSearch?.(val);
    if (val.trim() && location.pathname !== '/transactions')
      navigate(`/transactions`);
  };

  return (
    <Box sx={{
      display:'flex', alignItems:'center', justifyContent:'space-between',
      px:3, py:1.5,
      bgcolor:'background.paper',
      borderBottom:'1px solid', borderColor:'divider',
      position:'sticky', top:0, zIndex:100,
      backdropFilter:'blur(12px)',
    }}>
      {/* Page title */}
      <Box>
        <Typography variant="h6" sx={{ fontFamily:'Outfit', fontWeight:700, fontSize:17, lineHeight:1.2, letterSpacing:'-0.02em' }}>
          {meta.title}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize:12 }}>
          {meta.sub}
        </Typography>
      </Box>

      {/* Right controls */}
      <Box sx={{ display:'flex', alignItems:'center', gap:1.5 }}>
        {/* Search */}
        <Box sx={{
          display:'flex', alignItems:'center', gap:0.8,
          bgcolor:'background.default', borderRadius:'10px',
          px:1.5, py:0.8,
          border:'1px solid', borderColor:'divider',
          width:{ xs:150, sm:220 },
          transition:'border-color 0.2s, box-shadow 0.2s',
          '&:focus-within': { borderColor:'primary.main', boxShadow:'0 0 0 3px rgba(108,99,255,0.12)' },
        }}>
          <SearchRoundedIcon sx={{ color:'text.disabled', fontSize:16, flexShrink:0 }} />
          <InputBase
            value={searchVal}
            placeholder="Search…"
            onChange={(e) => handleSearch(e.target.value)}
            sx={{ fontSize:13, flex:1, color:'text.primary', fontFamily:'Plus Jakarta Sans' }}
          />
        </Box>

        {/* Role switcher */}
        <Select
          value={role || 'viewer'}
          onChange={(e) => switchRole(e.target.value)}
          size="small"
          startAdornment={<ShieldRoundedIcon sx={{ fontSize:15, mr:0.6, color: role === 'admin' ? 'primary.main' : 'secondary.main' }} />}
          sx={{
            fontSize:13, fontWeight:600, fontFamily:'Plus Jakarta Sans',
            '.MuiOutlinedInput-notchedOutline': { borderColor:'divider' },
            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor:'primary.main' },
            minWidth:115, borderRadius:'10px',
            color: role === 'admin' ? 'primary.main' : 'secondary.main',
          }}
        >
          <MenuItem value="viewer" sx={{ fontSize:13, fontWeight:600, fontFamily:'Plus Jakarta Sans' }}>Viewer</MenuItem>
          <MenuItem value="admin"  sx={{ fontSize:13, fontWeight:600, fontFamily:'Plus Jakarta Sans' }}>Admin</MenuItem>
        </Select>

        {/* Theme toggle */}
        <Tooltip title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
          <IconButton onClick={toggleTheme} size="small" sx={{
            bgcolor:'background.default', border:'1px solid', borderColor:'divider',
            borderRadius:'10px', width:34, height:34, color:'text.secondary',
            '&:hover':{ borderColor:'primary.main', color:'primary.main' },
            transition:'all 0.18s',
          }}>
            {theme === 'dark' ? <LightModeRoundedIcon sx={{ fontSize:17 }} /> : <DarkModeRoundedIcon sx={{ fontSize:17 }} />}
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
}
