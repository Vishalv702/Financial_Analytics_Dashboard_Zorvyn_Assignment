export const formatCurrency = (amount, compact = false) => {
  if (compact && Math.abs(amount) >= 100000)
    return '₹' + (amount / 100000).toFixed(1) + 'L';
  if (compact && Math.abs(amount) >= 1000)
    return '₹' + (amount / 1000).toFixed(1) + 'K';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0,
  }).format(amount);
};

export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });

export const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export const CATEGORY_META = {
  Revenue:       { color:'#22d3a5', bg:'rgba(34,211,165,0.12)',  label:'Revenue' },
  Expense:       { color:'#ff5a7e', bg:'rgba(255,90,126,0.12)',  label:'Expense' },
  Shopping:      { color:'#ff5a7e', bg:'rgba(255,90,126,0.12)',  label:'Shopping' },
  'Food & Dining':{ color:'#f59e0b', bg:'rgba(245,158,11,0.12)', label:'Food & Dining' },
  Travel:        { color:'#38bdf8', bg:'rgba(56,189,248,0.12)',  label:'Travel' },
  Entertainment: { color:'#a78bfa', bg:'rgba(167,139,250,0.12)',label:'Entertainment' },
  Investment:    { color:'#6c63ff', bg:'rgba(108,99,255,0.12)', label:'Investment' },
  Utilities:     { color:'#fb923c', bg:'rgba(251,146,60,0.12)', label:'Utilities' },
  Healthcare:    { color:'#34d399', bg:'rgba(52,211,153,0.12)', label:'Healthcare' },
  Transportation:{ color:'#60a5fa', bg:'rgba(96,165,250,0.12)', label:'Transportation' },
  Education:     { color:'#c084fc', bg:'rgba(192,132,252,0.12)',label:'Education' },
};

export const getCategoryMeta = (cat) =>
  CATEGORY_META[cat] || { color:'#8b90a8', bg:'rgba(139,144,168,0.12)', label: cat };
