import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Box, Typography, Paper, Stack, TextField, Select, MenuItem,
  Avatar, Chip, Pagination, CircularProgress, Button, IconButton,
  Tooltip, Menu, MenuItem as MuiMenuItem, Alert, Collapse,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import FileDownloadRoundedIcon from '@mui/icons-material/FileDownloadRounded';
import FilterListRoundedIcon from '@mui/icons-material/FilterListRounded';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import { format } from 'date-fns';
import axiosInstance from '../utils/axios';
import { useApp } from '../context/AppContext';
import { formatCurrency, getCategoryMeta } from '../utils/format';
import { exportToCSV, exportToJSON } from '../utils/export';
import TransactionModal from '../components/modals/TransactionModal';

const LIMIT = 10;

export default function TransactionsPage() {
  const { isAdmin, showToast } = useApp();
  const [searchParams] = useSearchParams();

  const [transactions, setTransactions] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [search, setSearch]             = useState(searchParams.get('search') || '');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter]     = useState('');
  const [fromDate, setFromDate]             = useState('');
  const [toDate, setToDate]                 = useState('');
  const [sortBy, setSortBy]                 = useState('date');
  const [order, setOrder]                   = useState('desc');
  const [page, setPage]                     = useState(1);
  const [showFilters, setShowFilters]       = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editData, setEditData]   = useState(null);
  const [exportAnchor, setExportAnchor] = useState(null);

  const fetchTransactions = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const params = new URLSearchParams();
      if (search)         params.append('search', search);
      if (categoryFilter) params.append('category', categoryFilter);
      if (statusFilter)   params.append('status', statusFilter);
      if (fromDate)       params.append('from', fromDate);
      if (toDate)         params.append('to', toDate);
      params.append('sortBy', sortBy);
      params.append('order', order);
      params.append('page', page);
      params.append('limit', LIMIT);
      const res = await axiosInstance.get(`/dashboard/transactions?${params}`);
      setTransactions(res.data.data);
      setTotal(res.data.total);
    } catch { setError('Failed to load transactions.'); }
    finally  { setLoading(false); }
  }, [search, categoryFilter, statusFilter, fromDate, toDate, sortBy, order, page]);

  useEffect(() => { const t = setTimeout(fetchTransactions, 320); return () => clearTimeout(t); }, [fetchTransactions]);
  useEffect(() => { setPage(1); }, [search, categoryFilter, statusFilter, fromDate, toDate]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await axiosInstance.delete(`/dashboard/transactions/${id}`);
      showToast('Transaction deleted');
      fetchTransactions();
    } catch { showToast('Failed to delete', 'error'); }
  };

  const handleExport = async (type) => {
    setExportAnchor(null);
    try {
      const res = await axiosInstance.get('/dashboard/transactions?limit=10000');
      if (type === 'csv') exportToCSV(res.data.data);
      else exportToJSON(res.data.data);
      showToast(`Exported as ${type.toUpperCase()}`);
    } catch { showToast('Export failed', 'error'); }
  };

  const handleSort = (field) => {
    if (sortBy === field) setOrder(o => o === 'asc' ? 'desc' : 'asc');
    else { setSortBy(field); setOrder('desc'); }
  };

  const hasFilters = search || categoryFilter || statusFilter || fromDate || toDate;
  const totalPages = Math.ceil(total / LIMIT);

  const SortIcon = ({ field }) => {
    if (sortBy !== field) return null;
    return order === 'asc'
      ? <ArrowUpwardRoundedIcon sx={{ fontSize:12, ml:0.3, verticalAlign:'middle' }} />
      : <ArrowDownwardRoundedIcon sx={{ fontSize:12, ml:0.3, verticalAlign:'middle' }} />;
  };

  return (
    <Box className="animate-fade-up">
      {/* Header */}
      <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', mb:3 }}>
        <Box>
          <Typography sx={{ fontFamily:'Outfit', fontWeight:700, fontSize:22, letterSpacing:'-0.02em' }}>
            Transactions
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize:12 }}>
            {total > 0 ? `${total} records found` : 'No records found'}
          </Typography>
        </Box>
        <Box sx={{ display:'flex', gap:1 }}>
          <Button variant="outlined" size="small" startIcon={<FileDownloadRoundedIcon />}
            onClick={e => setExportAnchor(e.currentTarget)}
            sx={{ borderRadius:'10px', fontSize:13 }}>
            Export CSV
          </Button>
          {isAdmin && (
            <Button variant="contained" size="small" startIcon={<AddRoundedIcon />}
              onClick={() => { setEditData(null); setModalOpen(true); }}
              sx={{ borderRadius:'10px', fontSize:13 }}>
              Add
            </Button>
          )}
        </Box>
      </Box>

      <Menu anchorEl={exportAnchor} open={Boolean(exportAnchor)} onClose={() => setExportAnchor(null)}>
        <MuiMenuItem onClick={() => handleExport('csv')} sx={{ fontSize:13 }}>Export as CSV</MuiMenuItem>
        <MuiMenuItem onClick={() => handleExport('json')} sx={{ fontSize:13 }}>Export as JSON</MuiMenuItem>
      </Menu>

      {/* Search + filter bar */}
      <Paper sx={{ p:2, mb:2 }}>
        <Stack direction={{ xs:'column', sm:'row' }} spacing={1.5} alignItems="center">
          <TextField
            placeholder="Search by name or category…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            size="small"
            sx={{ flex:1, minWidth:200,
              '& .MuiOutlinedInput-root':{ borderRadius:'10px', fontSize:13 },
            }}
          />
          <Button
            size="small"
            variant={showFilters ? 'contained' : 'outlined'}
            startIcon={<FilterListRoundedIcon />}
            onClick={() => setShowFilters(p => !p)}
            sx={{ borderRadius:'10px', fontSize:13, flexShrink:0, whiteSpace:'nowrap' }}
          >
            Filters {hasFilters ? '•' : ''}
          </Button>
          {hasFilters && (
            <Button size="small" onClick={() => { setSearch(''); setCategoryFilter(''); setStatusFilter(''); setFromDate(''); setToDate(''); }}
              sx={{ fontSize:13, flexShrink:0 }}>
              Clear
            </Button>
          )}
        </Stack>

        <Collapse in={showFilters}>
          <Stack direction={{ xs:'column', sm:'row' }} spacing={1.5} sx={{ mt:1.5 }} flexWrap="wrap">
            <Select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} size="small" displayEmpty
              sx={{ minWidth:150, fontSize:13, borderRadius:'10px' }}>
              <MenuItem value="" sx={{ fontSize:13 }}>All Categories</MenuItem>
              <MenuItem value="Revenue" sx={{ fontSize:13 }}>Revenue</MenuItem>
              <MenuItem value="Expense" sx={{ fontSize:13 }}>Expense</MenuItem>
            </Select>
            <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} size="small" displayEmpty
              sx={{ minWidth:130, fontSize:13, borderRadius:'10px' }}>
              <MenuItem value="" sx={{ fontSize:13 }}>All Status</MenuItem>
              <MenuItem value="Paid" sx={{ fontSize:13 }}>Paid</MenuItem>
              <MenuItem value="Pending" sx={{ fontSize:13 }}>Pending</MenuItem>
            </Select>
            <TextField type="date" label="From" value={fromDate} onChange={e => setFromDate(e.target.value)}
              size="small" InputLabelProps={{ shrink:true }}
              sx={{ minWidth:145, '& .MuiOutlinedInput-root':{ borderRadius:'10px', fontSize:13 } }} />
            <TextField type="date" label="To" value={toDate} onChange={e => setToDate(e.target.value)}
              size="small" InputLabelProps={{ shrink:true }}
              sx={{ minWidth:145, '& .MuiOutlinedInput-root':{ borderRadius:'10px', fontSize:13 } }} />
          </Stack>
        </Collapse>
      </Paper>

      {error && <Alert severity="error" sx={{ mb:2 }} onClose={() => setError('')}>{error}</Alert>}

      {/* Table */}
      <Paper sx={{ overflow:'hidden' }}>
        {/* Header */}
        <Box sx={{
          display:'grid', gridTemplateColumns:'2fr 1.3fr 1.1fr 1.1fr 1fr 70px',
          px:2.5, py:1.5, borderBottom:'1px solid', borderColor:'divider',
          bgcolor:'background.default',
        }}>
          {[['Name',''], ['Date','date'], ['Category',''], ['Amount','amount'], ['Status',''], ['','']].map(([h,f], i) => (
            <Typography key={i} variant="caption" sx={{
              fontWeight:700, fontSize:11, textTransform:'uppercase', letterSpacing:'0.06em',
              color: f && sortBy === f ? 'primary.main' : 'text.disabled',
              cursor: f ? 'pointer' : 'default',
              userSelect:'none',
              '&:hover':{ color: f ? 'primary.main' : 'text.disabled' },
            }} onClick={() => f && handleSort(f)}>
              {h}{f && <SortIcon field={f} />}
            </Typography>
          ))}
        </Box>

        {loading ? (
          <Box sx={{ display:'flex', justifyContent:'center', py:6 }}>
            <CircularProgress size={28} sx={{ color:'primary.main' }} />
          </Box>
        ) : transactions.length === 0 ? (
          <Box sx={{ textAlign:'center', py:8 }}>
            <Typography sx={{ fontSize:32, mb:1 }}>🔍</Typography>
            <Typography fontWeight={600} sx={{ mb:0.5 }}>No transactions found</Typography>
            <Typography variant="body2" color="text.secondary">Try adjusting your search or filters</Typography>
          </Box>
        ) : (
          transactions.map((tx, idx) => {
            const meta = getCategoryMeta(tx.category);
            const isIncome = tx.category === 'Revenue';
            return (
              <Box key={tx._id} sx={{
                display:'grid', gridTemplateColumns:'2fr 1.3fr 1.1fr 1.1fr 1fr 70px',
                alignItems:'center', px:2.5, py:1.5,
                borderBottom:'1px solid', borderColor:'divider',
                '&:last-child':{ borderBottom:'none' },
                '&:hover':{ bgcolor:'action.hover' },
                transition:'background 0.12s',
                animation:`fadeUp 0.3s ${idx * 0.03}s both`,
                '@keyframes fadeUp':{ from:{ opacity:0, transform:'translateY(6px)' }, to:{ opacity:1, transform:'none' } },
              }}>
                {/* Name */}
                <Box sx={{ display:'flex', alignItems:'center', gap:1.5 }}>
                  <Avatar src={tx.user_profile} alt={tx.user_id} sx={{ width:32, height:32, fontSize:12, fontWeight:700 }} />
                  <Box sx={{ minWidth:0 }}>
                    <Typography variant="body2" fontWeight={600} noWrap sx={{ fontSize:13 }}>{tx.user_id}</Typography>
                    {tx.note && <Typography variant="caption" color="text.disabled" noWrap sx={{ fontSize:11 }}>{tx.note}</Typography>}
                  </Box>
                </Box>

                {/* Date */}
                <Typography variant="body2" color="text.secondary" sx={{ fontSize:12.5 }}>
                  {format(new Date(tx.date), 'dd MMM yyyy')}
                </Typography>

                {/* Category */}
                <Chip label={tx.category} size="small" sx={{
                  width:'fit-content', fontWeight:700, fontSize:11,
                  bgcolor: meta.bg, color: meta.color, border:'none', height:22,
                }} />

                {/* Amount */}
                <Typography variant="body2" fontWeight={700} sx={{
                  fontSize:13, letterSpacing:'-0.01em',
                  color: isIncome ? 'success.main' : 'error.main',
                }}>
                  {isIncome ? '+' : '-'}{formatCurrency(Math.abs(tx.amount))}
                </Typography>

                {/* Status */}
                <Chip label={tx.status} size="small" sx={{
                  width:'fit-content', fontWeight:700, fontSize:11, height:22,
                  bgcolor: tx.status === 'Paid' ? 'rgba(34,211,165,0.1)' : 'rgba(245,158,11,0.1)',
                  color:   tx.status === 'Paid' ? 'success.main' : 'warning.main',
                  border:'none',
                }} />

                {/* Actions */}
                <Box sx={{ display:'flex', gap:0.3 }}>
                  {isAdmin && (<>
                    <Tooltip title="Edit">
                      <IconButton size="small" onClick={() => { setEditData(tx); setModalOpen(true); }}
                        sx={{ color:'text.disabled', '&:hover':{ color:'primary.main' }, borderRadius:'8px' }}>
                        <EditRoundedIcon sx={{ fontSize:15 }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton size="small" onClick={() => handleDelete(tx._id)}
                        sx={{ color:'text.disabled', '&:hover':{ color:'error.main' }, borderRadius:'8px' }}>
                        <DeleteRoundedIcon sx={{ fontSize:15 }} />
                      </IconButton>
                    </Tooltip>
                  </>)}
                </Box>
              </Box>
            );
          })
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'center', px:2.5, py:1.5, borderTop:'1px solid', borderColor:'divider' }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize:12 }}>
              Showing {(page-1)*LIMIT+1}–{Math.min(page*LIMIT,total)} of {total}
            </Typography>
            <Pagination count={totalPages} page={page} onChange={(_,v) => setPage(v)} size="small" color="primary"
              sx={{ '& .MuiPaginationItem-root':{ borderRadius:'8px', fontSize:12, fontWeight:600 } }} />
          </Box>
        )}
      </Paper>

      <TransactionModal open={modalOpen} onClose={() => setModalOpen(false)} onSaved={() => { fetchTransactions(); showToast(editData ? 'Transaction updated' : 'Transaction added'); }} editData={editData} />
    </Box>
  );
}
