import { useEffect, useState } from 'react';
import './Inicio.css';
import './Calendario.css';
import { useAuth } from '../context/useAuth.js';

const MESES = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const DIAS_SEMANA = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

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
                const datos = await fetch(
                    `http://localhost:3000/api/tasks/calendario?anio=${anio}&mes=${mes}`,
                    {
                        method: 'GET',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        }
                    }
                );
                const calendar = await datos.json();
                if (datos.status === 400 && Array.isArray(calendar.errors)) {
                    setError({ api: calendar.errors.join(', ') });
                }
                setDatosCalendario(calendar.data);
            } catch (err) {
                setError({ api: err.message });
            } finally {
                setCargando(false);
            }
        };
        obtenerCalendario();
    }, [mes, anio, token]);

    const primerDiaSemana = (new Date(anio, mes - 1, 1).getDay() + 6) % 7;
    const totalDiasMes = new Date(anio, mes, 0).getDate();

    const hoy = new Date();
    const hoyStr = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;

    const obtenerTareasPorFecha = (fechaBuscada) => {
        if (!Array.isArray(datosCalendario)) return [];
        return datosCalendario.filter(
            (item) => item.fecha_hora && item.fecha_hora.startsWith(fechaBuscada)
        );
    };

    const generarDiasMes = () => {
        const diasArray = [];
        for (let i = 0; i < primerDiaSemana; i++) {
            diasArray.push({ vacio: true, id: `vacio-${i}` });
        }
        for (let i = 1; i <= totalDiasMes; i++) {
            const mesStr = String(mes).padStart(2, '0');
            const diaStr = String(i).padStart(2, '0');
            const fechaCompleta = `${anio}-${mesStr}-${diaStr}`;
            const fechaObj = new Date(anio, mes - 1, i);
            const diaSemana = DIAS_SEMANA[fechaObj.getDay()];
            diasArray.push({
                vacio: false,
                numeroDia: i,
                fecha: fechaCompleta,
                diaSemana,
                tareas: obtenerTareasPorFecha(fechaCompleta)
            });
        }
        return diasArray;
    };

    const diasDelMes = generarDiasMes();

    if (cargando) {
        return <p className="calendario-estado">Cargando...</p>;
    }

    if (error) {
        return <p className="calendario-estado calendario-error">{error.api}</p>;
    }

    const clasePrioridad = (prioridad) => {
        const p = (prioridad || '').toLowerCase();
        if (p === 'alta') return 'calendario-prioridad-alta';
        if (p === 'baja') return 'calendario-prioridad-baja';
        return 'calendario-prioridad-media';
    };

    return (
        <main className="calendario">
            <h1 className="inicio-titulo">Calendario</h1>

            <div className="calendario-cabecera">
                <button
                    type="button"
                    className="calendario-btn"
                    onClick={() => cambiarMes(-1)}
                >
                    ‹ Anterior
                </button>

                <h2 className="calendario-fecha">
                    {MESES[mes - 1]} {anio}
                </h2>

                <button
                    type="button"
                    className="calendario-btn"
                    onClick={() => cambiarMes(1)}
                >
                    Siguiente ›
                </button>
            </div>

            <div className="calendario-table">
                {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((letra, i) => (
                    <div key={`dia-semana-${i}`} className="calendario-dia-semana">
                        {letra}
                    </div>
                ))}

                {diasDelMes.map((dia) => {
                    if (dia.vacio) {
                        return (
                            <div
                                key={dia.id}
                                className="calendario-celda calendario-celda-vacia"
                            />
                        );
                    }

                    const esHoy = dia.fecha === hoyStr;

                    return (
                        <div
                            key={dia.fecha}
                            className={`calendario-celda ${esHoy ? 'calendario-hoy' : ''}`}
                        >
                            <div className="calendario-info-dia">
                                <span className="calendario-numero-dia">
                                    {dia.numeroDia}
                                </span>
                                <span className="calendario-dia-nombre">
                                    {dia.diaSemana}
                                </span>
                            </div>

                            <div className="calendario-tareas">
                                {dia.tareas.map((tarea) => (
                                    <div key={tarea.id} className="calendario-tarea-item">
                                        <span className="calendario-tarea-titulo">
                                            {tarea.titulo}
                                        </span>
                                        <span
                                            className={`calendario-prioridad ${clasePrioridad(tarea.prioridad)}`}
                                        >
                                            {tarea.prioridad}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </main>
    );
}

export default Calendario;