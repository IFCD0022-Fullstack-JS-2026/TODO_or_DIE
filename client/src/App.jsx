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
import { useState } from 'react'

function App() {
  const navigate = useNavigate();
  const { logout, usuario } = useAuth();
  const [menuAbierto, setMenuAbierto] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <header className="header">
        <Link to="/" className="header-logo">TODO or DIE</Link>

        <nav className="header-nav">
          <div className="header-links">
            {usuario ? (
              <>
                <NavLink to="/">Mis tareas</NavLink>
                <NavLink to="/tasks/hoy">Para Hoy</NavLink>
                <NavLink to="/tasks/calendario">Calendario</NavLink>
                <NavLink to="/tareas/estadisticas">Estadísticas</NavLink>
                <NavLink to="/perfil">Mi perfil</NavLink>
              </>
            ) : (
              <>
                <NavLink to="/login">Login</NavLink>
                <NavLink to="/registro">Registro</NavLink>
              </>
            )}
          </div>

          <div className="header-acciones">
            <BotonTema />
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
        {
          menuAbierto && (
           
              <nav className='header-nav-abierto'>
                <div className="header-links">
                  {usuario ? (
                    <>
                      <NavLink to="/">Mis tareas</NavLink>
                      <NavLink to="/tasks/hoy">Para Hoy</NavLink>
                      <NavLink to="/tasks/calendario">Calendario</NavLink>
                      <NavLink to="/tareas/estadisticas">Estadísticas</NavLink>
                      <NavLink to="/perfil">Mi perfil</NavLink>
                    </>
                  ) : (
                    <>
                      <NavLink to="/login">Login</NavLink>
                      <NavLink to="/registro">Registro</NavLink>
                    </>
                  )}
                </div>

                <div className="header-acciones">
                  <BotonTema />
                  {usuario && (
                    <button type="button" onClick={handleLogout} className="btn-logout">
                      Cerrar sesión
                    </button>
                  )}
                </div>
              </nav>
        
          )
        }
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