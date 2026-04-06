import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip } from 'chart.js';
import { Box, Typography } from '@mui/material';
import { formatCurrency } from '../../utils/format';
import { useApp } from '../../context/AppContext';

ChartJS.register(ArcElement, Tooltip);

const COLORS = ['#ff5a7e','#f59e0b','#6c63ff','#38bdf8','#a78bfa','#fb923c','#60a5fa','#34d399','#c084fc'];

export default function CategoryDonut({ data }) {
  const { theme } = useApp();
  const dark = theme === 'dark';
  if (!data?.length) return null;

  const total = data.reduce((s,d) => s + d.total, 0);

  const chartData = {
    labels: data.map(d => d._id),
    datasets:[{ data: data.map(d => d.total), backgroundColor: COLORS, borderWidth:0, hoverOffset:8 }],
  };

  const options = {
    responsive:true, maintainAspectRatio:false, cutout:'74%',
    plugins:{
      legend:{ display:false },
      tooltip:{
        backgroundColor: dark ? '#161926' : '#fff',
        titleColor: dark ? '#e8eaf2' : '#0d0f1a',
        bodyColor:  dark ? '#7c8098' : '#5a5f7a',
        borderColor: dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
        borderWidth:1, padding:10, cornerRadius:10,
        callbacks:{ label:(ctx) => ` ${formatCurrency(ctx.parsed)} (${((ctx.parsed/total)*100).toFixed(1)}%)` },
      },
    },
  };

  return (
    <Box>
      <Box sx={{ position:'relative', height:190 }}>
        <Doughnut data={chartData} options={options} />
        <Box sx={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)', textAlign:'center', pointerEvents:'none' }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize:10, textTransform:'uppercase', letterSpacing:'0.06em', fontWeight:700, display:'block' }}>
            Total
          </Typography>
          <Typography sx={{ fontFamily:'Outfit', fontWeight:800, fontSize:18, letterSpacing:'-0.02em', lineHeight:1.2 }}>
            {formatCurrency(total, true)}
          </Typography>
        </Box>
      </Box>

      {/* Legend grid */}
      <Box sx={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:0.8, mt:2 }}>
        {data.map((d,i) => (
          <Box key={d._id} sx={{ display:'flex', alignItems:'center', gap:1 }}>
            <Box sx={{ width:8, height:8, borderRadius:'3px', bgcolor:COLORS[i], flexShrink:0 }} />
            <Typography variant="caption" color="text.secondary" noWrap sx={{ fontSize:11, fontWeight:500 }}>
              {d._id}
            </Typography>
            <Typography variant="caption" sx={{ ml:'auto', fontWeight:700, fontSize:11, color:'text.primary', flexShrink:0 }}>
              {((d.total/total)*100).toFixed(0)}%
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
