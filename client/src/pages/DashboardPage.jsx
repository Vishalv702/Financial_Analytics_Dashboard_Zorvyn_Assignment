import { useEffect, useState } from 'react';
import { Box, Grid, Card, CardContent, Typography, Skeleton, Divider } from '@mui/material';
import AccountBalanceWalletRoundedIcon from '@mui/icons-material/AccountBalanceWalletRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import TrendingDownRoundedIcon from '@mui/icons-material/TrendingDownRounded';
import SavingsRoundedIcon from '@mui/icons-material/SavingsRounded';
import StatCard from '../components/cards/StatCard';
import RecentTransactionCard from '../components/cards/RecentTransactionCard';
import OverviewChart from '../components/charts/OverviewChart';
import CategoryDonut from '../components/charts/CategoryDonut';
import axiosInstance from '../utils/axios';
import { formatCurrency } from '../utils/format';
import { useApp } from '../context/AppContext';

const STAT_CONFIG = [
  { key:'balance',  label:'Net Balance',   sub:'After savings',            icon:<AccountBalanceWalletRoundedIcon sx={{fontSize:20}} />, color:'#6c63ff' },
  { key:'revenue',  label:'Total Income',  sub:'All paid revenue',         icon:<TrendingUpRoundedIcon sx={{fontSize:20}} />,           color:'#22d3a5' },
  { key:'expenses', label:'Total Expense', sub:'Across all categories',    icon:<TrendingDownRoundedIcon sx={{fontSize:20}} />,          color:'#ff5a7e' },
  { key:'savings',  label:'Savings Rate',  sub:'Of total income saved',    icon:<SavingsRoundedIcon sx={{fontSize:20}} />,               color:'#f59e0b' },
];

