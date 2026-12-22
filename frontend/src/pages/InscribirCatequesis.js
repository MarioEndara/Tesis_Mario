import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

const estadoInicialForm = {
    nombreEstudiante: '',
    apellidoEstudiante: '',
    cedulaEstudiante: '',
    fechaNacimiento: '',
    nivel: '',
    paralelo: 'A',
    catequista: '',
    estadoAcademico: 'Pendientes',
    nombreRepresentante: '',
    telefonoRepresentante: '',
    direccion: '',
    requisitos: {
        feBautismo: false,
        archivoBautismo: '',
        copiaCedulaEstudiante: false,
        archivoCedulaEstudiante: '',
        copiaCedulaRepresentante: false,
        archivoCedulaRepresentante: '',
        fichaInscripcion: false,
        archivoFicha: '',
        estadoRequisitos: 'Pendientes'
    },
    pago: {
        estadoPago: 'Pendiente',
        monto: 0,
        comprobante: '',
        observacion: ''
    }
};

const obtenerRolDesdeStorage = () => {
    const directo = localStorage.getItem('rol');
    if (directo) return directo.toLowerCase();

    for (const clave of ['usuario', 'user', 'operador']) {
        const raw = localStorage.getItem(clave);
        if (!raw) continue;
        try {
            const parsed = JSON.parse(raw);
            const rol = parsed?.rol || parsed?.usuario?.rol;
            if (rol) return String(rol).toLowerCase();
        } catch (_) {
            // Ignorar si no es JSON válido
        }
    }
    return '';
};

