import { useEffect, useState } from 'react';
import './Calendario.css'
import { useAuth } from "../context/useAuth.js";

const date = new Date();
const currentMes = date.getMonth() + 1;
const currentAnio = date.getFullYear();

function Calendario() {
    const { token } = useAuth();
    const [mes, setMes] = useState(currentMes);
    const [anio, setAnio] = useState(currentAnio);
    const [error, setError] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [datosCalendario, setDatosCalendario] = useState(null);

    const cambiarMes = (direccion) => {
        let nuevoMes = mes + direccion;
        let nuevoAnio = anio;

        if (nuevoMes > 12) {
            nuevoMes = 1;
            nuevoAnio += 1;
        } else if (nuevoMes < 1) {
            nuevoMes = 12;
            nuevoAnio -= 1;
        }

        setMes(nuevoMes);
        setAnio(nuevoAnio);
    };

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

    }, [mes, anio, token])

    const primerDiaSemana = (new Date(anio, mes - 1, 1).getDay() + 6) % 7;
    const totalDiasMes = new Date(anio, mes, 0).getDate();

    // Función para buscar tareas que coincidan con una fecha específica (YYYY-MM-DD)
    const obtenerTareasPorFecha = (fechaBuscada) => {
        if (!Array.isArray(datosCalendario)) return [];
        return datosCalendario.filter(item => item.fecha_hora && item.fecha_hora.startsWith(fechaBuscada));
    };

    // Generar la estructura de días intercalando espacios vacíos al inicio
    const generarDiasMes = () => {
        const diasArray = [];

        // Rellenar espacios vacíos antes del día 1 del mes
        for (let i = 0; i < primerDiaSemana; i++) {
            diasArray.push({ vacio: true, id: `vacio-${i}` });
        }

        // Rellenar los días reales del mes
        for (let i = 1; i <= totalDiasMes; i++) {
            const mesStr = String(mes).padStart(2, '0');
            const diaStr = String(i).padStart(2, '0');
            const fechaCompleta = `${anio}-${mesStr}-${diaStr}`;

            diasArray.push({
                vacio: false,
                numeroDia: i,
                fecha: fechaCompleta,
                tareas: obtenerTareasPorFecha(fechaCompleta)
            });
        }

        return diasArray;
    };

    const diasDelMes = generarDiasMes();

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

    const colorPrioridad = (prioridad) => {
        if (prioridad.toLowerCase() == "alta") {
            return "high";
        }

        if (prioridad.toLowerCase() == "baja") {
            return "low";
        }

        return "medium";
    }


    return (
        <div className='calendario'>


            <div className='calendario-btn'>
                <button onClick={() => cambiarMes(-1)}>anterior</button>

                <button onClick={() => cambiarMes(+1)}>siguiente</button>
            </div>
            <div className='calendario-fecha'>{mes} / {anio}</div>

            <div className='calendario-table'>
                <div className='calendario-days'>L</div>
                <div className='calendario-days'>M</div>
                <div className='calendario-days'>X</div>
                <div className='calendario-days'>J</div>
                <div className='calendario-days'>V</div>
                <div className='calendario-days'>S</div>
                <div className='calendario-days'>D</div>
                {diasDelMes.map((dia) => (
                    dia.vacio ? (
                        <div key={dia.id} className='calendario-celda vacia'></div>
                    ) : (
                        <div key={dia.fecha} className='calendario-celda'>
                            <span className="numero-dia">{dia.numeroDia}</span>
                            <div className="tareas-contenedor">
                                {dia.tareas.map((tarea, index) => (
                                    <div key={index} className="calendario-tarea-item" title={tarea.titulo}>
                                        <div>
                                            <div>{tarea.titulo}</div>
                                            <span style={{ backgroundColor: `var(--color-priority-${colorPrioridad(tarea.prioridad)})` }}>
                                                {tarea.prioridad}
                                            </span>
                                        </div>

                                    </div>
                                ))}
                            </div>
                        </div>
                    )
                ))}

            </div>
        </div>
    );
}

export default Calendario;