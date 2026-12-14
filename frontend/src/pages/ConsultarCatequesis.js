import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { generarCertificadoCatequesis, generarReporteGeneralCatequesis } from '../utils/generarPDF';

const ConsultarCatequesis = () => {
    const [alumnos, setAlumnos] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const navigate = useNavigate();

    const obtenerAlumnos = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/catequesis', {
                headers: { 'x-auth-token': token }
            });
            setAlumnos(res.data);
        } catch (error) {
            console.error("Error al obtener los alumnos de catequesis", error);
        }
    };

    useEffect(() => {
        obtenerAlumnos();
    }, []);

    const eliminarAlumno = async (id) => {
        if (window.confirm("¿Estás seguro de eliminar esta inscripción?")) {
            try {
                const token = localStorage.getItem('token');
                await axios.delete(`http://localhost:5000/api/catequesis/${id}`, {
                    headers: { 'x-auth-token': token }
                });
                obtenerAlumnos();
            } catch (error) {
                console.error("Error al eliminar", error);
            }
        }
    };

    const alumnosFiltrados = alumnos.filter(a => 
        a.nombreEstudiante.toLowerCase().includes(busqueda.toLowerCase()) ||
        a.apellidoEstudiante.toLowerCase().includes(busqueda.toLowerCase()) ||
        a.cedulaEstudiante.includes(busqueda)
    );

    return (
        <div style={{ padding: '30px', maxWidth: '1100px', margin: 'auto' }}>
            <h2 style={{ textAlign: 'center', color: '#2c3e50', marginBottom: '20px' }}>
                CONSULTA Y GESTIÓN DE CATEQUESIS
            </h2>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', gap: '10px' }}>
                <input 
                    type="text" 
                    placeholder="Buscar por nombre, apellido o cédula..." 
                    value={busqueda} 
                    onChange={e => setBusqueda(e.target.value)}
                    style={{ padding: '10px', width: '60%', borderRadius: '5px', border: '1px solid #ccc' }}
                />
                <button 
                    onClick={() => generarReporteGeneralCatequesis(alumnos)}
                    style={{ padding: '10px 15px', backgroundColor: '#8e44ad', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                    Reporte General (PDF)
                </button>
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
                            <th style={{ padding: '10px' }}>Nivel</th>
                            <th style={{ padding: '10px' }}>Requisitos</th>
                            <th style={{ padding: '10px' }}>Pago</th>
                            <th style={{ padding: '10px', textAlign: 'center' }}>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {alumnosFiltrados.length === 0 ? (
                            <tr>
                                <td colSpan="6" style={{ textAlign: 'center', padding: '20px', color: '#7f8c8d' }}>
                                    No se encontraron registros.
                                </td>
                            </tr>
                        ) : (
                            alumnosFiltrados.map(a => (
                                <tr key={a._id} style={{ borderBottom: '1px solid #ddd' }}>
                                    <td style={{ padding: '10px' }}>{a.apellidoEstudiante} {a.nombreEstudiante}</td>
                                    <td style={{ padding: '10px' }}>{a.cedulaEstudiante}</td>
                                    <td style={{ padding: '10px' }}>{a.nivel}</td>
                                    <td style={{ padding: '10px' }}>
                                        <span style={{ color: a.requisitos?.estadoRequisitos === 'Completos' ? 'green' : 'orange', fontWeight: 'bold' }}>
                                            {a.requisitos?.estadoRequisitos || 'Pendientes'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '10px' }}>
                                        <span style={{ color: a.pago?.estadoPago === 'Pagado' ? 'green' : 'red', fontWeight: 'bold' }}>
                                            {a.pago?.estadoPago || 'Pendiente'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '10px', textAlign: 'center', display: 'flex', gap: '5px', justifyContent: 'center' }}>
                                        <button 
                                            onClick={() => navigate(`/inscribir-catequesis/${a._id}`)}
                                            style={{ padding: '6px 10px', backgroundColor: '#3498db', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                        >
                                            Editar
                                        </button>
                                        <button 
                                            onClick={() => generarCertificadoCatequesis(a)}
                                            style={{ padding: '6px 10px', backgroundColor: '#e67e22', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                        >
                                            PDF
                                        </button>
                                        <button 
                                            onClick={() => eliminarAlumno(a._id)}
                                            style={{ padding: '6px 10px', backgroundColor: '#e74c3c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                        >
                                            Eliminar
                                        </button>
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

export default ConsultarCatequesis;