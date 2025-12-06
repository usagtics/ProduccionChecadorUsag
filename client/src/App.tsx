import { BrowserRouter, Routes, Route } from 'react-router-dom';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import TaskPage from './pages/TaskPage';
import HomePage from './pages/HomePage';
import TasksFormPage from './pages/TasksFormPage';
import ProfilePage from './pages/ProfilePage';

import EmployeePage from './pages/Admin/EmpleadoPage';
import EmployeesFormPage from './pages/Admin/EmpleadosFormPage';

import ProtectedRoute from './ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { TaskProvider } from './context/TasksContext';
import { EmployeeProvider } from './context/EmpleadoContext';
import Navbar from './components/Navbar';
import NavbarAdmin from './components/NavbarAdmin';
import { useAuth } from './context/AuthContext';
import { TipoHorarioProvider } from './context/tipohorarioContext'; 
import TipoHorarioPage from './pages/Admin/tipohorarioPage';
import PlantelesPage from './pages/Admin/plantelesPage';
import { PlantelesProvider } from "./context/plantelesContext";
import ChecadaPage from './pages/ChecadasPage';
import { ChecadasProvider } from './context/checadasContext'; 
import { ReporteChecadasProvider } from './context/ReporteChecadasContext'; 
import ReporteChecadasPage from './pages/Admin/ReporteChecadas';
import DashboardPage from './pages/Admin/DashboardPage';


 
function App() {
  return (
    <AuthProvider>
      <TaskProvider>
        <EmployeeProvider>
          <TipoHorarioProvider>
            <PlantelesProvider>
              <ChecadasProvider>
                <ReporteChecadasProvider>  
                  <BrowserRouter>
                    <AuthContent />
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/login" element={<LoginPage />} />


                      <Route element={<ProtectedRoute />}>
                        <Route path="/dashboard" element={<DashboardPage />} />
                        <Route path="/tasks" element={<TaskPage />} />
                        <Route path="/add-task" element={<TasksFormPage />} />
                        <Route path="/register" element={<RegisterPage />} />

                        <Route path="/tasks/:id" element={<TasksFormPage />} />
                        <Route path="/profile" element={<ProfilePage />} />
                        <Route path="/checadas" element={<ChecadaPage />} />

                        <Route path="/employees" element={<EmployeePage />} />
                        <Route path="/add-employee" element={<EmployeesFormPage />} />
                        <Route path="/employees/:id" element={<EmployeesFormPage />} />

                        <Route path="/tipo-horarios" element={<TipoHorarioPage />} />
                        <Route path="/planteles" element={<PlantelesPage />} />

                        <Route path="/reporte-checadas" element={<ReporteChecadasPage />} />
                      </Route>
                    </Routes>
                  </BrowserRouter>
                </ReporteChecadasProvider>
              </ChecadasProvider>
            </PlantelesProvider>
          </TipoHorarioProvider>
        </EmployeeProvider>
      </TaskProvider>
    </AuthProvider>
  );
}

function AuthContent() {
  const { user, isAuthenticated } = useAuth();

  return (
    <>
      {isAuthenticated && user?.role === 'admin' ? (
        <NavbarAdmin />
      ) : (
        <Navbar />
      )}
    </>
  );
}

export default App;
