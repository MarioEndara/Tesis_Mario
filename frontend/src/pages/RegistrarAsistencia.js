import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const obtenerRol = () => {
    const directo = localStorage.getItem('rol');
    if (directo) return directo.toLowerCase();
    for (const clave of ['usuario', 'user', 'operador']) {
        const raw = localStorage.getItem(clave);
        if (!raw) continue;
        try {
            const parsed = JSON.parse(raw);
            const rol = parsed?.rol || parsed?.usuario?.rol;
            if (rol) return String(rol).toLowerCase();
        } catch (_) {}
    }
    return '';
};

const normalizarFecha = (valor) => {
    if (!valor) return '';
    return new Date(valor).toISOString().split('T')[0];
};

const obtenerSimbolo = (estado) => {
    if (estado === 'Presente') return { icono: '✅', texto: 'Presente', color: '#27ae60' };
    if (estado === 'Falta') return { icono: '❌', texto: 'Falta', color: '#e74c3c' };
    if (estado === 'Justificada') return { icono: '📝', texto: 'Justificada', color: '#f39c12' };
    return { icono: '—', texto: 'Sin registrar', color: '#95a5a6' };
};

const calcularResumenAlumno = (asistencias = []) => {
    const lista = Array.isArray(asistencias) ? asistencias : [];
    const presentes = lista.filter(a => a?.estado === 'Presente').length;
    const faltas = lista.filter(a => a?.estado === 'Falta').length;
    const justificadas = lista.filter(a => a?.estado === 'Justificada').length;
    const total = lista.length;
    const porcentaje = total > 0
        ? Math.round(((presentes + justificadas) / total) * 100)
        : 0;

    return { total, presentes, faltas, justificadas, porcentaje };
};

