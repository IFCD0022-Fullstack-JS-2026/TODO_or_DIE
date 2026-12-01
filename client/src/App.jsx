import './App.css'
import { Routes, Route, Link, NavLink, useNavigate } from 'react-router'
import Login from './pages/Login'
import Registro from './pages/Registro'
import Inicio from './pages/Inicio'
import Hoy from './pages/Hoy'
import NuevaTarea from './pages/NuevaTarea'
import Perfil from './pages/Perfil'
import EditarTarea from './pages/EditarTarea'
import NoEncontrada from './pages/NoEncontrada'
import RutaProtegida from './components/RutaProtegida.jsx'
import Estadisticas from './pages/Estadisticas.jsx'
import Recuperar from './pages/Recuperar.jsx'
import Restablecer from './pages/Restablecer.jsx'
import { useAuth } from './context/useAuth.js'
import BotonTema from './components/BotonTema';
import CambiarPassword from './pages/CambiarPassword';
import Calendario from './pages/Calendario.jsx'
import Confirmar from './pages/Confirmar.jsx'
import { useState, useEffect } from 'react'

function App() {
  const navigate = useNavigate();
  const { logout, usuario } = useAuth();
  const [menuAbierto, setMenuAbierto] = useState(false);

  const handleLogout = () => {
    setMenuAbierto(false);
    logout();
    navigate('/login');
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setMenuAbierto(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <>
      <header className="header">
        <Link to="/" className="header-logo">TODO or DIE</Link>

        <nav className={`${menuAbierto ? 'header-nav-abierto' : 'header-nav'}`}>
          <div className="header-links">
            {usuario ? (
              <>
                <NavLink to="/" onClick={() => setMenuAbierto(false)}>Mis tareas</NavLink>
                <NavLink to="/tasks/hoy" onClick={() => setMenuAbierto(false)}>Para Hoy</NavLink>
                <NavLink to="/tasks/calendario" onClick={() => setMenuAbierto(false)}>Calendario</NavLink>
                <NavLink to="/tareas/estadisticas" onClick={() => setMenuAbierto(false)}>Estadísticas</NavLink>
                <NavLink to="/perfil" onClick={() => setMenuAbierto(false)}>Mi perfil</NavLink>
              </>
            ) : (
              <>
                <NavLink to="/login" onClick={() => setMenuAbierto(false)}>Login</NavLink>
                <NavLink to="/registro"onClick={() => setMenuAbierto(false)}>Registro</NavLink>
              </>
            )}
          </div>

          <div className="header-acciones">
            <BotonTema onClick={() => setMenuAbierto(false)} />
            {usuario && (
              <button type="button" onClick={handleLogout} className="btn-logout">
                Cerrar sesión
              </button>
            )}
          </div>
        </nav>

        <button className='menu-btn' onClick={() => setMenuAbierto(!menuAbierto)}>
          <span></span>
          <span></span>
          <span></span>
        </button>

      </header>

      <Routes>
        <Route path="/" element={
          <RutaProtegida>
            <Inicio />
          </RutaProtegida>
        } />

        <Route path="/login" element={<Login />} />

        <Route path="/tareas/nueva" element={
          <RutaProtegida>
            <NuevaTarea />
          </RutaProtegida>
        } />

        <Route path="/registro" element={<Registro />} />

        <Route path="/perfil" element={
          <RutaProtegida>
            <Perfil />
          </RutaProtegida>
        } />

        <Route path="/perfil/password" element={
          <RutaProtegida>
            <CambiarPassword />
          </RutaProtegida>
        } />

        <Route path="/tareas/:id/editar" element={
          <RutaProtegida>
            <EditarTarea />
          </RutaProtegida>
        } />


        <Route path="/tareas/estadisticas" element={
          <RutaProtegida>
            <Estadisticas />
          </RutaProtegida>
        } />

        <Route path="/recuperar" element={<Recuperar />} />
        <Route path="/restablecer/:token" element={<Restablecer />} />
        <Route path="/confirmar/:token" element={<Confirmar />} />

        <Route path="*" element={<NoEncontrada />} />

        <Route path="/tasks/hoy" element={
          <RutaProtegida>
            <Hoy />
          </RutaProtegida>
        } />

        <Route path="/tasks/calendario" element={
          <RutaProtegida>
            <Calendario />
          </RutaProtegida>
        } />

      </Routes>
    </>
  )
}

export default App