import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import SimulationPage from './pages/SimulationPage';
import NotFound from './pages/NotFound';
import Dashboard from './pages/Dashboard';
import Glosarium from './pages/Glosarium';
import Tentang from './pages/Tentang';
import Privasi from './pages/Privasi';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="simulasi" element={<Catalog />} />
        <Route path="simulasi/:slug" element={<SimulationPage />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="glosarium" element={<Glosarium />} />
        <Route path="privasi" element={<Privasi />} />
        <Route path="tentang" element={<Tentang />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
