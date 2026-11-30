export function formatearFecha(fecha_hora) {
    if (!fecha_hora) return '';
    const dia = fecha_hora.slice(8, 10);
    const mes = fecha_hora.slice(5, 7);
    const anio = fecha_hora.slice(0, 4);
    const hora = fecha_hora.slice(11, 16);
    return `${dia}/${mes}/${anio} ${hora}`;
}