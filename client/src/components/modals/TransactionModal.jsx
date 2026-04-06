import { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, MenuItem, Grid, Typography, IconButton, Box,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import axiosInstance from '../../utils/axios';

const EMPTY = {
  user_id:'', amount:'', category:'Revenue',
  status:'Paid', date: new Date().toISOString().split('T')[0], note:'',
};

export default function TransactionModal({ open, onClose, onSaved, editData }) {
  const [form,    setForm]    = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  useEffect(() => {
    if (open) {
      setError('');
      setForm(editData ? {
        user_id:  editData.user_id  || '',
        amount:   editData.amount   || '',
        category: editData.category || 'Revenue',
        status:   editData.status   || 'Paid',
        date:     editData.date ? new Date(editData.date).toISOString().split('T')[0] : EMPTY.date,
        note:     editData.note     || '',
      } : EMPTY);
    }
  }, [editData, open]);

  const set = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async () => {
    if (!form.user_id || !form.amount || !form.date) {
      setError('Name, amount, and date are required.'); return;
    }
    setLoading(true); setError('');
    try {
      if (editData?._id) await axiosInstance.put(`/dashboard/transactions/${editData._id}`, form);
      else               await axiosInstance.post('/dashboard/transactions', form);
      onSaved(); onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save transaction.');
    } finally { setLoading(false); }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth
      PaperProps={{ sx:{ borderRadius:'18px', border:'1px solid', borderColor:'divider' } }}>
      <DialogTitle sx={{ display:'flex', justifyContent:'space-between', alignItems:'center', pb:1.5, fontFamily:'Outfit', fontWeight:700, fontSize:18, letterSpacing:'-0.02em' }}>
        {editData ? 'Edit Transaction' : 'Add Transaction'}
        <IconButton onClick={onClose} size="small" sx={{ borderRadius:'8px' }}>
          <CloseRoundedIcon sx={{ fontSize:18 }} />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ pt:2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField label="Name / User ID" name="user_id" value={form.user_id} onChange={set}
              fullWidth size="small" required
              sx={{ '& .MuiOutlinedInput-root':{ borderRadius:'10px', fontSize:13.5 } }} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField label="Amount (₹)" name="amount" type="number" value={form.amount} onChange={set}
              fullWidth size="small" required inputProps={{ min:0, step:'0.01' }}
              sx={{ '& .MuiOutlinedInput-root':{ borderRadius:'10px', fontSize:13.5 } }} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField select label="Category" name="category" value={form.category} onChange={set} fullWidth size="small"
              sx={{ '& .MuiOutlinedInput-root':{ borderRadius:'10px', fontSize:13.5 } }}>
              <MenuItem value="Revenue" sx={{ fontSize:13 }}>Revenue</MenuItem>
              <MenuItem value="Expense"  sx={{ fontSize:13 }}>Expense</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField select label="Status" name="status" value={form.status} onChange={set} fullWidth size="small"
              sx={{ '& .MuiOutlinedInput-root':{ borderRadius:'10px', fontSize:13.5 } }}>
              <MenuItem value="Paid"    sx={{ fontSize:13 }}>Paid</MenuItem>
              <MenuItem value="Pending" sx={{ fontSize:13 }}>Pending</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField label="Date" name="date" type="date" value={form.date} onChange={set}
              fullWidth size="small" InputLabelProps={{ shrink:true }}
              sx={{ '& .MuiOutlinedInput-root':{ borderRadius:'10px', fontSize:13.5 } }} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField label="Note (optional)" name="note" value={form.note} onChange={set}
              fullWidth size="small"
              sx={{ '& .MuiOutlinedInput-root':{ borderRadius:'10px', fontSize:13.5 } }} />
          </Grid>
        </Grid>
        {error && (
          <Typography color="error" variant="caption" sx={{ mt:1.5, display:'block', fontSize:12.5 }}>{error}</Typography>
        )}
      </DialogContent>

      <DialogActions sx={{ px:3, py:2, gap:1 }}>
        <Button onClick={onClose} variant="outlined" disabled={loading}
          sx={{ borderRadius:'10px', fontSize:13, fontWeight:600 }}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading}
          sx={{ borderRadius:'10px', fontSize:13, fontWeight:700,
            background:'linear-gradient(135deg, #6c63ff 0%, #5a52e0 100%)',
            boxShadow:'0 3px 10px rgba(108,99,255,0.35)' }}>
          {loading ? 'Saving…' : editData ? 'Save Changes' : 'Add Transaction'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
