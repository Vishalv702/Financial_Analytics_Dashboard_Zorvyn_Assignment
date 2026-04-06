import { Box, Avatar, Typography, Chip } from '@mui/material';
import { formatCurrency, formatDate, getCategoryMeta } from '../../utils/format';

export default function RecentTransactionCard({ tx }) {
  const isIncome = tx.category === 'Revenue';
  const meta = getCategoryMeta(tx.category);

  return (
    <Box sx={{
      display:'flex', alignItems:'center', gap:1.5, py:1.4,
      borderBottom:'1px solid', borderColor:'divider',
      '&:last-child':{ borderBottom:'none' },
      transition:'background 0.15s',
      borderRadius:1, px:0.5, mx:-0.5,
      '&:hover':{ bgcolor:'action.hover' },
    }}>
      <Box sx={{
        width:36, height:36, borderRadius:'10px', flexShrink:0,
        bgcolor: meta.bg, color: meta.color,
        display:'flex', alignItems:'center', justifyContent:'center',
        fontSize:16,
      }}>
        {isIncome ? '↙' : '↗'}
      </Box>
      <Box sx={{ flex:1, minWidth:0 }}>
        <Typography variant="body2" fontWeight={600} noWrap sx={{ fontSize:13, letterSpacing:'-0.01em' }}>
          {tx.user_id}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize:11 }}>
          {formatDate(tx.date)}
        </Typography>
      </Box>
      <Box sx={{ textAlign:'right', flexShrink:0 }}>
        <Typography variant="body2" fontWeight={700} sx={{
          color: isIncome ? 'success.main' : 'error.main',
          fontSize:13, letterSpacing:'-0.01em',
        }}>
          {isIncome ? '+' : '-'}{formatCurrency(Math.abs(tx.amount))}
        </Typography>
        <Chip label={tx.status} size="small" sx={{
          height:16, fontSize:9.5, fontWeight:700,
          bgcolor: tx.status === 'Paid' ? 'rgba(34,211,165,0.1)' : 'rgba(245,158,11,0.1)',
          color:   tx.status === 'Paid' ? 'success.main' : 'warning.main',
          border:'none', letterSpacing:'0.03em',
        }} />
      </Box>
    </Box>
  );
}
