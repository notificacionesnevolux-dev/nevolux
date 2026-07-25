const express = require('express');
const cors = require('cors');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');
const manejadorErrores = require('./middlewares/manejadorErrores');

const authRoutes = require('./routes/authRoutes');
const estudianteRoutes = require('./routes/estudianteRoutes');
const asesorRoutes = require('./routes/asesorRoutes');
const adminRoutes = require('./routes/adminRoutes');
const materiaRoutes = require('./routes/materiaRoutes');
const examenRoutes = require('./routes/examenRoutes');
const solicitudRoutes = require('./routes/solicitudRoutes');
const asesoriaRoutes = require('./routes/asesoriaRoutes');
const chatRoutes = require('./routes/chatRoutes');
const quejaRoutes = require('./routes/quejaRoutes');
const calificacionRoutes = require('./routes/calificacionRoutes');
const notificacionRoutes = require('./routes/notificacionRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Servir archivos estáticos resolviendo la ruta absoluta a la carpeta public
const publicPath = path.join(__dirname, '../public');
app.use(express.static(publicPath));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Documentación interactiva -> /api-docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rutas API
app.use('/api/auth', authRoutes);
app.use('/api/estudiantes', estudianteRoutes);
app.use('/api/asesores', asesorRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/materias', materiaRoutes);
app.use('/api/examenes', examenRoutes);
app.use('/api/solicitudes', solicitudRoutes);
app.use('/api/asesorias', asesoriaRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/quejas', quejaRoutes);
app.use('/api/calificaciones', calificacionRoutes);
app.use('/api/notificaciones', notificacionRoutes);

app.get('/api', (req, res) => {
  res.json({ ok: true, mensaje: 'API de NEVOLUX funcionando.' });
});

// Forzar el servicio explícito de páginas HTML si se solicitan directamente
app.get('/:page.html', (req, res, next) => {
  const filePath = path.join(publicPath, `${req.params.page}.html`);
  res.sendFile(filePath, (err) => {
    if (err) next();
  });
});

// Middleware de errores SIEMPRE al final
app.use(manejadorErrores);

module.exports = app;