const RegistrarAsistencia = () => {
    const navigate = useNavigate();
    const [fecha, setFecha] = useState(() => new Date().toISOString().split('T')[0]);
    const [alumnos, setAlumnos] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [borradores, setBorradores] = useState({});
    const [guardadosPorFecha, setGuardadosPorFecha] = useState({});
    const [guardandoId, setGuardandoId] = useState(null);
    const [alumnoHistorial, setAlumnoHistorial] = useState(null);
    const [mensaje, setMensaje] = useState('');

    const cargarAlumnos = useCallback(async () => {
        const token = localStorage.getItem('token');
        const headers = token
            ? { 'x-auth-token': token, Authorization: `Bearer ${token}` }
            : {};

        const rol = obtenerRol();
        const esStaff =
            rol.includes('admin') ||
            rol.includes('secretario') ||
            rol.includes('coordinador');

        const url = esStaff
            ? 'http://localhost:5000/api/catequesis'
            : 'http://localhost:5000/api/catequesis/mis-catequizados';

        const res = await axios.get(url, { headers });
        const lista = Array.isArray(res.data) ? res.data : (res.data.catequizados || []);
        setAlumnos(lista);
    }, []);

    useEffect(() => {
        cargarAlumnos().catch(err => {
            console.error('Error al cargar alumnos para asistencia:', err);
        });
    }, [cargarAlumnos]);

    useEffect(() => {
        const iniciales = {};
        const guardados = {};
        for (const alumno of alumnos) {
            const registro = (alumno.asistencias || []).find(
                a => normalizarFecha(a?.fecha) === fecha
            );
            guardados[alumno._id] = registro ? registro.estado : null;
            iniciales[alumno._id] = {
                estado: registro?.estado || 'Presente'
            };
        }
        setGuardadosPorFecha(guardados);
        setBorradores(iniciales);
    }, [alumnos, fecha]);

    const actualizarEstado = (id, estado) => {
        setBorradores(prev => ({
            ...prev,
            [id]: { estado }
        }));
    };

    const guardarAsistencia = async (id) => {
        const token = localStorage.getItem('token');
        const headers = token
            ? { 'x-auth-token': token, Authorization: `Bearer ${token}` }
            : {};
        const estado = borradores[id]?.estado || 'Presente';

        setGuardandoId(id);
        setMensaje('');
        try {
            const res = await axios.put(
                `http://localhost:5000/api/catequesis/${id}/asistencia`,
                { fecha, estado },
                { headers }
            );
            setAlumnos(prev =>
                prev.map(a => (a._id === id ? { ...a, asistencias: res.data.asistencias } : a))
            );
            setGuardadosPorFecha(prev => ({ ...prev, [id]: estado }));
            setMensaje('Asistencia guardada.');
        } catch (error) {
            alert(error.response?.data?.msg || 'Error al guardar asistencia');
        } finally {
            setGuardandoId(null);
        }
    };

    const filtrados = alumnos.filter(a => {
        const q = busqueda.trim().toLowerCase();
        if (!q) return true;
        const texto = `${a.apellidoEstudiante || ''} ${a.nombreEstudiante || ''} ${a.cedulaEstudiante || ''}`.toLowerCase();
        return texto.includes(q);
    });

    return (
        <div style={{ padding: '30px', maxWidth: '1080px', margin: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ margin: 0, color: '#2c3e50' }}>REGISTRO DE ASISTENCIA</h2>
                <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    style={{ padding: '8px 14px', background: '#6c757d', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
                >
                    Volver al Dashboard
                </button>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
                <label style={{ fontWeight: 'bold' }}>
                    Fecha:{' '}
                    <input
                        type="date"
                        value={fecha}
                        onChange={e => setFecha(e.target.value)}
                        style={{ padding: '8px', borderRadius: '5px', border: '1px solid #ccc' }}
                    />
                </label>
                <input
                    type="text"
                    placeholder="Buscar por nombre, apellido o cédula..."
                    value={busqueda}
                    onChange={e => setBusqueda(e.target.value)}
                    style={{ flex: 1, minWidth: '220px', padding: '8px 12px', borderRadius: '5px', border: '1px solid #ccc' }}
                />
                {mensaje && <span style={{ color: '#27ae60', fontWeight: 'bold' }}>{mensaje}</span>}
            </div>

            <div style={{ background: '#fff', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 0 10px rgba(0,0,0,0.08)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: '#2c3e50', color: '#fff', textAlign: 'left' }}>
                            <th style={{ padding: '12px' }}>Estudiante</th>
                            <th style={{ padding: '12px' }}>Cédula</th>
                            <th style={{ padding: '12px' }}>Nivel / Paralelo</th>
                            <th style={{ padding: '12px' }}>Estado</th>
                            <th style={{ padding: '12px', textAlign: 'center' }}>Guardado</th>
                            <th style={{ padding: '12px', textAlign: 'center' }}>Resumen</th>
                            <th style={{ padding: '12px' }}>Acción</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtrados.length === 0 ? (
                            <tr>
                                <td colSpan="7" style={{ padding: '18px', textAlign: 'center', color: '#666' }}>
                                    No hay catequizados para mostrar.
                                </td>
                            </tr>
                        ) : (
                            filtrados.map(alumno => {
                                const estadoSeleccionado = borradores[alumno._id]?.estado || 'Presente';
                                const estadoGuardado = guardadosPorFecha[alumno._id];
                                const simbolo = obtenerSimbolo(estadoGuardado);
                                const resumen = calcularResumenAlumno(alumno.asistencias);
                                return (
                                    <tr
                                        key={alumno._id}
                                        style={{
                                            borderBottom: '1px solid #eee',
                                            background: estadoGuardado ? '#f9fffb' : '#fff'
                                        }}
                                    >
                                        <td style={{ padding: '10px 12px' }}>
                                            {alumno.apellidoEstudiante} {alumno.nombreEstudiante}
                                        </td>
                                        <td style={{ padding: '10px 12px' }}>{alumno.cedulaEstudiante}</td>
                                        <td style={{ padding: '10px 12px' }}>
                                            {alumno.nivel} - {alumno.paralelo || 'A'}
                                        </td>
                                        <td style={{ padding: '10px 12px' }}>
                                            <select
                                                value={estadoSeleccionado}
                                                onChange={e => actualizarEstado(alumno._id, e.target.value)}
                                                style={{ padding: '6px', borderRadius: '4px', border: '1px solid #ccc' }}
                                            >
                                                <option value="Presente">Presente</option>
                                                <option value="Falta">Falta</option>
                                                <option value="Justificada">Justificada</option>
                                            </select>
                                        </td>
                                        <td
                                            title={simbolo.texto}
                                            style={{
                                                padding: '10px 12px',
                                                textAlign: 'center',
                                                fontSize: '18px',
                                                color: simbolo.color,
                                                fontWeight: 'bold'
                                            }}
                                        >
                                            {simbolo.icono}
                                        </td>
                                        <td style={{ padding: '10px 12px', textAlign: 'center', fontSize: '13px' }}>
                                            <div>
                                                <strong>{resumen.porcentaje}%</strong> ({resumen.presentes}P / {resumen.faltas}F / {resumen.justificadas}J)
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setAlumnoHistorial(alumno)}
                                                style={{
                                                    marginTop: '4px',
                                                    padding: '3px 8px',
                                                    background: '#eef2f7',
                                                    color: '#2c3e50',
                                                    border: '1px solid #cbd5e1',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    fontSize: '12px'
                                                }}
                                            >
                                                Ver historial ({resumen.total})
                                            </button>
                                        </td>
                                        <td style={{ padding: '10px 12px' }}>
                                            <button
                                                type="button"
                                                disabled={guardandoId === alumno._id}
                                                onClick={() => guardarAsistencia(alumno._id)}
                                                style={{
                                                    padding: '6px 12px',
                                                    background: '#27ae60',
                                                    color: '#fff',
                                                    border: 'none',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    fontWeight: 'bold'
                                                }}
                                            >
                                                {guardandoId === alumno._id ? 'Guardando...' : 'Guardar'}
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {alumnoHistorial && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0,0,0,0.45)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 999
                    }}
                >
                    <div
                        style={{
                            background: '#fff',
                            padding: '24px',
                            borderRadius: '8px',
                            width: '92%',
                            maxWidth: '560px',
                            maxHeight: '80vh',
                            overflowY: 'auto'
                        }}
                    >
                        <h3 style={{ marginTop: 0, color: '#2c3e50' }}>
                            Historial: {alumnoHistorial.apellidoEstudiante} {alumnoHistorial.nombreEstudiante}
                        </h3>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
                                    <th style={{ padding: '8px' }}>Fecha</th>
                                    <th style={{ padding: '8px' }}>Estado</th>
                                    <th style={{ padding: '8px' }}>Observación</th>
                                </tr>
                            </thead>
                            <tbody>
                                {[...(alumnoHistorial.asistencias || [])]
                                    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
                                    .map((reg, idx) => {
                                        const sym = obtenerSimbolo(reg.estado);
                                        return (
                                            <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                <td style={{ padding: '8px' }}>{normalizarFecha(reg.fecha)}</td>
                                                <td style={{ padding: '8px' }}>{sym.icono} {reg.estado}</td>
                                                <td style={{ padding: '8px', color: '#475569' }}>{reg.observacion || '—'}</td>
                                            </tr>
                                        );
                                    })}
                            </tbody>
                        </table>
                        <div style={{ marginTop: '16px', textAlign: 'right' }}>
                            <button
                                type="button"
                                onClick={() => setAlumnoHistorial(null)}
                                style={{
                                    padding: '8px 14px',
                                    background: '#2c3e50',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: '5px',
                                    cursor: 'pointer'
                                }}
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RegistrarAsistencia;