import { useEffect, useState } from 'react';
import { Box, Typography, Grid, Card, CardContent, Skeleton, Alert, LinearProgress, Divider, Chip } from '@mui/material';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import ShoppingBagRoundedIcon from '@mui/icons-material/ShoppingBagRounded';
import SavingsRoundedIcon from '@mui/icons-material/SavingsRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import AutoGraphRoundedIcon from '@mui/icons-material/AutoGraphRounded';
import axiosInstance from '../utils/axios';
import { formatCurrency, MONTH_NAMES } from '../utils/format';
import { useApp } from '../context/AppContext';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const COLORS = ['#ff5a7e','#f59e0b','#6c63ff','#38bdf8','#a78bfa','#fb923c','#60a5fa','#34d399','#c084fc'];

function InsightTile({ icon, label, value, sub, color, loading, animClass }) {
  return (
    <Card className={animClass} sx={{
      height:'100%', transition:'transform 0.2s, box-shadow 0.2s',
      '&:hover':{ transform:'translateY(-2px)', boxShadow:`0 8px 28px ${color}22` },
    }}>
      <CardContent sx={{ p:2.5 }}>
        <Box sx={{ display:'flex', alignItems:'center', gap:1, mb:1.5 }}>
          <Box sx={{ width:36, height:36, borderRadius:'10px', bgcolor:`${color}18`, color, display:'flex', alignItems:'center', justifyContent:'center', border:`1px solid ${color}25` }}>
            {icon}
          </Box>
          <Typography variant="caption" sx={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:'text.secondary' }}>
            {label}
          </Typography>
        </Box>
        {loading ? <Skeleton width="60%" height={36} /> : (
          <Typography sx={{ fontFamily:'Outfit', fontWeight:800, fontSize:22, letterSpacing:'-0.03em', lineHeight:1.1 }}>
            {value}
          </Typography>
        )}
        {sub && <Typography variant="caption" color="text.secondary" sx={{ fontSize:11.5, mt:0.5, display:'block', lineHeight:1.4 }}>{sub}</Typography>}
      </CardContent>
    </Card>
  );
}

