import { Box, Typography, Skeleton } from '@mui/material';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import TrendingDownRoundedIcon from '@mui/icons-material/TrendingDownRounded';

export default function StatCard({ title, value, subtitle, icon, color, trend, trendLabel, loading, animClass }) {
  return (
    <Box className={animClass} sx={{
      borderRadius:'16px', p:2.5,
      bgcolor:'background.paper',
      border:'1px solid', borderColor:'divider',
      boxShadow:'0 2px 12px rgba(0,0,0,0.06)',
      transition:'transform 0.22s ease, box-shadow 0.22s ease',
      cursor:'default', height:'100%',
      '&:hover': {
        transform:'translateY(-3px)',
        boxShadow:`0 12px 32px ${color}28`,
        borderColor: `${color}55`,
      },
    }}>
      {/* Icon + trend row */}
      <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', mb:2 }}>
        <Box sx={{
          width:42, height:42, borderRadius:'12px',
          bgcolor:`${color}18`, color,
          display:'flex', alignItems:'center', justifyContent:'center',
          border:`1px solid ${color}25`,
        }}>
          {icon}
        </Box>
        {trend !== undefined && (
          <Box sx={{
            display:'flex', alignItems:'center', gap:0.4,
            bgcolor: trend >= 0 ? 'rgba(34,211,165,0.1)' : 'rgba(255,90,126,0.1)',
            border:'1px solid', borderColor: trend >= 0 ? 'rgba(34,211,165,0.25)' : 'rgba(255,90,126,0.25)',
            borderRadius:'8px', px:0.9, py:0.4,
          }}>
            {trend >= 0
              ? <TrendingUpRoundedIcon sx={{ fontSize:14, color:'success.main' }} />
              : <TrendingDownRoundedIcon sx={{ fontSize:14, color:'error.main' }} />}
            <Typography variant="caption" sx={{ fontWeight:700, color: trend >= 0 ? 'success.main' : 'error.main', fontSize:11.5 }}>
              {trend >= 0 ? '+' : ''}{trend}%
            </Typography>
          </Box>
        )}
      </Box>

      {/* Value */}
      {loading ? (
        <Skeleton width="65%" height={38} sx={{ borderRadius:1, mb:0.5 }} />
      ) : (
        <Typography sx={{ fontFamily:'Outfit', fontWeight:800, fontSize:26, letterSpacing:'-0.03em', lineHeight:1.1, mb:0.3 }}>
          {value}
        </Typography>
      )}

      <Typography variant="caption" sx={{ fontWeight:700, color:'text.secondary', fontSize:11, textTransform:'uppercase', letterSpacing:'0.06em', display:'block' }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="caption" color="text.disabled" sx={{ fontSize:11, mt:0.3, display:'block' }}>
          {subtitle}
        </Typography>
      )}
    </Box>
  );
}
