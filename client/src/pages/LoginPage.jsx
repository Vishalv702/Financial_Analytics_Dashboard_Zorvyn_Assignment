import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Paper, Tabs, Tab, TextField, Button,
  Typography, InputAdornment, IconButton, Alert, MenuItem,
} from '@mui/material';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import axiosInstance from '../utils/axios';
import { useApp } from '../context/AppContext';

export default function LoginPage() {
  const [tab,      setTab]      = useState(0);
  const [form,     setForm]     = useState({ name:'', email:'', password:'', role:'viewer' });
  const [showPass, setShowPass] = useState(false);
  const [error,    setError]    = useState('');
  const [success,  setSuccess]  = useState('');
  const [loading,  setLoading]  = useState(false);
  const navigate = useNavigate();
  const { login } = useApp();

  const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    try {
      if (tab === 0) {
        const res = await axiosInstance.post('/auth/login', { email: form.email, password: form.password });
        login(res.data.user);
        navigate('/dashboard');
      } else {
        await axiosInstance.post('/auth/register', { name: form.name, email: form.email, password: form.password, role: form.role });
        setSuccess('Account created! You can now sign in.');
        setTab(0);
        setForm(p => ({ ...p, name:'', password:'' }));
      }
    } catch (err) {
      setError(err.response?.data?.msg || 'Something went wrong. Make sure the server is running.');
    } finally { setLoading(false); }
  };

  return (
    <Box sx={{
      minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
      bgcolor:'background.default', p:2, position:'relative', overflow:'hidden',
    }}>
      {/* Background orbs */}
      <Box sx={{ position:'fixed', top:'-15%', right:'-10%', width:500, height:500, borderRadius:'50%', background:'radial-gradient(circle, rgba(108,99,255,0.1) 0%, transparent 65%)', pointerEvents:'none' }} />
      <Box sx={{ position:'fixed', bottom:'-15%', left:'-10%', width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle, rgba(34,211,165,0.08) 0%, transparent 65%)', pointerEvents:'none' }} />

      <Box sx={{ width:'100%', maxWidth:420 }} className="animate-scale-in">
        {/* Logo */}
        <Box sx={{ textAlign:'center', mb:3.5 }}>
          <Box sx={{
            width:56, height:56, borderRadius:'16px',
            background:'linear-gradient(135deg, #6c63ff 0%, #22d3a5 100%)',
            display:'flex', alignItems:'center', justifyContent:'center',
            mx:'auto', mb:2, boxShadow:'0 8px 24px rgba(108,99,255,0.35)',
          }}>
            <Typography sx={{ color:'#fff', fontWeight:900, fontSize:26, fontFamily:'Outfit', lineHeight:1 }}>F</Typography>
          </Box>
          <Typography sx={{ fontFamily:'Outfit', fontWeight:800, fontSize:24, letterSpacing:'-0.03em', mb:0.5 }}>
            Welcome to Finova
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontSize:13.5 }}>
            Your personal finance command centre
          </Typography>
        </Box>

        <Paper sx={{ p:3, borderRadius:'18px' }}>
          <Tabs value={tab} onChange={(_,v) => { setTab(v); setError(''); setSuccess(''); }} variant="fullWidth"
            sx={{ mb:3, '& .MuiTab-root':{ textTransform:'none', fontWeight:700, fontSize:14, fontFamily:'Plus Jakarta Sans' }, '& .MuiTabs-indicator':{ height:3, borderRadius:99 } }}>
            <Tab label="Sign In" />
            <Tab label="Register" />
          </Tabs>

          <form onSubmit={handleSubmit}>
            {tab === 1 && (
              <TextField name="name" label="Full Name" value={form.name} onChange={handleChange}
                fullWidth size="small" sx={{ mb:2, '& .MuiOutlinedInput-root':{ borderRadius:'10px', fontSize:14 } }} required />
            )}
            <TextField name="email" label="Email Address" type="email" value={form.email} onChange={handleChange}
              fullWidth size="small" sx={{ mb:2, '& .MuiOutlinedInput-root':{ borderRadius:'10px', fontSize:14 } }} required />
            <TextField name="password" label="Password" type={showPass ? 'text' : 'password'} value={form.password} onChange={handleChange}
              fullWidth size="small" sx={{ mb:2, '& .MuiOutlinedInput-root':{ borderRadius:'10px', fontSize:14 } }} required
              InputProps={{ endAdornment:(
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setShowPass(p => !p)}>
                    {showPass ? <VisibilityOffRoundedIcon fontSize="small" /> : <VisibilityRoundedIcon fontSize="small" />}
                  </IconButton>
                </InputAdornment>
              ) }} />
            {tab === 1 && (
              <TextField select name="role" label="Register as" value={form.role} onChange={handleChange}
                fullWidth size="small" sx={{ mb:2, '& .MuiOutlinedInput-root':{ borderRadius:'10px', fontSize:14 } }}>
                <MenuItem value="viewer" sx={{ fontSize:13 }}>Viewer — read-only access</MenuItem>
                <MenuItem value="admin"  sx={{ fontSize:13 }}>Admin — full access</MenuItem>
              </TextField>
            )}

            {error   && <Alert severity="error"   sx={{ mb:2, borderRadius:'10px', py:0.5, fontSize:13 }}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb:2, borderRadius:'10px', py:0.5, fontSize:13 }}>{success}</Alert>}

            <Button type="submit" variant="contained" fullWidth disabled={loading}
              sx={{ py:1.3, fontWeight:700, fontSize:14, borderRadius:'10px',
                background:'linear-gradient(135deg, #6c63ff 0%, #5a52e0 100%)',
                boxShadow:'0 4px 14px rgba(108,99,255,0.4)',
                '&:hover':{ boxShadow:'0 6px 20px rgba(108,99,255,0.5)' },
              }}>
              {loading ? 'Please wait…' : tab === 0 ? 'Sign In' : 'Create Account'}
            </Button>
          </form>

          {/* Quick start hint */}
          <Box sx={{ mt:2.5, p:1.5, bgcolor:'background.default', borderRadius:'10px', border:'1px solid', borderColor:'divider' }}>
            <Typography variant="caption" sx={{ fontWeight:700, fontSize:11.5, display:'block', mb:0.5, color:'text.secondary', textTransform:'uppercase', letterSpacing:'0.05em' }}>
              Quick Start
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize:12, lineHeight:1.5 }}>
              Go to <strong>Register</strong> → create account with <strong>Admin</strong> role → sign in. Switch roles anytime via the top-right dropdown.
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}
