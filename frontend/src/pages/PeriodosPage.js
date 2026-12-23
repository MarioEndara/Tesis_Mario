// Vista de gestión de períodos catequéticos para Administrador, Secretario/a y Coordinador.
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/periodos';

const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { 'x-auth-token': token, Authorization: `Bearer ${token}` } : {};
};

const PeriodosPage = () => {
    const navigate = useNavigate();
    const [periodos, setPeriodos] = useState([]);
    const [filtroEstado, setFiltroEstado] = useState('');
    const [cargando, setCargando] = useState(false);
    const [enviando, setEnviando] = useState(false);
    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');
    const [periodoEditandoId, setPeriodoEditandoId] = useState(null);

    const [form, setForm] = useState({
        nombre: '',
        anio: new Date().getFullYear(),
        estado: 'Abierto',
        fechaInicio: '',
        fechaFin: '',
        nivel: 'Primera Comunión',
        paralelo: 'A',
        cupoMaximo: 30,
        observaciones: ''
    });

    const cargarPeriodos = async (estadoFiltro = filtroEstado) => {
        setCargando(true);
        setError('');
        try {
            const url = estadoFiltro ? `${API_URL}?estado=${encodeURIComponent(estadoFiltro)}` : API_URL;
            const res = await axios.get(url, { headers: getAuthHeaders() });
            setPeriodos(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            setError(err.response?.data?.msg || 'No se pudieron cargar los períodos catequéticos.');
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarPeriodos();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const formatearParaInputDate = (valor) => {
        if (!valor) return '';
        const d = new Date(valor);
        return Number.isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0];
    };

    const cancelarEdicion = () => {
        setPeriodoEditandoId(null);
        setForm({
            nombre: '',
            anio: new Date().getFullYear(),
            estado: 'Abierto',
            fechaInicio: '',
            fechaFin: '',
            nivel: 'Primera Comunión',
            paralelo: 'A',
            cupoMaximo: 30,
            observaciones: ''
        });
    };

    const iniciarEdicion = (periodo) => {
        const aulaInicial = (periodo.aulas || [])[0] || {};
        setMensaje('');
        setError('');
        setPeriodoEditandoId(periodo._id);
        setForm({
            nombre: periodo.nombre || '',
            anio: periodo.anio || new Date().getFullYear(),
            estado: periodo.estado || 'Abierto',
            fechaInicio: formatearParaInputDate(periodo.fechaInicio),
            fechaFin: formatearParaInputDate(periodo.fechaFin),
            nivel: aulaInicial.nivel || '',
            paralelo: aulaInicial.paralelo || 'A',
            cupoMaximo: aulaInicial.cupoMaximo || 30,
            observaciones: periodo.observaciones || ''
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCrear = async (e) => {
        e.preventDefault();
        setMensaje('');
        setError('');
        setEnviando(true);
        try {
            const payload = {
                nombre: form.nombre.trim(),
                anio: Number(form.anio),
                estado: form.estado,
                fechaInicio: form.fechaInicio || undefined,
                fechaFin: form.fechaFin || undefined,
                aulas: form.nivel.trim()
                    ? [{
                        nivel: form.nivel.trim(),
                        paralelo: form.paralelo.trim() || 'A',
                        cupoMaximo: Number(form.cupoMaximo) || 30
                    }]
                    : [],
                observaciones: form.observaciones.trim()
            };

            if (periodoEditandoId) {
                await axios.put(`${API_URL}/${periodoEditandoId}`, payload, { headers: getAuthHeaders() });
                setMensaje('Período catequético actualizado correctamente.');
                cancelarEdicion();
            } else {
                await axios.post(API_URL, payload, { headers: getAuthHeaders() });
                setMensaje('Período catequético creado correctamente.');
                setForm((prev) => ({ ...prev, nombre: '', observaciones: '' }));
            }

            await cargarPeriodos();
        } catch (err) {
            setError(err.response?.data?.msg || 'Error al guardar el período.');
        } finally {
            setEnviando(false);
        }
    };

    const handleCambiarEstado = async (periodo) => {
        setMensaje('');
        setError('');
        const nuevoEstado = periodo.estado === 'Abierto' ? 'Cerrado' : 'Abierto';
        try {
            await axios.patch(
                `${API_URL}/${periodo._id}/estado`,
                { estado: nuevoEstado },
                { headers: getAuthHeaders() }
            );
            setMensaje(`Período "${periodo.nombre}" cambiado a ${nuevoEstado}.`);
            if (periodoEditandoId === periodo._id) {
                setForm((prev) => ({ ...prev, estado: nuevoEstado }));
            }
            await cargarPeriodos();
        } catch (err) {
            setError(err.response?.data?.msg || 'No se pudo cambiar el estado del período.');
        }
    };

    const styles = {
        page: {
            minHeight: '100vh',
            backgroundColor: '#f4f5f7',
            padding: '32px 20px 56px',
            fontFamily: 'Arial, sans-serif',
            color: '#1f2937',
            boxSizing: 'border-box'
        },
        container: {
            maxWidth: '1060px',
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px'
        },
        headerRow: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px'
        },
        title: {
            margin: 0,
            fontSize: '2rem',
            fontWeight: 800,
            letterSpacing: '0.02em',
            color: '#1e293b',
            textTransform: 'uppercase'
        },
        subtitle: {
            margin: '4px 0 0',
            fontSize: '0.95rem',
            color: '#64748b'
        },
        backBtn: {
            padding: '10px 18px',
            borderRadius: '10px',
            border: '1px solid #cbd5e1',
            backgroundColor: '#ffffff',
            color: '#334155',
            fontWeight: 700,
            cursor: 'pointer'
        },
        card: {
            backgroundColor: '#ffffff',
            borderRadius: '18px',
            padding: '28px',
            boxShadow: '0 10px 28px rgba(15, 23, 42, 0.08)',
            border: '1px solid #e2e8f0',
            boxSizing: 'border-box'
        },
        sectionTitle: {
            margin: '0 0 18px',
            fontSize: '1.1rem',
            fontWeight: 700,
            color: '#641212',
            borderBottom: '2px solid #f1f5f9',
            paddingBottom: '10px'
        },
        grid2: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '14px',
            marginBottom: '14px'
        },
        grid3: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: '14px',
            marginBottom: '18px'
        },
        field: {
            display: 'flex',
            flexDirection: 'column',
            gap: '6px'
        },
        label: {
            fontSize: '0.82rem',
            fontWeight: 700,
            color: '#475569'
        },
        input: {
            width: '100%',
            padding: '12px 14px',
            borderRadius: '10px',
            border: '1px solid #cbd5e1',
            fontSize: '0.95rem',
            color: '#0f172a',
            backgroundColor: '#ffffff',
            boxSizing: 'border-box',
            outline: 'none'
        },
        primaryBtn: {
            width: '100%',
            padding: '14px 20px',
            borderRadius: '10px',
            border: 'none',
            backgroundColor: '#273644',
            color: '#ffffff',
            fontWeight: 700,
            fontSize: '0.95rem',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            cursor: 'pointer'
        },
        editBtn: {
            padding: '8px 14px',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            backgroundColor: '#ffffff',
            color: '#1e293b',
            fontWeight: 700,
            fontSize: '0.85rem',
            cursor: 'pointer'
        },
        alertOk: {
            padding: '12px 16px',
            borderRadius: '10px',
            backgroundColor: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            fontWeight: 600
        },
        alertErr: {
            padding: '12px 16px',
            borderRadius: '10px',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#991b1b',
            fontWeight: 600
        },
        toolbar: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '16px'
        },
        tableWrap: {
            width: '100%',
            overflowX: 'auto',
            borderRadius: '12px',
            border: '1px solid #e2e8f0'
        },
        table: {
            width: '100%',
            borderCollapse: 'collapse',
            minWidth: '720px',
            backgroundColor: '#ffffff'
        },
        th: {
            textAlign: 'left',
            padding: '13px 16px',
            backgroundColor: '#f8fafc',
            color: '#334155',
            fontSize: '0.82rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            borderBottom: '1px solid #e2e8f0'
        },
        td: {
            padding: '14px 16px',
            borderBottom: '1px solid #f1f5f9',
            fontSize: '0.93rem',
            verticalAlign: 'middle'
        },
        badgeAbierto: {
            display: 'inline-block',
            padding: '4px 10px',
            borderRadius: '999px',
            fontSize: '0.8rem',
            fontWeight: 700,
            backgroundColor: '#dcfce7',
            color: '#166534'
        },
        badgeCerrado: {
            display: 'inline-block',
            padding: '4px 10px',
            borderRadius: '999px',
            fontSize: '0.8rem',
            fontWeight: 700,
            backgroundColor: '#fee2e2',
            color: '#991b1b'
        },
        actionBtn: (esAbierto) => ({
            padding: '8px 14px',
            borderRadius: '8px',
            border: 'none',
            fontWeight: 700,
            fontSize: '0.85rem',
            cursor: 'pointer',
            backgroundColor: esAbierto ? '#641212' : '#1e293b',
            color: '#ffffff'
        })
    };

    const formatFecha = (valor) => {
        if (!valor) return null;
        const fecha = new Date(valor);
        return Number.isNaN(fecha.getTime()) ? null : fecha.toLocaleDateString('es-EC');
    };

    return (
        <div style={styles.page}>
            <div style={styles.container}>
                <div style={styles.headerRow}>
                    <div>
                        <h1 style={styles.title}>Períodos Catequéticos</h1>
                        <p style={styles.subtitle}>Gestión de ciclos lectivos, aulas, cupos y estado de matrícula</p>
                    </div>
                    <button type="button" style={styles.backBtn} onClick={() => navigate('/dashboard')}>
                        ← Volver al Dashboard
                    </button>
                </div>

                {mensaje && <div style={styles.alertOk}>{mensaje}</div>}
                {error && <div style={styles.alertErr}>{error}</div>}

                <section style={styles.card}>
                    <h2 style={styles.sectionTitle}>
                        {periodoEditandoId ? 'Editar Período Catequético' : 'Registrar Nuevo Período'}
                    </h2>
                    <form onSubmit={handleCrear}>
                        <div style={styles.grid2}>
                            <div style={styles.field}>
                                <label style={styles.label} htmlFor="nombre">Nombre del Período</label>
                                <input
                                    id="nombre"
                                    name="nombre"
                                    style={styles.input}
                                    placeholder="Ej. 2026-2027"
                                    value={form.nombre}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label} htmlFor="anio">Año Lectivo</label>
                                <input
                                    id="anio"
                                    type="number"
                                    name="anio"
                                    style={styles.input}
                                    value={form.anio}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div style={styles.grid3}>
                            <div style={styles.field}>
                                <label style={styles.label} htmlFor="estado">Estado Inicial</label>
                                <select id="estado" name="estado" style={styles.input} value={form.estado} onChange={handleChange}>
                                    <option value="Abierto">Abierto</option>
                                    <option value="Cerrado">Cerrado</option>
                                </select>
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label} htmlFor="fechaInicio">Fecha de Inicio</label>
                                <input
                                    id="fechaInicio"
                                    type="date"
                                    name="fechaInicio"
                                    style={styles.input}
                                    value={form.fechaInicio}
                                    onChange={handleChange}
                                />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label} htmlFor="fechaFin">Fecha de Cierre</label>
                                <input
                                    id="fechaFin"
                                    type="date"
                                    name="fechaFin"
                                    style={styles.input}
                                    value={form.fechaFin}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div style={styles.grid3}>
                            <div style={styles.field}>
                                <label style={styles.label} htmlFor="nivel">Nivel Inicial</label>
                                <input
                                    id="nivel"
                                    name="nivel"
                                    style={styles.input}
                                    placeholder="Primera Comunión"
                                    value={form.nivel}
                                    onChange={handleChange}
                                />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label} htmlFor="paralelo">Paralelo</label>
                                <input
                                    id="paralelo"
                                    name="paralelo"
                                    style={styles.input}
                                    placeholder="A"
                                    value={form.paralelo}
                                    onChange={handleChange}
                                />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label} htmlFor="cupoMaximo">Cupo Máximo</label>
                                <input
                                    id="cupoMaximo"
                                    type="number"
                                    name="cupoMaximo"
                                    min="1"
                                    style={styles.input}
                                    value={form.cupoMaximo}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div style={{ ...styles.field, marginBottom: '20px' }}>
                            <label style={styles.label} htmlFor="observaciones">Observaciones</label>
                            <input
                                id="observaciones"
                                name="observaciones"
                                style={styles.input}
                                placeholder="Notas internas del ciclo o coordinación"
                                value={form.observaciones}
                                onChange={handleChange}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                            <button type="submit" style={{ ...styles.primaryBtn, flex: 1 }} disabled={enviando}>
                                {enviando
                                    ? 'Guardando...'
                                    : periodoEditandoId
                                        ? 'Guardar Cambios'
                                        : 'Crear Período'}
                            </button>
                            {periodoEditandoId && (
                                <button
                                    type="button"
                                    style={{ ...styles.backBtn, padding: '14px 20px' }}
                                    onClick={cancelarEdicion}
                                >
                                    Cancelar
                                </button>
                            )}
                        </div>
                    </form>
                </section>

                <section style={styles.card}>
                    <div style={styles.toolbar}>
                        <h2 style={{ ...styles.sectionTitle, margin: 0, borderBottom: 'none', paddingBottom: 0 }}>
                            Períodos Registrados ({periodos.length})
                        </h2>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <label htmlFor="filtroEstado" style={styles.label}>Filtrar:</label>
                            <select
                                id="filtroEstado"
                                style={{ ...styles.input, width: 'auto', padding: '8px 12px' }}
                                value={filtroEstado}
                                onChange={(e) => {
                                    const valor = e.target.value;
                                    setFiltroEstado(valor);
                                    cargarPeriodos(valor);
                                }}
                            >
                                <option value="">Todos</option>
                                <option value="Abierto">Abierto</option>
                                <option value="Cerrado">Cerrado</option>
                            </select>
                        </div>
                    </div>

                    {cargando ? (
                        <p style={{ color: '#64748b', margin: 0 }}>Cargando períodos...</p>
                    ) : (
                        <div style={styles.tableWrap}>
                            <table style={styles.table}>
                                <thead>
                                    <tr>
                                        <th style={styles.th}>Nombre</th>
                                        <th style={styles.th}>Año</th>
                                        <th style={styles.th}>Vigencia</th>
                                        <th style={styles.th}>Estado</th>
                                        <th style={styles.th}>Aulas</th>
                                        <th style={styles.th}>Acción</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {periodos.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" style={{ ...styles.td, textAlign: 'center', color: '#64748b' }}>
                                                No hay períodos registrados.
                                            </td>
                                        </tr>
                                    ) : (
                                        periodos.map((p) => {
                                            const inicio = formatFecha(p.fechaInicio);
                                            const fin = formatFecha(p.fechaFin);
                                            const esAbierto = p.estado === 'Abierto';
                                            return (
                                                <tr key={p._id}>
                                                    <td style={{ ...styles.td, fontWeight: 700 }}>{p.nombre}</td>
                                                    <td style={styles.td}>{p.anio}</td>
                                                    <td style={styles.td}>
                                                        {inicio || fin ? `${inicio || '—'} a ${fin || '—'}` : 'Sin fechas'}
                                                    </td>
                                                    <td style={styles.td}>
                                                        <span style={esAbierto ? styles.badgeAbierto : styles.badgeCerrado}>
                                                            {p.estado}
                                                        </span>
                                                    </td>
                                                    <td style={styles.td}>
                                                        {(p.aulas || []).length === 0 ? (
                                                            <span style={{ color: '#94a3b8' }}>Sin aulas</span>
                                                        ) : (
                                                            (p.aulas || []).map((a, idx) => (
                                                                <div key={idx}>
                                                                    {a.nivel} ({a.paralelo}) · Cupo {a.cupoMaximo}
                                                                </div>
                                                            ))
                                                        )}
                                                    </td>
                                                    <td style={styles.td}>
                                                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                                            <button
                                                                type="button"
                                                                style={styles.editBtn}
                                                                onClick={() => iniciarEdicion(p)}
                                                            >
                                                                Editar
                                                            </button>
                                                            <button
                                                                type="button"
                                                                style={styles.actionBtn(esAbierto)}
                                                                onClick={() => handleCambiarEstado(p)}
                                                            >
                                                                {esAbierto ? 'Cerrar' : 'Abrir'}
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
};

export default PeriodosPage;