export default function InsightsPage() {
  const [data, setData]       = useState(null);
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const { theme }             = useApp();
  const dark = theme === 'dark';

  useEffect(() => {
    Promise.all([
      axiosInstance.get('/dashboard/insights'),
      axiosInstance.get('/dashboard/stats'),
    ]).then(([insRes, stRes]) => {
      setData(insRes.data);
      setStats(stRes.data);
    }).catch(() => setError('Failed to load insights.')).finally(() => setLoading(false));
  }, []);

  const curr = data?.monthlyComparison?.current;
  const prev = data?.monthlyComparison?.previous;
  const savingsRate = stats ? Math.round((stats.savings / (stats.revenue || 1)) * 100) : 0;
  const topCat = data?.categoryBreakdown ? [...data.categoryBreakdown].sort((a,b) => b.total - a.total)[0] : null;
  const revDelta = curr && prev && prev.revenue > 0 ? (((curr.revenue - prev.revenue) / prev.revenue) * 100).toFixed(1) : null;
  const expDelta = curr && prev && prev.expenses > 0 ? (((curr.expenses - prev.expenses) / prev.expenses) * 100).toFixed(1) : null;

  // Monthly comparison bar chart
  const barData = curr && prev ? {
    labels: ['Income', 'Expense'],
    datasets: [
      { label: MONTH_NAMES[prev.month], data:[prev.revenue, prev.expenses], backgroundColor:'rgba(108,99,255,0.55)', borderRadius:6, borderSkipped:false },
      { label: MONTH_NAMES[curr.month], data:[curr.revenue, curr.expenses], backgroundColor:'rgba(108,99,255,0.9)', borderRadius:6, borderSkipped:false },
    ],
  } : null;

  const barOptions = {
    responsive:true, maintainAspectRatio:false,
    plugins:{
      legend:{ display:true, position:'bottom', labels:{ color: dark ? '#7c8098' : '#5a5f7a', font:{ family:'"Plus Jakarta Sans"', size:12, weight:'600' }, boxWidth:12, boxHeight:12, borderRadius:4, useBorderRadius:true, padding:16 } },
      tooltip:{
        backgroundColor: dark ? '#161926' : '#fff',
        titleColor: dark ? '#e8eaf2' : '#0d0f1a',
        bodyColor:  dark ? '#7c8098' : '#5a5f7a',
        borderColor: dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
        borderWidth:1, padding:12, cornerRadius:10,
        callbacks:{ label:(ctx) => ` ${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y, true)}` },
      },
    },
    scales:{
      x:{ ticks:{ color: dark ? '#4a4f6a' : '#9ca3c0', font:{ family:'"Plus Jakarta Sans"', size:12, weight:'600' } }, grid:{ display:false }, border:{ display:false } },
      y:{
        ticks:{ color: dark ? '#4a4f6a' : '#9ca3c0', font:{ family:'"Plus Jakarta Sans"', size:11 }, callback:(v) => v >= 100000 ? '₹'+(v/100000).toFixed(0)+'L' : '₹'+(v/1000).toFixed(0)+'K' },
        grid:{ color: dark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)' }, border:{ display:false },
      },
    },
  };

  if (error) return <Alert severity="error">{error}</Alert>;

  return (
    <Box>
      {/* KPI tiles */}
      <Grid container spacing={2} sx={{ mb:3 }}>
        <Grid item xs={12} sm={6} md={4}>
          <InsightTile animClass="animate-fade-up-1" icon={<ShoppingBagRoundedIcon sx={{ fontSize:18 }} />} label="Top Spending Category"
            value={loading ? '—' : topCat?._id || 'N/A'}
            sub={topCat ? `${formatCurrency(topCat.total)} spent — your biggest expense bucket. Consider setting a budget here.` : ''}
            color="#ff5a7e" loading={loading} />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <InsightTile animClass="animate-fade-up-2" icon={<SavingsRoundedIcon sx={{ fontSize:18 }} />} label="Savings Rate"
            value={loading ? '—' : `${savingsRate}%`}
            sub={savingsRate >= 20 ? `Great job! You're saving above the recommended 20% threshold.` : `Try to save at least 20% of income. You're currently at ${savingsRate}%.`}
            color="#22d3a5" loading={loading} />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <InsightTile animClass="animate-fade-up-3" icon={<TrendingUpRoundedIcon sx={{ fontSize:18 }} />} label="Month-on-Month Expenses"
            value={loading ? '—' : expDelta !== null ? `${expDelta > 0 ? '+' : ''}${expDelta}%` : 'N/A'}
            sub={expDelta ? (parseFloat(expDelta) > 0 ? `Spending rose vs ${MONTH_NAMES[prev?.month]}. Review discretionary categories.` : `Great! Spending dropped vs ${MONTH_NAMES[prev?.month]}.`) : ''}
            color="#f59e0b" loading={loading} />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <InsightTile animClass="animate-fade-up-1" icon={<AutoGraphRoundedIcon sx={{ fontSize:18 }} />} label="Net Savings This Month"
            value={loading ? '—' : curr ? formatCurrency(curr.revenue - curr.expenses, true) : 'N/A'}
            sub={curr ? `Income ${formatCurrency(curr.revenue, true)} minus expenses ${formatCurrency(curr.expenses, true)} for ${MONTH_NAMES[curr.month]}.` : ''}
            color="#6c63ff" loading={loading} />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <InsightTile animClass="animate-fade-up-2" icon={<CalendarMonthRoundedIcon sx={{ fontSize:18 }} />} label="Most Active Month"
            value={loading ? '—' : (() => {
              if (!data?.monthlyComparison) return 'N/A';
              return `${MONTH_NAMES[curr?.month]} ${new Date().getFullYear()}`;
            })()}
            sub="The month with the highest combined income and expense activity."
            color="#38bdf8" loading={loading} />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <InsightTile animClass="animate-fade-up-3" icon={<TrendingUpRoundedIcon sx={{ fontSize:18 }} />} label="Avg Monthly Income"
            value={loading || !stats ? '—' : formatCurrency(stats.revenue / 12, true)}
            sub="Average income across all recorded months in your history."
            color="#a78bfa" loading={loading} />
        </Grid>
      </Grid>

      {/* Charts row */}
      <Grid container spacing={2.5} sx={{ mb:3 }}>
        {/* Monthly comparison bar */}
        <Grid item xs={12} md={6} className="animate-fade-up-4">
          <Card>
            <CardContent sx={{ p:2.5 }}>
              <Typography sx={{ fontFamily:'Outfit', fontWeight:700, fontSize:17, letterSpacing:'-0.02em', mb:0.5 }}>Monthly Comparison</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontSize:12, display:'block', mb:2 }}>
                {prev && curr ? `${MONTH_NAMES[prev.month]} vs ${MONTH_NAMES[curr.month]} ${new Date().getFullYear()}` : ''}
              </Typography>
              {loading ? <Skeleton variant="rectangular" height={240} sx={{ borderRadius:2 }} /> : barData ? (
                <Box sx={{ height:260, position:'relative' }}>
                  <Bar data={barData} options={barOptions} />
                </Box>
              ) : <Typography color="text.secondary" variant="body2">No data available</Typography>}
            </CardContent>
          </Card>
        </Grid>

        {/* Full category breakdown */}
        <Grid item xs={12} md={6} className="animate-fade-up-5">
          <Card sx={{ height:'100%' }}>
            <CardContent sx={{ p:2.5 }}>
              <Typography sx={{ fontFamily:'Outfit', fontWeight:700, fontSize:17, letterSpacing:'-0.02em', mb:0.5 }}>Full Category Breakdown</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontSize:12, display:'block', mb:2 }}>All-time spending by category</Typography>
              {loading ? Array.from({length:5}).map((_,i) => <Skeleton key={i} height={36} sx={{ mb:1 }} />) :
                data?.categoryBreakdown?.length > 0 ? (() => {
                  const sorted = [...data.categoryBreakdown].sort((a,b) => b.total - a.total);
                  const max = sorted[0]?.total || 1;
                  return sorted.map((cat, i) => (
                    <Box key={cat._id} sx={{ mb:1.6 }}>
                      <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'center', mb:0.5 }}>
                        <Box sx={{ display:'flex', alignItems:'center', gap:1 }}>
                          <Typography variant="caption" color="text.disabled" sx={{ fontSize:11, fontWeight:700, minWidth:16 }}>{i+1}</Typography>
                          <Box sx={{ width:8, height:8, borderRadius:'3px', bgcolor:COLORS[i % COLORS.length] }} />
                          <Typography variant="body2" fontWeight={600} sx={{ fontSize:13 }}>{cat._id}</Typography>
                        </Box>
                        <Box sx={{ display:'flex', alignItems:'center', gap:1.5 }}>
                          <Typography variant="body2" fontWeight={700} sx={{ fontSize:13 }}>{formatCurrency(cat.total)}</Typography>
                          <Typography variant="caption" color="text.disabled" sx={{ fontSize:11, minWidth:36, textAlign:'right' }}>
                            {Math.round((cat.total/max)*100)}%
                          </Typography>
                        </Box>
                      </Box>
                      <Box sx={{ height:6, borderRadius:99, bgcolor:'action.hover', overflow:'hidden' }}>
                        <Box sx={{ height:'100%', borderRadius:99, width:`${(cat.total/max)*100}%`, bgcolor:COLORS[i % COLORS.length], transition:'width 0.9s cubic-bezier(0.22,1,0.36,1)' }} />
                      </Box>
                    </Box>
                  ));
                })() : <Typography color="text.secondary" variant="body2">No data</Typography>}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Pending summary */}
      {data?.pendingStats?.length > 0 && (
        <Card className="animate-fade-up">
          <CardContent sx={{ p:2.5 }}>
            <Typography sx={{ fontFamily:'Outfit', fontWeight:700, fontSize:17, letterSpacing:'-0.02em', mb:2 }}>Pending Transactions</Typography>
            <Grid container spacing={2}>
              {data.pendingStats.map(p => (
                <Grid item xs={12} sm={6} key={p._id}>
                  <Box sx={{ p:2, borderRadius:'12px', bgcolor: p._id === 'Revenue' ? 'rgba(34,211,165,0.06)' : 'rgba(255,90,126,0.06)', border:'1px solid', borderColor: p._id === 'Revenue' ? 'rgba(34,211,165,0.2)' : 'rgba(255,90,126,0.2)' }}>
                    <Box sx={{ display:'flex', justifyContent:'space-between', mb:0.5 }}>
                      <Typography variant="body2" fontWeight={700} sx={{ color: p._id === 'Revenue' ? 'success.main' : 'error.main' }}>
                        Pending {p._id}
                      </Typography>
                      <Chip label={`${p.count} txns`} size="small" sx={{ height:18, fontSize:10, fontWeight:700, bgcolor: p._id === 'Revenue' ? 'rgba(34,211,165,0.12)' : 'rgba(255,90,126,0.12)', color: p._id === 'Revenue' ? 'success.main' : 'error.main' }} />
                    </Box>
                    <Typography sx={{ fontFamily:'Outfit', fontWeight:800, fontSize:20, color: p._id === 'Revenue' ? 'success.main' : 'error.main', letterSpacing:'-0.02em' }}>
                      {formatCurrency(p.total)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize:11 }}>Awaiting {p._id === 'Revenue' ? 'confirmation' : 'payment'}</Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
