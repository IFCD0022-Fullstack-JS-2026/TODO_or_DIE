import React, { useEffect, useState } from 'react';
import './Calendario.css'
import { useAuth } from "../context/useAuth.js";

const date = new Date();
const currentMes = date.getMonth() + 1;
const anio = date.getFullYear();

function Calendario() {
    const { token } = useAuth();
    const [mes, setMes] = useState(currentMes);
    const [error, setError] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [datosCalendario, setDatosCalendario] = useState(null);
      
    useEffect(() => {

        const obtenerCalendario = async () => {
            try {
                setCargando(true);
                const datos = await fetch(`http://localhost:3000/api/tasks/calendario?anio=${anio}&mes=${mes}`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                });

                const calendar = await datos.json();

                if (datos.status === 400 && Array.isArray(calendar.errors)) {
                    setError({ api: calendar.errors.join(", ") });
                }

                setDatosCalendario(calendar.data)

            } catch (err) {
                setError({ api: err.message });
            } finally {
                setCargando(false);
            }
        }

        obtenerCalendario();

    }, [mes, token])

    if (cargando) {
        return (
            <div className="calesario-cargando">
                <p>Cargando...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="calendario-error">
                <p>{error.api}</p>
            </div>
        );
    }



    return (
        <div className='calendario'>
 
            <div className='calendario-btn'>
                <button onClick={() => setMes(mes - 1)}>anterior</button>

                <button onClick={() => setMes(mes + 1)}>siguiente</button>
            </div>

            <div className='calendario-table'>
                <div>
                    <div className='calendario-days'>L</div>
                    <div>a</div>
                    <div>a</div>
                    <div>a</div>
                    <div>a</div>
                    <div>a</div>
                </div>
                <div>
                    <div className='calendario-days'>M</div>
                    <div>a</div>
                    <div>a</div>
                    <div>a</div>
                    <div>a</div>
                    <div>a</div>
                </div>
                <div>
                    <div className='calendario-days'>M</div>
                    <div>a</div>
                    <div>a</div>
                    <div>a</div>
                    <div>a</div>
                    <div>a</div>
                </div>
                <div>
                    <div className='calendario-days'>J</div>
                    <div>a</div>
                    <div>a</div>
                    <div>a</div>
                    <div>a</div>
                    <div>a</div>
                </div>
                <div>
                    <div className='calendario-days'>V</div>
                    <div>a</div>
                    <div>a</div>
                    <div>a</div>
                    <div>a</div>
                    <div>a</div>
                </div>
                <div>
                    <div className='calendario-days'>S</div>
                    <div>a</div>
                    <div>a</div>
                    <div>a</div>
                    <div>a</div>
                    <div>a</div>
                </div>
                <div>
                    <div className='calendario-days'>D</div>
                    <div>a</div>
                    <div>a</div>
                    <div>a</div>
                    <div>a</div>
                    <div>a</div>
                </div>
            </div>
        </div>
    );
}

export default Calendario;