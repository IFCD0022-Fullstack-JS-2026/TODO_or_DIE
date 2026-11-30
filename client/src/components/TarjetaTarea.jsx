import { Link } from 'react-router';
import { formatearFecha } from '../utils/fecha';

function TarjetaTarea({ tarea, onCambiarEstado, onBorrar }) {
    return (
        <article
            className={`inicio-card ${tarea.completada ? 'inicio-card-hecha' : ''}`}
        >
            <div>
                <h3 className="inicio-card-titulo">{tarea.titulo}</h3>
                <p className="inicio-desc">{tarea.descripcion}</p>
            </div>

            <div className="inicio-propiedad">
                <span className="inicio-fecha">{formatearFecha(tarea.fecha_hora)}</span>
                <span className={`inicio-prioridad inicio-prioridad-${tarea.prioridad}`}>
                    {tarea.prioridad}
                </span>
                <span className="inicio-cat">{tarea.categoria}</span>
            </div>

            <div className="inicio-botones">
                <select
                    className={`inicio-estado ${tarea.completada ? 'inicio-estado-hecha' : 'inicio-estado-pendiente'}`}
                    value={tarea.completada ? 'hecha' : 'pendiente'}
                    onChange={(e) => onCambiarEstado(tarea.id, e.target.value === 'hecha')}
                    aria-label="Estado de la tarea"
                >
                    <option value="pendiente">Pendiente</option>
                    <option value="hecha">Hecha</option>
                </select>

                <div className="inicio-acciones">
                    <Link to={`/tareas/${tarea.id}/editar`} className="inicio-editar">
                        Editar
                    </Link>
                    <button className="inicio-borrar" onClick={() => onBorrar(tarea.id)}>
                        Borrar
                    </button>
                </div>
            </div>
        </article>
    );
}

export default TarjetaTarea;