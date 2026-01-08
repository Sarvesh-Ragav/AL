import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ProductionProvider } from './context/ProductionContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import EmployeeEntry from './pages/EmployeeEntry';
import SupervisorReview from './pages/SupervisorReview';
import Reports from './pages/Reports';
import ExcelUpload from './pages/ExcelUpload';
import './App.css';

function App() {
  return (
    <ProductionProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Login />} />
            <Route path="login" element={<Login />} />
            <Route path="employee-entry" element={<EmployeeEntry />} />
            <Route path="supervisor-review" element={<SupervisorReview />} />
            <Route path="reports" element={<Reports />} />
            <Route path="excel-upload" element={<ExcelUpload />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ProductionProvider>
  );
}

export default App;
