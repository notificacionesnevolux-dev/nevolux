-- ============================================
-- NEVOLUX - Esquema de base de datos MySQL (ACTUALIZADO)
-- ============================================
CREATE DATABASE IF NOT EXISTS nevolux CHARACTER SET utf8mb4;
USE nevolux;

-- Tabla base de usuarios (los 3 roles viven aqui)
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  apellido_paterno VARCHAR(100) NOT NULL,
  apellido_materno VARCHAR(100) NOT NULL,
  fecha_nacimiento DATE NOT NULL,
  correo VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  rol ENUM('admin','asesor','estudiante') NOT NULL,
  foto_perfil VARCHAR(255) DEFAULT NULL,
  activo BOOLEAN DEFAULT TRUE,
  deshabilitado_en DATETIME DEFAULT NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reset_token VARCHAR(64) DEFAULT NULL,
  reset_token_expira DATETIME DEFAULT NULL
) ENGINE=InnoDB;

-- Datos especificos de estudiante
CREATE TABLE estudiantes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL UNIQUE,
  matricula VARCHAR(20) NOT NULL UNIQUE,
  cuatrimestre TINYINT NOT NULL CHECK (cuatrimestre BETWEEN 1 AND 10),
  carrera ENUM('Desarrollo de Software','Redes Digitales') NOT NULL,
  egresado BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Datos especificos de asesor
CREATE TABLE asesores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL UNIQUE,
  matricula VARCHAR(20) NOT NULL UNIQUE,
  cuatrimestre TINYINT NOT NULL CHECK (cuatrimestre BETWEEN 4 AND 10),
  carrera ENUM('Desarrollo de Software','Redes Digitales') DEFAULT NULL,
  curriculum TEXT NOT NULL,
  estatus_general ENUM('pendiente','aprobado','rechazado') DEFAULT 'pendiente',
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Catalogo fijo de materias
CREATE TABLE materias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB;

-- Relacion asesor-materia (maximo 2 por asesor, validado en el service)
CREATE TABLE asesor_materia (
  id INT AUTO_INCREMENT PRIMARY KEY,
  asesor_id INT NOT NULL,
  materia_id INT NOT NULL,
  estatus ENUM('pendiente','en_revision','aprobado','rechazado') DEFAULT 'pendiente',
  fecha_bloqueo_hasta DATE DEFAULT NULL,
  FOREIGN KEY (asesor_id) REFERENCES asesores(id) ON DELETE CASCADE,
  FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE CASCADE,
  UNIQUE KEY unico_asesor_materia (asesor_id, materia_id)
) ENGINE=InnoDB;

-- Examenes por materia
CREATE TABLE examenes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  materia_id INT NOT NULL,
  duracion_minutos INT DEFAULT 10,
  num_preguntas INT DEFAULT 25,
  puntaje_minimo_aprobatorio INT DEFAULT 80,
  FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Banco de preguntas
CREATE TABLE preguntas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  examen_id INT NOT NULL,
  texto TEXT NOT NULL,
  opcion_a VARCHAR(255) NOT NULL,
  opcion_b VARCHAR(255) NOT NULL,
  opcion_c VARCHAR(255) NOT NULL,
  opcion_d VARCHAR(255) NOT NULL,
  respuesta_correcta ENUM('A','B','C','D') NOT NULL,
  FOREIGN KEY (examen_id) REFERENCES examenes(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Intentos de examen realizados por asesores
CREATE TABLE intentos_examen (
  id INT AUTO_INCREMENT PRIMARY KEY,
  asesor_id INT NOT NULL,
  examen_id INT NOT NULL,
  materia_id INT NOT NULL,
  respuestas JSON NOT NULL,
  puntaje DECIMAL(5,2) NOT NULL,
  resultado ENUM('aprobado','reprobado') NOT NULL,
  fecha_inicio TIMESTAMP NOT NULL,
  fecha_fin TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (asesor_id) REFERENCES asesores(id) ON DELETE CASCADE,
  FOREIGN KEY (examen_id) REFERENCES examenes(id) ON DELETE CASCADE,
  FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Horarios disponibles del asesor
CREATE TABLE horarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  asesor_id INT NOT NULL,
  dia_semana ENUM('Lunes','Martes','Miercoles','Jueves','Viernes','Sabado') NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fin TIME NOT NULL,
  FOREIGN KEY (asesor_id) REFERENCES asesores(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Solicitudes de asesoria del estudiante hacia el asesor
CREATE TABLE solicitudes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  estudiante_id INT NOT NULL,
  asesor_id INT NOT NULL,
  materia_id INT NOT NULL,
  estatus ENUM('pendiente','aceptada','rechazada','cancelada','finalizada') NOT NULL DEFAULT 'pendiente',
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  archivado_asesor BOOLEAN NOT NULL DEFAULT FALSE,
  archivado_estudiante BOOLEAN NOT NULL DEFAULT FALSE,
  eliminado_estudiante BOOLEAN NOT NULL DEFAULT FALSE,
  eliminado_asesor BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (estudiante_id) REFERENCES estudiantes(id) ON DELETE CASCADE,
  FOREIGN KEY (asesor_id) REFERENCES asesores(id) ON DELETE CASCADE,
  FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Asesoria activa (se crea cuando el asesor acepta la solicitud)
CREATE TABLE asesorias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  solicitud_id INT NOT NULL UNIQUE,
  estatus ENUM('activa','finalizada','cancelada') DEFAULT 'activa',
  fecha_inicio TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_fin TIMESTAMP NULL DEFAULT NULL,
  FOREIGN KEY (solicitud_id) REFERENCES solicitudes(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Calificaciones que el estudiante deja al asesor al terminar una asesoria
CREATE TABLE calificaciones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  asesoria_id INT NOT NULL UNIQUE,
  estudiante_id INT NOT NULL,
  asesor_id INT NOT NULL,
  estrellas TINYINT NOT NULL CHECK (estrellas BETWEEN 1 AND 5),
  comentario TEXT DEFAULT NULL,
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (asesoria_id) REFERENCES asesorias(id),
  FOREIGN KEY (estudiante_id) REFERENCES estudiantes(id),
  FOREIGN KEY (asesor_id) REFERENCES asesores(id)
) ENGINE=InnoDB;

-- Chat entre estudiante y asesor dentro de una solicitud/asesoria
CREATE TABLE mensajes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  solicitud_id INT NOT NULL,
  emisor_id INT NOT NULL,
  texto TEXT NOT NULL,
  enviado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (solicitud_id) REFERENCES solicitudes(id) ON DELETE CASCADE,
  FOREIGN KEY (emisor_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Notificaciones (campanita + correo)
CREATE TABLE notificaciones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  tipo VARCHAR(50) NOT NULL,
  referencia_id INT DEFAULT NULL,
  mensaje TEXT NOT NULL,
  leida BOOLEAN NOT NULL DEFAULT FALSE,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Quejas y sugerencias hacia el administrador
CREATE TABLE quejas_sugerencias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  solicitud_id INT DEFAULT NULL,
  tipo ENUM('queja','sugerencia') NOT NULL,
  mensaje TEXT NOT NULL,
  estatus ENUM('pendiente','atendida') DEFAULT 'pendiente',
  respuesta_admin TEXT DEFAULT NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  archivado BOOLEAN NOT NULL DEFAULT FALSE,
  archivado_usuario BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (solicitud_id) REFERENCES solicitudes(id) ON DELETE SET NULL
) ENGINE=InnoDB;