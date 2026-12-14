import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Home.css';

const Home = () => {
    const navigate = useNavigate();

    return (
        <div className="home-container">
            {/* NAVBAR */}
            <div className="navbar-wrapper">
                <div className="navbar-content">
                    <div className="navbar-brand">
                        <img src="/images/logo.png" alt="Logo" className="logo-img" />
                        <div className="brand-divider"></div>
                        <span className="brand-title">PARROQUIA<br />SAN IGNACIO DE LOYOLA</span>
                    </div>
                    <div className="nav-buttons">
                        <button className="btn-nav btn-nav-active" onClick={() => navigate('/')}>
                            <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
                            INICIO
                        </button>
                        <button className="btn-nav" onClick={() => navigate('/servicios')}>SERVICIOS</button>
                        <button className="btn-nav" onClick={() => navigate('/login')}>
                            <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
                            INICIAR SESIÓN
                        </button>
                    </div>
                </div>
                {/* Onda SVG exacta */}
                <svg className="navbar-wave" viewBox="0 0 1440 90" preserveAspectRatio="none">
                    <path d="M0,0 L1440,0 L1440,20 C1100,100 400,100 0,40 Z" fill="#FAF6F0" />
                    <path d="M0,40 C400,100 1100,100 1440,20" fill="none" stroke="#D4AF37" strokeWidth="4" />
                </svg>
            </div>

            {/* HERO SECTION (Composición Absoluta) */}
            <header className="hero-section">
                {/* 1. Imagen Iglesia (Derecha) */}
                <div className="hero-church">
                    <img src="/images/iglesia.jpg" alt="Iglesia" />
                    <div className="church-fade"></div>
                </div>

                {/* 2. Halo Dorado (Izquierda) */}
                <div className="saint-halo-bg"></div>

                {/* 3. San Ignacio (Recortado abajo izquierda) */}
                <img src="/images/san-ignacio.png" alt="San Ignacio" className="saint-image" />

                {/* 4. Textos Centrales */}
                <div className="hero-content">
                    <h1 className="hero-title">Parroquia San Ignacio de Loyola</h1>
                    <div className="hero-separator">
                        <div className="line"></div>
                        <div className="cross">✝</div>
                        <div className="line"></div>
                    </div>
                    <h2 className="hero-motto">“En todo amar y servir”</h2>
                    <div className="hero-buttons">
                        <button className="btn-hero btn-outline" onClick={() => window.open("https://maps.google.com")}>
                            <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
                            UBICACIÓN
                        </button>
                        <button className="btn-hero btn-solid" onClick={() => navigate('/servicios')}>
                            <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24"><path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z"/></svg>
                            CURSOS
                        </button>
                    </div>
                </div>
            </header>

            {/* TARJETA DE DESCARGA */}
            <section className="download-section">
                <div className="download-card">
                    <div className="dl-brand-box">
                        <div className="dl-brand-top">
                            <img src="/images/logo.png" alt="Logo" className="dl-logo" />
                            <div className="dl-text">
                                <span>PARROQUIA</span>
                                <span>SAN IGNACIO</span>
                                <span>DE LOYOLA</span>
                            </div>
                        </div>
                        <p className="dl-welcome-text">Welcome to San Ignacio</p>
                    </div>
                    
                    <div className="dl-divider"></div>
                    
                    <div className="dl-info">
                        <h2>DESCARGA LA APLICACIÓN</h2>
                        <p>Mantente conectado con tu parroquia, recibe noticias y consulta horarios.</p>
                    </div>
                    
                    <div className="dl-stores">
                        <img src="/images/appstore.png" alt="App Store" />
                        <img src="/images/googleplay.png" alt="Google Play" />
                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="footer-bar">
                <div className="footer-contact">
                    <div className="phone-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                    </div>
                    <span>Contactos: (+593) 22680756</span>
                </div>
                <div className="footer-divider"></div>
                <div className="footer-social">
                    <span>Síguenos</span>
                    <div className="social-icons">
                        {/* Iconos SVG directos para asegurar que se vean siempre */}
                        <div className="social-circle"><svg viewBox="0 0 24 24" fill="#6B0000" width="18" height="18"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg></div>
                        <div className="social-circle"><svg viewBox="0 0 24 24" fill="#6B0000" width="18" height="18"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg></div>
                        <div className="social-circle"><svg viewBox="0 0 24 24" fill="#6B0000" width="18" height="18"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></div>
                    </div>
                </div>
                <svg className="footer-church" viewBox="0 0 320 90" fill="none" stroke="#D4AF37" strokeWidth="1.5">
                    <path d="M0,85 Q90,82 140,65 L140,35 L152,15 L164,35 L164,65 L185,65 L185,42 L215,25 L245,42 L245,65 L266,65 L266,35 L278,15 L290,35 L290,85 L320,85" />
                    <path d="M152,5 L152,15 M148,9 L156,9 M215,12 L215,25 M210,17 L220,17 M278,5 L278,15 M274,9 L282,9" />
                    <rect x="148" y="45" width="8" height="14" rx="4" />
                    <rect x="274" y="45" width="8" height="14" rx="4" />
                    <path d="M203,85 L203,62 A12,12 0 0,1 227,62 L227,85" />
                    <circle cx="215" cy="42" r="6" />
                </svg>
            </footer>
        </div>
    );
};

export default Home;