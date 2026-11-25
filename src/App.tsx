import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import ComingSoon from './pages/ComingSoon';
import Catalog from './pages/Catalog';
import SimulationPage from './pages/SimulationPage';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="simulasi" element={<Catalog />} />
        <Route path="simulasi/:slug" element={<SimulationPage />} />
        <Route path="dashboard" element={<ComingSoon title="Dashboard Progres" phase={6} />} />
        <Route path="glosarium" element={<ComingSoon title="Glosarium & Rumus" phase={7} />} />
        <Route path="privasi" element={<ComingSoon title="Kebijakan Privasi" phase={7} />} />
        <Route path="tentang" element={<ComingSoon title="Tentang EksplorLab" phase={7} />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