const InscribirCatequesis = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [catequistas, setCatequistas] = useState([]);
    const [formData, setFormData] = useState(estadoInicialForm);

    const rolUsuario = obtenerRolDesdeStorage();
    const puedeAsignarCatequista =
        rolUsuario.includes('administrador') ||
        rolUsuario.includes('admin') ||
        rolUsuario.includes('secretario');

    const {
        nombreEstudiante, apellidoEstudiante, cedulaEstudiante,
        fechaNacimiento, nivel, paralelo, catequista, estadoAcademico,
        nombreRepresentante, telefonoRepresentante, direccion,
        requisitos, pago
    } = formData;

    useEffect(() => {
        const cargarCatequistas = async () => {
            const token = localStorage.getItem('token');
            const headers = token
                ? { 'x-auth-token': token, Authorization: `Bearer ${token}` }
                : {};

            const rutas = [
                'http://localhost:5000/api/auth/catequistas',
                'http://localhost:5000/api/usuarios',
                'http://localhost:5000/api/operadores'
            ];

            for (const ruta of rutas) {
                try {
                    const res = await axios.get(ruta, { headers });
                    const lista = Array.isArray(res.data)
                        ? res.data
                        : (res.data.catequistas || res.data.usuarios || res.data.operadores || []);

                    const soloCatequistas = lista.filter(u => {
                        if (!u.rol) return ruta.endsWith('/catequistas');
                        return String(u.rol).toLowerCase().includes('catequista');
                    });

                    if (soloCatequistas.length > 0 || ruta === rutas[rutas.length - 1]) {
                        setCatequistas(soloCatequistas);
                        return;
                    }
                } catch (error) {
                    if (ruta === rutas[rutas.length - 1]) {
                        console.error('No se pudo cargar la lista de catequistas', error);
                    }
                }
            }
        };

        const obtenerAlumno = async () => {
            if (!id) return;
            try {
                const token = localStorage.getItem('token');
                const headers = token
                    ? { 'x-auth-token': token, Authorization: `Bearer ${token}` }
                    : {};

                const res = await axios.get(`http://localhost:5000/api/catequesis/${id}`, { headers });
                const d = res.data;
                const catequistaId = typeof d.catequista === 'object'
                    ? (d.catequista?._id || '')
                    : (d.catequista || '');

                setFormData({
                    ...estadoInicialForm,
                    ...d,
                    paralelo: d.paralelo || 'A',
                    catequista: catequistaId,
                    estadoAcademico: d.estadoAcademico || 'Pendientes',
                    fechaNacimiento: d.fechaNacimiento ? d.fechaNacimiento.substring(0, 10) : '',
                    requisitos: {
                        ...estadoInicialForm.requisitos,
                        ...(d.requisitos || {}),
                        feBautismo: d.requisitos?.feBautismo || false,
                        archivoBautismo: d.requisitos?.archivoBautismo || '',
                        copiaCedulaEstudiante: d.requisitos?.copiaCedulaEstudiante || false,
                        archivoCedulaEstudiante: d.requisitos?.archivoCedulaEstudiante || '',
                        copiaCedulaRepresentante: d.requisitos?.copiaCedulaRepresentante || false,
                        archivoCedulaRepresentante: d.requisitos?.archivoCedulaRepresentante || '',
                        fichaInscripcion: d.requisitos?.fichaInscripcion || false,
                        archivoFicha: d.requisitos?.archivoFicha || '',
                        estadoRequisitos: d.requisitos?.estadoRequisitos || 'Pendientes'
                    },
                    pago: {
                        ...estadoInicialForm.pago,
                        ...(d.pago || {})
                    }
                });
            } catch (error) {
                console.error('Error al cargar datos', error);
            }
        };

        cargarCatequistas();
        obtenerAlumno();
    }, [id]);

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onCheckboxChange = e => {
        setFormData({
            ...formData,
            requisitos: {
                ...requisitos,
                [e.target.name]: e.target.checked
            }
        });
    };

    const onPagoChange = e => {
        setFormData({
            ...formData,
            pago: {
                ...pago,
                [e.target.name]: e.target.value
            }
        });
    };

    const handleFileChange = (e, campoArchivo) => {
        const archivo = e.target.files[0];
        if (archivo) {
            setFormData({
                ...formData,
                requisitos: {
                    ...requisitos,
                    [campoArchivo]: archivo.name
                }
            });
        }
    };

    const eliminarArchivo = (campoArchivo) => {
        setFormData({
            ...formData,
            requisitos: {
                ...requisitos,
                [campoArchivo]: ''
            }
        });
    };

    const onSubmit = async e => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const headers = token
                ? { 'x-auth-token': token, Authorization: `Bearer ${token}` }
                : {};

            if (id) {
                await axios.put(
                    `http://localhost:5000/api/catequesis/${id}/requisitos-pago`,
                    { requisitos, pago },
                    { headers }
                );
                await axios.put(
                    `http://localhost:5000/api/catequesis/${id}`,
                    {
                        nombreEstudiante,
                        apellidoEstudiante,
                        cedulaEstudiante,
                        fechaNacimiento,
                        nivel,
                        paralelo,
                        catequista: catequista || null,
                        estadoAcademico,
                        nombreRepresentante,
                        telefonoRepresentante,
                        direccion
                    },
                    { headers }
                );
                alert('¡Inscripción, requisitos y pagos actualizados correctamente!');
                navigate('/consultar-catequesis');
            } else {
                const payload = {
                    ...formData,
                    catequista: catequista || null
                };
                const res = await axios.post('http://localhost:5000/api/catequesis', payload, { headers });
                alert(res.data.msg);
                setFormData(estadoInicialForm);
            }
        } catch (error) {
            alert(error.response?.data?.msg || 'Error al procesar');
        }
    };

    return (
        <div style={{ padding: '30px', maxWidth: '800px', margin: 'auto' }}>
            <h2 style={{ textAlign: 'center', color: '#2c3e50' }}>
                {id ? 'EDITAR INSCRIPCIÓN Y SECRETARÍA' : 'INSCRIPCIÓN A CATEQUESIS'}
            </h2>
            <form onSubmit={onSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', backgroundColor: '#fff', padding: '20px', borderRadius: '10px', boxShadow: '0 0 10px rgba(0,0,0,0.1)' }}>

                <input type="text" name="nombreEstudiante" placeholder="Nombres del Estudiante" value={nombreEstudiante} onChange={onChange} required style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }} />
                <input type="text" name="apellidoEstudiante" placeholder="Apellidos del Estudiante" value={apellidoEstudiante} onChange={onChange} required style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }} />
                <input type="text" name="cedulaEstudiante" placeholder="Cédula" value={cedulaEstudiante} onChange={onChange} required style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }} />
                <input type="date" name="fechaNacimiento" value={fechaNacimiento} onChange={onChange} required style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }} />

                <select name="nivel" value={nivel} onChange={onChange} required style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}>
                    <option value="">-- Seleccionar Nivel --</option>
                    <option value="Nivel 1">Nivel 1 (Iniciación)</option>
                    <option value="Nivel 2">Nivel 2 (Primera Comunión)</option>
                    <option value="Nivel 3">Nivel 3 (Post-Comunión)</option>
                    <option value="Confirmación 1">Confirmación 1</option>
                    <option value="Confirmación 2">Confirmación 2</option>
                </select>

                <select name="paralelo" value={paralelo} onChange={onChange} style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}>
                    <option value="A">Paralelo A</option>
                    <option value="B">Paralelo B</option>
                    <option value="C">Paralelo C</option>
                </select>

                {puedeAsignarCatequista && (
                    <select name="catequista" value={catequista} onChange={onChange} style={{ gridColumn: '1 / span 2', padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}>
                        <option value="">-- Asignar Catequista (opcional) --</option>
                        {catequistas.map(cat => (
                            <option key={cat._id} value={cat._id}>
                                {cat.nombres || cat.nombre || ''} {cat.apellidos || ''} {cat.email ? `(${cat.email})` : ''}
                            </option>
                        ))}
                    </select>
                )}

                <input type="text" name="nombreRepresentante" placeholder="Nombre del Representante" value={nombreRepresentante} onChange={onChange} required style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }} />
                <input type="text" name="telefonoRepresentante" placeholder="Teléfono de Contacto" value={telefonoRepresentante} onChange={onChange} required style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }} />

                <input type="text" name="direccion" placeholder="Dirección" value={direccion} onChange={onChange} required style={{ gridColumn: '1 / span 2', padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }} />

                {id && (
                    <div style={{ gridColumn: '1 / span 2', backgroundColor: '#f9f9f9', padding: '15px', borderRadius: '8px', border: '1px solid #ddd' }}>
                        <h4 style={{ margin: '0 0 10px 0', color: '#2c3e50' }}>Verificación de Requisitos Parroquiales y Carga de PDF</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', background: '#fff', padding: '10px', borderRadius: '5px', border: '1px solid #eee' }}>
                                <label><input type="checkbox" name="feBautismo" checked={requisitos.feBautismo} onChange={onCheckboxChange} /> <strong>Fe de Bautismo</strong></label>
                                {requisitos.archivoBautismo ? (
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '5px' }}>
                                        <span style={{ fontSize: '11px', color: 'green', fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '50%' }}>✓ {requisitos.archivoBautismo}</span>
                                        <div style={{ display: 'flex', gap: '4px' }}>
                                            <a href={`http://localhost:5000/uploads/${requisitos.archivoBautismo}`} target="_blank" rel="noopener noreferrer" style={{ background: '#3498db', color: '#fff', textDecoration: 'none', padding: '4px 6px', borderRadius: '3px', fontSize: '10px', fontWeight: 'bold' }}>Abrir</a>
                                            <button type="button" onClick={() => eliminarArchivo('archivoBautismo')} style={{ background: '#e74c3c', color: '#fff', border: 'none', padding: '4px 6px', borderRadius: '3px', cursor: 'pointer', fontSize: '10px', fontWeight: 'bold' }}>Eliminar</button>
                                        </div>
                                    </div>
                                ) : (
                                    <input type="file" accept=".pdf" onChange={(e) => handleFileChange(e, 'archivoBautismo')} style={{ fontSize: '11px', marginTop: '5px' }} />
                                )}
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', background: '#fff', padding: '10px', borderRadius: '5px', border: '1px solid #eee' }}>
                                <label><input type="checkbox" name="copiaCedulaEstudiante" checked={requisitos.copiaCedulaEstudiante} onChange={onCheckboxChange} /> <strong>Cédula Estudiante</strong></label>
                                {requisitos.archivoCedulaEstudiante ? (
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '5px' }}>
                                        <span style={{ fontSize: '11px', color: 'green', fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '50%' }}>✓ {requisitos.archivoCedulaEstudiante}</span>
                                        <div style={{ display: 'flex', gap: '4px' }}>
                                            <a href={`http://localhost:5000/uploads/${requisitos.archivoCedulaEstudiante}`} target="_blank" rel="noopener noreferrer" style={{ background: '#3498db', color: '#fff', textDecoration: 'none', padding: '4px 6px', borderRadius: '3px', fontSize: '10px', fontWeight: 'bold' }}>Abrir</a>
                                            <button type="button" onClick={() => eliminarArchivo('archivoCedulaEstudiante')} style={{ background: '#e74c3c', color: '#fff', border: 'none', padding: '4px 6px', borderRadius: '3px', cursor: 'pointer', fontSize: '10px', fontWeight: 'bold' }}>Eliminar</button>
                                        </div>
                                    </div>
                                ) : (
                                    <input type="file" accept=".pdf" onChange={(e) => handleFileChange(e, 'archivoCedulaEstudiante')} style={{ fontSize: '11px', marginTop: '5px' }} />
                                )}
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', background: '#fff', padding: '10px', borderRadius: '5px', border: '1px solid #eee' }}>
                                <label><input type="checkbox" name="copiaCedulaRepresentante" checked={requisitos.copiaCedulaRepresentante} onChange={onCheckboxChange} /> <strong>Cédula Representante</strong></label>
                                {requisitos.archivoCedulaRepresentante ? (
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '5px' }}>
                                        <span style={{ fontSize: '11px', color: 'green', fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '50%' }}>✓ {requisitos.archivoCedulaRepresentante}</span>
                                        <div style={{ display: 'flex', gap: '4px' }}>
                                            <a href={`http://localhost:5000/uploads/${requisitos.archivoCedulaRepresentante}`} target="_blank" rel="noopener noreferrer" style={{ background: '#3498db', color: '#fff', textDecoration: 'none', padding: '4px 6px', borderRadius: '3px', fontSize: '10px', fontWeight: 'bold' }}>Abrir</a>
                                            <button type="button" onClick={() => eliminarArchivo('archivoCedulaRepresentante')} style={{ background: '#e74c3c', color: '#fff', border: 'none', padding: '4px 6px', borderRadius: '3px', cursor: 'pointer', fontSize: '10px', fontWeight: 'bold' }}>Eliminar</button>
                                        </div>
                                    </div>
                                ) : (
                                    <input type="file" accept=".pdf" onChange={(e) => handleFileChange(e, 'archivoCedulaRepresentante')} style={{ fontSize: '11px', marginTop: '5px' }} />
                                )}
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', background: '#fff', padding: '10px', borderRadius: '5px', border: '1px solid #eee' }}>
                                <label><input type="checkbox" name="fichaInscripcion" checked={requisitos.fichaInscripcion} onChange={onCheckboxChange} /> <strong>Ficha Firmada</strong></label>
                                {requisitos.archivoFicha ? (
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '5px' }}>
                                        <span style={{ fontSize: '11px', color: 'green', fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '50%' }}>✓ {requisitos.archivoFicha}</span>
                                        <div style={{ display: 'flex', gap: '4px' }}>
                                            <a href={`http://localhost:5000/uploads/${requisitos.archivoFicha}`} target="_blank" rel="noopener noreferrer" style={{ background: '#3498db', color: '#fff', textDecoration: 'none', padding: '4px 6px', borderRadius: '3px', fontSize: '10px', fontWeight: 'bold' }}>Abrir</a>
                                            <button type="button" onClick={() => eliminarArchivo('archivoFicha')} style={{ background: '#e74c3c', color: '#fff', border: 'none', padding: '4px 6px', borderRadius: '3px', cursor: 'pointer', fontSize: '10px', fontWeight: 'bold' }}>Eliminar</button>
                                        </div>
                                    </div>
                                ) : (
                                    <input type="file" accept=".pdf" onChange={(e) => handleFileChange(e, 'archivoFicha')} style={{ fontSize: '11px', marginTop: '5px' }} />
                                )}
                            </div>

                        </div>

                        <h4 style={{ margin: '20px 0 10px 0', color: '#2c3e50' }}>Control Financiero / Pagos</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                            <select name="estadoPago" value={pago.estadoPago} onChange={onPagoChange} style={{ padding: '8px', borderRadius: '5px' }}>
                                <option value="Pendiente">Pendiente</option>
                                <option value="Abonado">Abonado</option>
                                <option value="Pagado">Pagado</option>
                            </select>
                            <input type="number" name="monto" placeholder="Monto ($)" value={pago.monto} onChange={onPagoChange} style={{ padding: '8px', borderRadius: '5px', border: '1px solid #ccc' }} />
                            <input type="text" name="comprobante" placeholder="Nro Comprobante" value={pago.comprobante} onChange={onPagoChange} style={{ padding: '8px', borderRadius: '5px', border: '1px solid #ccc' }} />
                            <input type="text" name="observacion" placeholder="Observación" value={pago.observacion} onChange={onPagoChange} style={{ padding: '8px', borderRadius: '5px', border: '1px solid #ccc' }} />
                        </div>

                        <h4 style={{ margin: '20px 0 10px 0', color: '#2c3e50' }}>Estado Académico del Curso</h4>
                        <select
                            name="estadoAcademico"
                            value={estadoAcademico}
                            onChange={onChange}
                            style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid #ccc' }}
                        >
                            <option value="Pendientes">Pendientes</option>
                            <option value="Aprobados">Aprobados</option>
                            <option value="Reprobados">Reprobados</option>
                        </select>
                    </div>
                )}

                <button type="submit" style={{ gridColumn: '1 / span 2', padding: '12px', backgroundColor: id ? '#27ae60' : '#2c3e50', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                    {id ? 'GUARDAR CAMBIOS' : 'REGISTRAR INSCRIPCIÓN'}
                </button>

                {id && (
                    <button type="button" onClick={() => navigate('/consultar-catequesis')} style={{ gridColumn: '1 / span 2', padding: '10px', backgroundColor: '#ccc', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                        CANCELAR EDICIÓN
                    </button>
                )}
            </form>
        </div>
    );
};

export default InscribirCatequesis;