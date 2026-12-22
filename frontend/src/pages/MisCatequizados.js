import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const MisCatequizados = () => {
    const [alumnos, setAlumnos] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);
    const navigate = useNavigate();

    const obtenerMisAlumnos = useCallback(async () => {
        try {
            setCargando(true);
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/catequesis/mis-catequizados', {
                headers: { 'x-auth-token': token }
            });
            setAlumnos(Array.isArray(res.data) ? res.data : []);
        } catch (error) {
            console.error('Error al cargar mis catequizados:', error);
            setAlumnos([]);
        } finally {
            setCargando(false);
        }
    }, []);

    useEffect(() => {
        obtenerMisAlumnos();
    }, [obtenerMisAlumnos]);

    const actualizarEstadoAcademico = async (alumnoId, estadoAcademico) => {
        try {
            const token = localStorage.getItem('token');
            await axios.patch(
                `http://localhost:5000/api/catequesis/${alumnoId}/estado`,
                { estadoAcademico },
                { headers: { 'x-auth-token': token } }
            );
            await obtenerMisAlumnos();
        } catch (error) {
            alert(error.response?.data?.msg || error.response?.data?.message || 'No se pudo actualizar el estado académico.');
        }
    };

    const filtrados = alumnos.filter(a =>
        `${a.nombreEstudiante} ${a.apellidoEstudiante} ${a.cedulaEstudiante}`
            .toLowerCase()
            .includes(busqueda.toLowerCase())
    );

    return (
        <div style={{ padding: '30px', maxWidth: '1100px', margin: 'auto' }}>
            <h2 style={{ textAlign: 'center', color: '#2c3e50', marginBottom: '20px' }}>
                MIS CATEQUIZADOS
            </h2>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', gap: '10px' }}>
                <input
                    type="text"
                    placeholder="Buscar por nombre, apellido o cédula..."
                    value={busqueda}
                    onChange={e => setBusqueda(e.target.value)}
                    style={{ padding: '10px', width: '70%', borderRadius: '5px', border: '1px solid #ccc' }}
                />
                <button
                    onClick={() => navigate('/dashboard')}
                    style={{ padding: '10px 15px', backgroundColor: '#7f8c8d', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
                >
                    Volver al Dashboard
                </button>
            </div>

            <div style={{ overflowX: 'auto', backgroundColor: '#fff', padding: '15px', borderRadius: '10px', boxShadow: '0 0 10px rgba(0,0,0,0.1)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ backgroundColor: '#2c3e50', color: 'white' }}>
                            <th style={{ padding: '10px' }}>Estudiante</th>
                            <th style={{ padding: '10px' }}>Cédula</th>
                            <th style={{ padding: '10px' }}>Nivel / Paralelo</th>
                            <th style={{ padding: '10px' }}>Estado Académico</th>
                            <th style={{ padding: '10px', textAlign: 'center' }}>Actualizar Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        {cargando ? (
                            <tr>
                                <td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>Cargando...</td>
                            </tr>
                        ) : filtrados.length === 0 ? (
                            <tr>
                                <td colSpan="5" style={{ textAlign: 'center', padding: '20px', color: '#7f8c8d' }}>
                                    No tienes catequizados asignados todavía.
                                </td>
                            </tr>
                        ) : (
                            filtrados.map(a => (
                                <tr key={a._id} style={{ borderBottom: '1px solid #ddd' }}>
                                    <td style={{ padding: '10px' }}>{a.apellidoEstudiante} {a.nombreEstudiante}</td>
                                    <td style={{ padding: '10px' }}>{a.cedulaEstudiante}</td>
                                    <td style={{ padding: '10px' }}>{a.nivel} - {a.paralelo || 'A'}</td>
                                    <td style={{ padding: '10px', fontWeight: 'bold' }}>{a.estadoAcademico || 'Pendientes'}</td>
                                    <td style={{ padding: '10px', textAlign: 'center' }}>
                                        <select
                                            value={a.estadoAcademico || 'Pendientes'}
                                            onChange={(e) => actualizarEstadoAcademico(a._id, e.target.value)}
                                            style={{ padding: '6px', borderRadius: '4px', border: '1px solid #ccc' }}
                                        >
                                            <option value="Pendientes">Pendientes</option>
                                            <option value="Aprobados">Aprobados</option>
                                            <option value="Reprobados">Reprobados</option>
                                        </select>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default MisCatequizados;