export default function DashboardPage() {
  const [stats,   setStats]   = useState(null);
  const [recent,  setRecent]  = useState([]);
  const [insights, setInsights] = useState(null);
  const [loadingStats,  setLoadingStats]  = useState(true);
  const [loadingRecent, setLoadingRecent] = useState(true);
  const { theme } = useApp();

  useEffect(() => {
    axiosInstance.get('/dashboard/stats').then(r => setStats(r.data)).catch(console.error).finally(() => setLoadingStats(false));
    axiosInstance.get('/dashboard/recent-transactions').then(r => setRecent(r.data)).catch(console.error).finally(() => setLoadingRecent(false));
    axiosInstance.get('/dashboard/insights').then(r => setInsights(r.data)).catch(console.error);
  }, []);

  const savingsRate = stats ? Math.round((stats.savings / (stats.revenue || 1)) * 100) : null;

  return (
    <Box>
      {/* Stat Cards */}
      <Grid container spacing={2} sx={{ mb:3 }}>
        {STAT_CONFIG.map((cfg, i) => (
          <Grid item xs={12} sm={6} md={3} key={cfg.key}>
            <StatCard
              animClass={`animate-fade-up-${i+1}`}
              title={cfg.label}
              sub={cfg.sub}
              value={
                loadingStats ? '—' :
                cfg.key === 'savings'
                  ? `${savingsRate ?? 0}%`
                  : formatCurrency(stats?.[cfg.key] ?? 0)
              }
              subtitle={
                cfg.key === 'savings' && stats
                  ? `${formatCurrency(stats.savings)} saved`
                  : cfg.sub
              }
              icon={cfg.icon}
              color={cfg.color}
              loading={loadingStats}
            />
          </Grid>
        ))}
      </Grid>

      {/* Charts row */}
      <Grid container spacing={2.5} sx={{ mb:2.5 }}>
        {/* Line chart */}
        <Grid item xs={12} md={8} className="animate-fade-up-2">
          <Card sx={{ height:'100%' }}>
            <CardContent sx={{ p:2.5 }}>
              <OverviewChart />
            </CardContent>
          </Card>
        </Grid>

        {/* Spending breakdown donut */}
        <Grid item xs={12} md={4} className="animate-fade-up-3">
          <Card sx={{ height:'100%' }}>
            <CardContent sx={{ p:2.5 }}>
              <Box sx={{ mb:2 }}>
                <Typography sx={{ fontFamily:'Outfit', fontWeight:700, fontSize:17, letterSpacing:'-0.02em' }}>
                  Spending Breakdown
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize:12 }}>By category</Typography>
              </Box>
              {insights
                ? <CategoryDonut data={insights.categoryBreakdown} />
                : <Skeleton variant="circular" width={160} height={160} sx={{ mx:'auto' }} />}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Bottom row: Top categories + Recent transactions */}
      <Grid container spacing={2.5}>
        {/* Top spending categories */}
        <Grid item xs={12} md={7} className="animate-fade-up-4">
          <Card>
            <CardContent sx={{ p:2.5 }}>
              <Typography sx={{ fontFamily:'Outfit', fontWeight:700, fontSize:17, letterSpacing:'-0.02em', mb:0.5 }}>
                Top Spending Categories
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontSize:12, display:'block', mb:2 }}>
                Ranked by total amount
              </Typography>
              {insights?.categoryBreakdown?.length > 0 ? (() => {
                const sorted = [...insights.categoryBreakdown].sort((a,b) => b.total - a.total);
                const max = sorted[0]?.total || 1;
                const COLORS = ['#ff5a7e','#f59e0b','#6c63ff','#38bdf8','#a78bfa','#fb923c','#60a5fa','#34d399'];
                return sorted.map((cat, i) => (
                  <Box key={cat._id} sx={{ mb: i < sorted.length-1 ? 1.8 : 0 }}>
                    <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'center', mb:0.6 }}>
                      <Box sx={{ display:'flex', alignItems:'center', gap:1 }}>
                        <Typography variant="caption" color="text.disabled" sx={{ fontSize:11, fontWeight:700, minWidth:16 }}>{i+1}</Typography>
                        <Box sx={{ width:8, height:8, borderRadius:'3px', bgcolor:COLORS[i % COLORS.length], flexShrink:0 }} />
                        <Typography variant="body2" fontWeight={600} sx={{ fontSize:13 }}>{cat._id}</Typography>
                      </Box>
                      <Box sx={{ textAlign:'right' }}>
                        <Typography variant="body2" fontWeight={700} sx={{ fontSize:13 }}>{formatCurrency(cat.total)}</Typography>
                      </Box>
                    </Box>
                    <Box sx={{ height:6, borderRadius:99, bgcolor:'action.hover', overflow:'hidden' }}>
                      <Box sx={{
                        height:'100%', borderRadius:99,
                        width:`${(cat.total/max)*100}%`,
                        bgcolor: COLORS[i % COLORS.length],
                        transition:'width 0.8s cubic-bezier(0.22,1,0.36,1)',
                      }} />
                    </Box>
                  </Box>
                ));
              })() : Array.from({length:4}).map((_,i) => <Skeleton key={i} height={32} sx={{ mb:1 }} />)}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent transactions */}
        <Grid item xs={12} md={5} className="animate-fade-up-5">
          <Card sx={{ height:'100%' }}>
            <CardContent sx={{ p:2.5 }}>
              <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'center', mb:2 }}>
                <Box>
                  <Typography sx={{ fontFamily:'Outfit', fontWeight:700, fontSize:17, letterSpacing:'-0.02em' }}>
                    Recent Transactions
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize:12 }}>Latest activity</Typography>
                </Box>
                {/* Live indicator */}
                <Box sx={{ display:'flex', alignItems:'center', gap:0.8 }}>
                  <Box sx={{ position:'relative', width:8, height:8 }}>
                    <Box sx={{ width:8, height:8, borderRadius:'50%', bgcolor:'success.main', position:'relative', zIndex:1 }} />
                    <Box className="live-dot" sx={{ position:'absolute', inset:0, borderRadius:'50%', bgcolor:'success.main' }} />
                  </Box>
                  <Typography variant="caption" color="success.main" sx={{ fontSize:11, fontWeight:600 }}>Live</Typography>
                </Box>
              </Box>
              {loadingRecent
                ? Array.from({length:5}).map((_,i) => <Skeleton key={i} height={52} sx={{ mb:0.5, borderRadius:1 }} />)
                : recent.length === 0
                  ? <Box sx={{ textAlign:'center', py:4 }}>
                      <Typography color="text.secondary" variant="body2">No recent transactions</Typography>
                    </Box>
                  : recent.map(tx => <RecentTransactionCard key={tx._id} tx={tx} />)
              }
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
