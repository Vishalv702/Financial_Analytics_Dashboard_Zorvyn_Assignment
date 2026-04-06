import { Box } from '@mui/material';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useNavigate } from 'react-router-dom';

export default function Layout({ children }) {
  const navigate = useNavigate();

  const handleSearch = (val) => {
    if (val.trim()) navigate('/transactions');
  };

  return (
    <Box sx={{ display:'flex', minHeight:'100vh', bgcolor:'background.default' }}>
      <Sidebar />
      <Box sx={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden', minWidth:0 }}>
        <Navbar onSearch={handleSearch} />
        <Box sx={{ flex:1, p:{ xs:2, md:3 }, overflow:'auto' }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
