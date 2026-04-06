import { useLocation, useNavigate } from 'react-router-dom';
import { Box, List, ListItemButton, ListItemIcon, ListItemText, Typography, Avatar, Divider } from '@mui/material';
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import AutoGraphRoundedIcon from '@mui/icons-material/AutoGraphRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import { useApp } from '../context/AppContext';
import { useNavigate as useNav } from 'react-router-dom';

const NAV = [
  { label: 'Overview',     icon: GridViewRoundedIcon,       path: '/dashboard' },
  { label: 'Transactions', icon: ReceiptLongRoundedIcon,    path: '/transactions' },
  { label: 'Insights',     icon: AutoGraphRoundedIcon,      path: '/insights' },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, role, isAdmin, logout, theme } = useApp();
  const dark = theme === 'dark';

  const handleLogout = async () => { await logout(); navigate('/'); };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2)
    : 'U';

  return (
    <Box sx={{
      width: 240, minHeight: '100vh', flexShrink: 0,
      bgcolor: 'background.paper',
      borderRight: '1px solid', borderColor: 'divider',
      display: 'flex', flexDirection: 'column',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Subtle top gradient accent */}
      <Box sx={{
        position:'absolute', top:0, left:0, right:0, height:200,
        background: dark
          ? 'radial-gradient(ellipse at 50% -30%, rgba(108,99,255,0.15) 0%, transparent 70%)'
          : 'radial-gradient(ellipse at 50% -30%, rgba(108,99,255,0.08) 0%, transparent 70%)',
        pointerEvents:'none',
      }} />

      {/* Logo */}
      <Box sx={{ p: 2.5, pb: 2 }}>
        <Box sx={{ display:'flex', alignItems:'center', gap:1.5 }}>
          <Box sx={{
            width:38, height:38, borderRadius:'12px',
            background:'linear-gradient(135deg, #6c63ff 0%, #22d3a5 100%)',
            display:'flex', alignItems:'center', justifyContent:'center',
            boxShadow:'0 4px 14px rgba(108,99,255,0.4)',
            flexShrink:0,
          }}>
            <Typography sx={{ color:'#fff', fontWeight:800, fontSize:18, fontFamily:'Outfit', lineHeight:1 }}>F</Typography>
          </Box>
          <Box>
            <Typography sx={{ fontFamily:'Outfit', fontWeight:800, fontSize:17, lineHeight:1.2, letterSpacing:'-0.02em' }}>
              Finova
            </Typography>
            <Typography variant="caption" sx={{ color:'text.secondary', fontSize:10, letterSpacing:'0.06em', textTransform:'uppercase' }}>
              Fintech
            </Typography>
          </Box>
        </Box>
      </Box>

      <Divider />

      {/* Nav label */}
      <Typography variant="caption" sx={{ px:2.5, pt:2.5, pb:1, color:'text.disabled', letterSpacing:'0.08em', textTransform:'uppercase', fontSize:10, fontWeight:700 }}>
        Navigation
      </Typography>

      {/* Nav items */}
      <List disablePadding sx={{ px:1.5, flex:1 }}>
        {NAV.map(({ label, icon: Icon, path }) => {
          const active = location.pathname === path;
          return (
            <ListItemButton key={path} onClick={() => navigate(path)} sx={{
              borderRadius:'10px', mb:0.5, py:1.1, px:1.5,
              bgcolor: active ? 'rgba(108,99,255,0.13)' : 'transparent',
              color:   active ? 'primary.main' : 'text.secondary',
              '&:hover': { bgcolor:'rgba(108,99,255,0.08)', color:'primary.main' },
              transition:'all 0.18s ease',
              position:'relative',
            }}>
              {active && (
                <Box sx={{
                  position:'absolute', left:0, top:'50%', transform:'translateY(-50%)',
                  width:3, height:22, borderRadius:'0 4px 4px 0',
                  bgcolor:'primary.main',
                }} />
              )}
              <ListItemIcon sx={{ color:'inherit', minWidth:36 }}>
                <Icon sx={{ fontSize:20 }} />
              </ListItemIcon>
              <ListItemText primary={label} primaryTypographyProps={{
                fontSize:14, fontWeight: active ? 700 : 500,
                fontFamily:'Plus Jakarta Sans', letterSpacing:'-0.01em',
              }} />
              {active && (
                <Box sx={{ width:6, height:6, borderRadius:'50%', bgcolor:'primary.main', opacity:0.8 }} />
              )}
            </ListItemButton>
          );
        })}
      </List>

      {/* Role badge */}
      <Box sx={{ px:1.5, pb:1 }}>
        <Box sx={{
          borderRadius:'10px', px:1.5, py:1,
          bgcolor: isAdmin ? 'rgba(108,99,255,0.1)' : 'rgba(34,211,165,0.08)',
          border:'1px solid',
          borderColor: isAdmin ? 'rgba(108,99,255,0.25)' : 'rgba(34,211,165,0.2)',
        }}>
          <Typography variant="caption" sx={{ color:'text.disabled', fontSize:9.5, letterSpacing:'0.08em', textTransform:'uppercase', fontWeight:700, display:'block', mb:0.3 }}>
            Role
          </Typography>
          <Typography variant="body2" sx={{ fontWeight:700, color: isAdmin ? 'primary.main' : 'secondary.main', fontSize:13 }}>
            {isAdmin ? '⚡ Admin' : '👁 Viewer'}
          </Typography>
        </Box>
      </Box>

      <Divider />

      {/* User profile */}
      <Box sx={{ p:2, display:'flex', alignItems:'center', gap:1.5 }}>
        <Avatar sx={{ width:34, height:34, bgcolor:'primary.main', fontSize:13, fontWeight:700, flexShrink:0 }}>
          {initials}
        </Avatar>
        <Box sx={{ flex:1, minWidth:0 }}>
          <Typography variant="body2" fontWeight={700} noWrap sx={{ fontSize:13, letterSpacing:'-0.01em' }}>
            {user?.name || 'User'}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap sx={{ fontSize:11 }}>
            {user?.email}
          </Typography>
        </Box>
        <Box
          onClick={handleLogout}
          sx={{ color:'text.disabled', cursor:'pointer', '&:hover':{ color:'error.main' }, transition:'color 0.15s', flexShrink:0 }}
          title="Logout"
        >
          <LogoutRoundedIcon sx={{ fontSize:18 }} />
        </Box>
      </Box>
    </Box>
  );
}
