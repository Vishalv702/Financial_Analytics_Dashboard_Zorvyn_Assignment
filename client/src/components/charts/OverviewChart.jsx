import { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler } from 'chart.js';
import { Box, Typography, Skeleton, ToggleButtonGroup, ToggleButton } from '@mui/material';
import axiosInstance from '../../utils/axios';
import { MONTH_NAMES } from '../../utils/format';
import { useApp } from '../../context/AppContext';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);

export default function OverviewChart() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('both');
  const { theme } = useApp();
  const dark = theme === 'dark';

  useEffect(() => {
    axiosInstance.get('/dashboard/monthly-stats')
      .then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton variant="rectangular" height={280} sx={{ borderRadius:2 }} />;
  if (!data) return null;

  const incomeData  = data.map(d => d.income);
  const expenseData = data.map(d => d.expenses);
  const gridColor   = dark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
  const tickColor   = dark ? '#4a4f6a' : '#9ca3c0';

  const chartData = {
    labels: MONTH_NAMES,
    datasets: [
      ...(view !== 'expenses' ? [{
        label:'Income', data: incomeData,
        borderColor:'#22d3a5', backgroundColor:'rgba(34,211,165,0.07)',
        tension:0.45, fill:true, pointRadius:0, pointHoverRadius:5,
        pointHoverBackgroundColor:'#22d3a5', borderWidth:2.5,
      }] : []),
      ...(view !== 'income' ? [{
        label:'Expenses', data: expenseData,
        borderColor:'#ff5a7e', backgroundColor:'rgba(255,90,126,0.07)',
        tension:0.45, fill:true, pointRadius:0, pointHoverRadius:5,
        pointHoverBackgroundColor:'#ff5a7e', borderWidth:2.5,
      }] : []),
    ],
  };

  const options = {
    responsive:true, maintainAspectRatio:false,
    interaction:{ mode:'index', intersect:false },
    plugins:{
      legend:{ display:false },
      tooltip:{
        backgroundColor: dark ? '#161926' : '#fff',
        titleColor: dark ? '#e8eaf2' : '#0d0f1a',
        bodyColor:  dark ? '#7c8098' : '#5a5f7a',
        borderColor: dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
        borderWidth:1, padding:12, cornerRadius:10,
        titleFont:{ family:'"Plus Jakarta Sans"', weight:'700', size:13 },
        bodyFont:{ family:'"Plus Jakarta Sans"', size:12 },
        callbacks:{
          label:(ctx) => {
            const v = ctx.parsed.y;
            const label = ctx.dataset.label;
            const formatted = v >= 100000 ? '₹'+(v/100000).toFixed(1)+'L' : v >= 1000 ? '₹'+(v/1000).toFixed(1)+'K' : '₹'+v;
            return ` ${label}: ${formatted}`;
          },
        },
      },
    },
    scales:{
      x:{ ticks:{ color:tickColor, font:{ size:11, family:'"Plus Jakarta Sans"' } }, grid:{ color:gridColor }, border:{ display:false } },
      y:{
        ticks:{
          color:tickColor, font:{ size:11, family:'"Plus Jakarta Sans"' },
          callback:(v) => v >= 100000 ? '₹'+(v/100000).toFixed(0)+'L' : v >= 1000 ? '₹'+(v/1000).toFixed(0)+'K' : '₹'+v,
        },
        grid:{ color:gridColor }, border:{ display:false },
      },
    },
  };

  return (
    <Box>
      <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'center', mb:2.5 }}>
        <Box>
          <Typography sx={{ fontFamily:'Outfit', fontWeight:700, fontSize:17, letterSpacing:'-0.02em' }}>
            Monthly Cash Flow
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize:12 }}>
            Income vs Expense trend
          </Typography>
        </Box>
        <ToggleButtonGroup value={view} exclusive onChange={(_,v) => v && setView(v)} size="small" sx={{
          '& .MuiToggleButton-root':{ px:1.5, py:0.5, fontSize:11.5, fontWeight:600, fontFamily:'"Plus Jakarta Sans"', textTransform:'none', border:'1px solid', borderColor:'divider', borderRadius:'8px !important' },
          '& .Mui-selected':{ bgcolor:'rgba(108,99,255,0.12) !important', color:'primary.main !important', borderColor:'rgba(108,99,255,0.3) !important' },
          gap:0.5,
        }}>
          <ToggleButton value="both">Both</ToggleButton>
          <ToggleButton value="income">Income</ToggleButton>
          <ToggleButton value="expenses">Expense</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Legend */}
      <Box sx={{ display:'flex', gap:2, mb:2 }}>
        {view !== 'expenses' && (
          <Box sx={{ display:'flex', alignItems:'center', gap:0.8 }}>
            <Box sx={{ width:24, height:3, borderRadius:2, bgcolor:'#22d3a5' }} />
            <Typography variant="caption" color="text.secondary" sx={{ fontSize:11.5, fontWeight:500 }}>Income</Typography>
          </Box>
        )}
        {view !== 'income' && (
          <Box sx={{ display:'flex', alignItems:'center', gap:0.8 }}>
            <Box sx={{ width:24, height:3, borderRadius:2, bgcolor:'#ff5a7e' }} />
            <Typography variant="caption" color="text.secondary" sx={{ fontSize:11.5, fontWeight:500 }}>Expense</Typography>
          </Box>
        )}
      </Box>

      <Box sx={{ height:250, position:'relative' }}>
        <Line data={chartData} options={options} />
      </Box>
    </Box>
  );
}
