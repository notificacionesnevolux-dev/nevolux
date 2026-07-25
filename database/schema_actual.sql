-- MySQL dump 10.13  Distrib 8.0.46, for Linux (x86_64)
--
-- Host: 127.0.0.1    Database: nevolux
-- ------------------------------------------------------
-- Server version	8.0.46-0ubuntu0.24.04.3

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `asesor_materia`
--

DROP TABLE IF EXISTS `asesor_materia`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `asesor_materia` (
  `id` int NOT NULL AUTO_INCREMENT,
  `asesor_id` int NOT NULL,
  `materia_id` int NOT NULL,
  `estatus` enum('pendiente','en_revision','aprobado','rechazado') DEFAULT 'pendiente',
  `fecha_bloqueo_hasta` date DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unico_asesor_materia` (`asesor_id`,`materia_id`),
  KEY `materia_id` (`materia_id`),
  CONSTRAINT `asesor_materia_ibfk_1` FOREIGN KEY (`asesor_id`) REFERENCES `asesores` (`id`) ON DELETE CASCADE,
  CONSTRAINT `asesor_materia_ibfk_2` FOREIGN KEY (`materia_id`) REFERENCES `materias` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `asesor_materia`
--

LOCK TABLES `asesor_materia` WRITE;
/*!40000 ALTER TABLE `asesor_materia` DISABLE KEYS */;
INSERT INTO `asesor_materia` VALUES (1,1,1,'aprobado',NULL),(2,1,2,'aprobado',NULL),(4,3,3,'aprobado',NULL);
/*!40000 ALTER TABLE `asesor_materia` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `asesores`
--

DROP TABLE IF EXISTS `asesores`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `asesores` (
  `id` int NOT NULL AUTO_INCREMENT,
  `usuario_id` int NOT NULL,
  `matricula` varchar(20) NOT NULL,
  `cuatrimestre` tinyint NOT NULL,
  `carrera` varchar(100) DEFAULT NULL,
  `curriculum` text NOT NULL,
  `estatus_general` enum('pendiente','aprobado','rechazado') DEFAULT 'pendiente',
  PRIMARY KEY (`id`),
  UNIQUE KEY `usuario_id` (`usuario_id`),
  UNIQUE KEY `matricula` (`matricula`),
  CONSTRAINT `asesores_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `asesores_chk_1` CHECK ((`cuatrimestre` between 4 and 10))
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `asesores`
--

LOCK TABLES `asesores` WRITE;
/*!40000 ALTER TABLE `asesores` DISABLE KEYS */;
INSERT INTO `asesores` VALUES (1,5,'139802',6,'Desarrollo de Software','Experiencia en desarrollo web.','aprobado'),(3,10,'utp0159796',5,'Desarrollo de Software','soy bueno en bases de datos  tengo certificados de cisco y mi promedio es de 9.0','aprobado');
/*!40000 ALTER TABLE `asesores` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `asesorias`
--

DROP TABLE IF EXISTS `asesorias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `asesorias` (
  `id` int NOT NULL AUTO_INCREMENT,
  `solicitud_id` int NOT NULL,
  `estatus` enum('activa','finalizada','cancelada') DEFAULT 'activa',
  `fecha_inicio` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_fin` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `solicitud_id` (`solicitud_id`),
  CONSTRAINT `asesorias_ibfk_1` FOREIGN KEY (`solicitud_id`) REFERENCES `solicitudes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `asesorias`
--

LOCK TABLES `asesorias` WRITE;
/*!40000 ALTER TABLE `asesorias` DISABLE KEYS */;
INSERT INTO `asesorias` VALUES (1,1,'cancelada','2026-07-14 01:48:07','2026-07-14 23:54:29'),(2,2,'cancelada','2026-07-14 22:55:42','2026-07-14 23:54:36'),(3,3,'cancelada','2026-07-14 23:40:07','2026-07-14 23:54:41'),(4,6,'finalizada','2026-07-23 22:08:12','2026-07-24 19:50:06'),(5,7,'finalizada','2026-07-24 19:15:22','2026-07-24 19:42:10'),(6,8,'finalizada','2026-07-24 19:43:43','2026-07-24 19:44:11'),(7,9,'finalizada','2026-07-24 21:01:48','2026-07-24 21:02:00'),(8,10,'finalizada','2026-07-24 21:46:20','2026-07-24 21:47:25'),(9,11,'finalizada','2026-07-25 06:59:53','2026-07-25 07:07:11');
/*!40000 ALTER TABLE `asesorias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `calificaciones`
--

DROP TABLE IF EXISTS `calificaciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `calificaciones` (
  `id` int NOT NULL AUTO_INCREMENT,
  `asesoria_id` int NOT NULL,
  `estudiante_id` int NOT NULL,
  `asesor_id` int NOT NULL,
  `estrellas` tinyint NOT NULL,
  `comentario` text,
  `creado_en` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unico_por_asesoria` (`asesoria_id`),
  KEY `estudiante_id` (`estudiante_id`),
  KEY `asesor_id` (`asesor_id`),
  CONSTRAINT `calificaciones_ibfk_1` FOREIGN KEY (`asesoria_id`) REFERENCES `asesorias` (`id`),
  CONSTRAINT `calificaciones_ibfk_2` FOREIGN KEY (`estudiante_id`) REFERENCES `estudiantes` (`id`),
  CONSTRAINT `calificaciones_ibfk_3` FOREIGN KEY (`asesor_id`) REFERENCES `asesores` (`id`),
  CONSTRAINT `chk_estrellas` CHECK ((`estrellas` between 1 and 5))
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `calificaciones`
--

LOCK TABLES `calificaciones` WRITE;
/*!40000 ALTER TABLE `calificaciones` DISABLE KEYS */;
INSERT INTO `calificaciones` VALUES (1,4,4,3,4,'comprendi todo exelentemente','2026-07-24 19:13:49'),(2,5,5,3,3,'aprendi lo ideal','2026-07-24 19:16:36'),(3,8,5,3,4,NULL,'2026-07-24 21:47:31');
/*!40000 ALTER TABLE `calificaciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `estudiantes`
--

DROP TABLE IF EXISTS `estudiantes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `estudiantes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `usuario_id` int NOT NULL,
  `matricula` varchar(20) NOT NULL,
  `cuatrimestre` tinyint NOT NULL,
  `carrera` enum('Desarrollo de Software','Redes Digitales') NOT NULL,
  `egresado` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `usuario_id` (`usuario_id`),
  UNIQUE KEY `matricula` (`matricula`),
  CONSTRAINT `estudiantes_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `estudiantes_chk_1` CHECK ((`cuatrimestre` between 1 and 10))
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `estudiantes`
--

LOCK TABLES `estudiantes` WRITE;
/*!40000 ALTER TABLE `estudiantes` DISABLE KEYS */;
INSERT INTO `estudiantes` VALUES (1,4,'139801',3,'Desarrollo de Software',0),(2,6,'139802',5,'Desarrollo de Software',0),(3,7,'218745',2,'Desarrollo de Software',0),(4,9,'utp0149898',3,'Desarrollo de Software',0),(5,11,'utp0216446',3,'Desarrollo de Software',0);
/*!40000 ALTER TABLE `estudiantes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `examenes`
--

DROP TABLE IF EXISTS `examenes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `examenes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `materia_id` int NOT NULL,
  `duracion_minutos` int DEFAULT '10',
  `num_preguntas` int DEFAULT '25',
  `puntaje_minimo_aprobatorio` int DEFAULT '80',
  PRIMARY KEY (`id`),
  KEY `materia_id` (`materia_id`),
  CONSTRAINT `examenes_ibfk_1` FOREIGN KEY (`materia_id`) REFERENCES `materias` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `examenes`
--

LOCK TABLES `examenes` WRITE;
/*!40000 ALTER TABLE `examenes` DISABLE KEYS */;
INSERT INTO `examenes` VALUES (9,1,10,25,80),(10,2,10,25,80),(11,3,10,25,80),(12,4,10,25,80);
/*!40000 ALTER TABLE `examenes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `horarios`
--

DROP TABLE IF EXISTS `horarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `horarios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `asesor_id` int NOT NULL,
  `dia_semana` enum('Lunes','Martes','Miercoles','Jueves','Viernes','Sabado') NOT NULL,
  `hora_inicio` time NOT NULL,
  `hora_fin` time NOT NULL,
  PRIMARY KEY (`id`),
  KEY `asesor_id` (`asesor_id`),
  CONSTRAINT `horarios_ibfk_1` FOREIGN KEY (`asesor_id`) REFERENCES `asesores` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `horarios`
--

LOCK TABLES `horarios` WRITE;
/*!40000 ALTER TABLE `horarios` DISABLE KEYS */;
INSERT INTO `horarios` VALUES (1,1,'Lunes','10:00:00','12:00:00'),(2,3,'Martes','02:49:00','04:49:00'),(3,3,'Lunes','15:00:00','17:02:00');
/*!40000 ALTER TABLE `horarios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `intentos_examen`
--

DROP TABLE IF EXISTS `intentos_examen`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `intentos_examen` (
  `id` int NOT NULL AUTO_INCREMENT,
  `asesor_id` int NOT NULL,
  `examen_id` int NOT NULL,
  `materia_id` int NOT NULL,
  `respuestas` json NOT NULL,
  `puntaje` decimal(5,2) NOT NULL,
  `resultado` enum('aprobado','reprobado') NOT NULL,
  `fecha_inicio` timestamp NOT NULL,
  `fecha_fin` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `asesor_id` (`asesor_id`),
  KEY `examen_id` (`examen_id`),
  KEY `materia_id` (`materia_id`),
  CONSTRAINT `intentos_examen_ibfk_1` FOREIGN KEY (`asesor_id`) REFERENCES `asesores` (`id`) ON DELETE CASCADE,
  CONSTRAINT `intentos_examen_ibfk_2` FOREIGN KEY (`examen_id`) REFERENCES `examenes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `intentos_examen_ibfk_3` FOREIGN KEY (`materia_id`) REFERENCES `materias` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `intentos_examen`
--

LOCK TABLES `intentos_examen` WRITE;
/*!40000 ALTER TABLE `intentos_examen` DISABLE KEYS */;
INSERT INTO `intentos_examen` VALUES (1,1,10,2,'[{\"opcion\": \"A\", \"pregunta_id\": 130}, {\"opcion\": \"C\", \"pregunta_id\": 134}, {\"opcion\": \"C\", \"pregunta_id\": 135}, {\"opcion\": \"B\", \"pregunta_id\": 139}, {\"opcion\": \"B\", \"pregunta_id\": 149}, {\"opcion\": \"B\", \"pregunta_id\": 146}, {\"opcion\": \"D\", \"pregunta_id\": 136}, {\"opcion\": \"D\", \"pregunta_id\": 143}, {\"opcion\": \"C\", \"pregunta_id\": 148}, {\"opcion\": \"C\", \"pregunta_id\": 142}, {\"opcion\": \"A\", \"pregunta_id\": 132}, {\"opcion\": \"D\", \"pregunta_id\": 127}, {\"opcion\": \"C\", \"pregunta_id\": 126}, {\"opcion\": \"D\", \"pregunta_id\": 140}, {\"opcion\": \"A\", \"pregunta_id\": 138}, {\"opcion\": \"B\", \"pregunta_id\": 145}, {\"opcion\": \"B\", \"pregunta_id\": 137}, {\"opcion\": \"C\", \"pregunta_id\": 141}, {\"opcion\": \"B\", \"pregunta_id\": 144}, {\"opcion\": \"D\", \"pregunta_id\": 150}, {\"opcion\": \"A\", \"pregunta_id\": 133}, {\"opcion\": \"C\", \"pregunta_id\": 129}, {\"opcion\": \"D\", \"pregunta_id\": 147}, {\"opcion\": \"C\", \"pregunta_id\": 128}, {\"opcion\": \"B\", \"pregunta_id\": 131}]',100.00,'aprobado','2026-07-15 00:51:06','2026-07-15 00:54:37'),(2,3,11,3,'[{\"opcion\": \"D\", \"pregunta_id\": 171}, {\"opcion\": \"A\", \"pregunta_id\": 157}, {\"opcion\": \"B\", \"pregunta_id\": 155}, {\"opcion\": \"C\", \"pregunta_id\": 167}, {\"opcion\": \"D\", \"pregunta_id\": 168}, {\"opcion\": \"A\", \"pregunta_id\": 164}, {\"opcion\": \"B\", \"pregunta_id\": 170}, {\"opcion\": \"A\", \"pregunta_id\": 156}, {\"opcion\": \"A\", \"pregunta_id\": 153}, {\"opcion\": \"A\", \"pregunta_id\": 169}, {\"opcion\": \"D\", \"pregunta_id\": 161}, {\"opcion\": \"B\", \"pregunta_id\": 165}, {\"opcion\": \"A\", \"pregunta_id\": 154}, {\"opcion\": \"C\", \"pregunta_id\": 166}, {\"opcion\": \"B\", \"pregunta_id\": 174}, {\"opcion\": \"C\", \"pregunta_id\": 162}, {\"opcion\": \"C\", \"pregunta_id\": 172}, {\"opcion\": \"D\", \"pregunta_id\": 158}, {\"opcion\": \"C\", \"pregunta_id\": 173}, {\"opcion\": \"D\", \"pregunta_id\": 152}, {\"opcion\": \"B\", \"pregunta_id\": 160}, {\"opcion\": \"D\", \"pregunta_id\": 159}, {\"opcion\": \"B\", \"pregunta_id\": 175}, {\"opcion\": \"C\", \"pregunta_id\": 163}, {\"opcion\": \"D\", \"pregunta_id\": 151}]',100.00,'aprobado','2026-07-22 07:16:29','2026-07-22 07:19:24');
/*!40000 ALTER TABLE `intentos_examen` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `materias`
--

DROP TABLE IF EXISTS `materias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `materias` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nombre` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `materias`
--

LOCK TABLES `materias` WRITE;
/*!40000 ALTER TABLE `materias` DISABLE KEYS */;
INSERT INTO `materias` VALUES (3,'Bases de Datos'),(1,'Calculo'),(4,'Fundamentos de Redes'),(2,'Programacion');
/*!40000 ALTER TABLE `materias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mensajes`
--

DROP TABLE IF EXISTS `mensajes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mensajes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `solicitud_id` int NOT NULL,
  `emisor_id` int NOT NULL,
  `texto` text NOT NULL,
  `enviado_en` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `solicitud_id` (`solicitud_id`),
  KEY `emisor_id` (`emisor_id`),
  CONSTRAINT `mensajes_ibfk_1` FOREIGN KEY (`solicitud_id`) REFERENCES `solicitudes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `mensajes_ibfk_2` FOREIGN KEY (`emisor_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mensajes`
--

LOCK TABLES `mensajes` WRITE;
/*!40000 ALTER TABLE `mensajes` DISABLE KEYS */;
INSERT INTO `mensajes` VALUES (1,1,6,'Hola, tengo una duda sobre el tema visto en clase.','2026-07-14 02:08:44'),(2,2,6,'Hola, tengo una duda sobre el tema visto en clase.','2026-07-14 23:35:18'),(3,2,6,'Hola, tengo una duda sobre el tema visto en clase.','2026-07-14 23:36:23'),(4,6,10,'hola quieres asesoria','2026-07-24 05:35:52'),(5,6,9,'si quiero una asesoria','2026-07-24 05:36:38'),(6,7,10,'hola','2026-07-24 19:15:36'),(7,8,10,'hola como esta necesitas otra asesoria','2026-07-24 19:44:04');
/*!40000 ALTER TABLE `mensajes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notificaciones`
--

DROP TABLE IF EXISTS `notificaciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notificaciones` (
  `id` int NOT NULL AUTO_INCREMENT,
  `usuario_id` int NOT NULL,
  `tipo` varchar(50) NOT NULL,
  `mensaje` text NOT NULL,
  `leida` tinyint(1) NOT NULL DEFAULT '0',
  `creado_en` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `usuario_id` (`usuario_id`),
  CONSTRAINT `notificaciones_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notificaciones`
--

LOCK TABLES `notificaciones` WRITE;
/*!40000 ALTER TABLE `notificaciones` DISABLE KEYS */;
INSERT INTO `notificaciones` VALUES (1,10,'nueva_solicitud','cobie moises solicito una asesoria de Bases de Datos.',1,'2026-07-24 21:45:07'),(2,11,'solicitud_aceptada','Tu solicitud de Bases de Datos con pablo fue aceptada.',1,'2026-07-24 21:46:20'),(3,10,'nueva_solicitud','cobie moises solicito una asesoria de Bases de Datos.',1,'2026-07-25 06:58:59'),(4,11,'solicitud_aceptada','Tu solicitud de Bases de Datos con pablo fue aceptada.',1,'2026-07-25 06:59:53');
/*!40000 ALTER TABLE `notificaciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `preguntas`
--

DROP TABLE IF EXISTS `preguntas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `preguntas` (
  `id` int NOT NULL AUTO_INCREMENT,
  `examen_id` int NOT NULL,
  `texto` text NOT NULL,
  `opcion_a` varchar(255) NOT NULL,
  `opcion_b` varchar(255) NOT NULL,
  `opcion_c` varchar(255) NOT NULL,
  `opcion_d` varchar(255) NOT NULL,
  `respuesta_correcta` enum('A','B','C','D') NOT NULL,
  PRIMARY KEY (`id`),
  KEY `examen_id` (`examen_id`),
  CONSTRAINT `preguntas_ibfk_1` FOREIGN KEY (`examen_id`) REFERENCES `examenes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=201 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `preguntas`
--

LOCK TABLES `preguntas` WRITE;
/*!40000 ALTER TABLE `preguntas` DISABLE KEYS */;
INSERT INTO `preguntas` VALUES (101,9,'La derivada de una constante es','La misma constante','1','Infinito','0','D'),(102,9,'La derivada de x^2 es','2','x^2','2x','x','C'),(103,9,'El limite representa','La derivada de una funcion','Una constante','El area bajo la curva','El valor al que se aproxima una funcion','D'),(104,9,'La integral es la operacion inversa de','La suma','La multiplicacion','La derivada','La division','C'),(105,9,'Una funcion es continua en un punto si','Es una linea recta','Su derivada es cero','Tiene un maximo','No tiene saltos ni huecos en ese punto','D'),(106,9,'La pendiente de una recta tangente se obtiene con','La integral','La suma de Riemann','El limite al infinito','La derivada','D'),(107,9,'El area bajo una curva se calcula con','El limite','La derivada','La integral definida','La pendiente','C'),(108,9,'La derivada de sen(x) es','-cos(x)','-sen(x)','cos(x)','sen(x)','C'),(109,9,'La derivada de una suma de funciones es','La suma de las derivadas','La resta de las derivadas','El producto de las derivadas','Cero','A'),(110,9,'Un punto critico de una funcion es donde','La funcion cruza el eje Y','La funcion es constante','La derivada es cero o no existe','La funcion es negativa','C'),(111,9,'La segunda derivada se usa para determinar','El rango','El dominio','La continuidad','Concavidad de la funcion','D'),(112,9,'El limite de una funcion cuando x tiende a infinito describe','La integral definida','La derivada en cero','El valor minimo','El comportamiento de la funcion en valores muy grandes','D'),(113,9,'La regla de la cadena se usa para derivar','Matrices','Funciones constantes','Funciones compuestas','Numeros primos','C'),(114,9,'Una funcion creciente tiene derivada','Cero','Indefinida','Negativa','Positiva','D'),(115,9,'El teorema fundamental del calculo relaciona','Derivadas e integrales','Suma y resta','Probabilidad y estadistica','Matrices y vectores','A'),(116,9,'La derivada de e^x es','ln(x)','e^x','1','x*e^x','B'),(117,9,'Un maximo local ocurre cuando la derivada pasa de','Negativa a positiva','Infinito a cero','Cero a cero','Positiva a negativa','D'),(118,9,'La integral indefinida siempre incluye','Un limite','Un exponente','Una constante de integracion','Una derivada','C'),(119,9,'La derivada de ln(x) es','e^x','ln(x)','x','1/x','D'),(120,9,'El dominio de una funcion es','El conjunto de valores validos de entrada','El conjunto de valores de salida','La derivada de la funcion','El area bajo la curva','A'),(121,9,'Una asintota vertical ocurre cuando','La funcion tiende a infinito en un punto','La derivada es cero','La funcion es constante','La funcion es cero','A'),(122,9,'La derivada de una funcion constante multiplicada por x es','La constante','x al cuadrado','x','Cero','A'),(123,9,'El calculo diferencial estudia principalmente','Las areas','Las probabilidades','Los volumenes','Las tasas de cambio','D'),(124,9,'La notacion dy/dx representa','Un limite','Una suma','La derivada de y respecto a x','Una integral','C'),(125,9,'Una funcion par es simetrica respecto','Al origen','Al eje Y','Al eje X','A ninguno','B'),(126,10,'Una variable sirve para','Ejecutar un ciclo','Compilar un programa','Almacenar un valor en memoria','Definir una clase','C'),(127,10,'Un ciclo for se usa para','Importar librerias','Definir funciones','Declarar variables','Repetir instrucciones un numero determinado de veces','D'),(128,10,'Una condicional if evalua','Un numero entero','Un arreglo','Una expresion booleana','Una cadena de texto','C'),(129,10,'Un arreglo (array) almacena','Una clase','Un solo valor','Una coleccion de elementos','Una funcion','C'),(130,10,'Una funcion en programacion es','Un bloque de codigo reutilizable','Una variable global','Un tipo de dato','Un error de sintaxis','A'),(131,10,'El tipo de dato boolean puede tener valor','Solo texto','true o false','Solo cero','Cualquier numero','B'),(132,10,'Un ciclo while se repite mientras','La condicion sea verdadera','Se declare una variable','El programa termine','La condicion sea falsa','A'),(133,10,'Una funcion recursiva es aquella que','Se llama a si misma','Nunca termina','No recibe parametros','Solo existe en Python','A'),(134,10,'El operador == se usa para','Asignar un valor','Declarar una variable','Comparar igualdad entre valores','Sumar dos numeros','C'),(135,10,'Una clase en programacion orientada a objetos es','Una variable','Un ciclo','Un molde para crear objetos','Un operador','C'),(136,10,'Un objeto es','Un tipo de dato primitivo','Un ciclo infinito','Un comentario','Una instancia de una clase','D'),(137,10,'El termino API significa','Programa de Instalacion Automatica','Interfaz de Programacion de Aplicaciones','Archivo de Proceso Interno','Aplicacion de Instalacion Personal','B'),(138,10,'Una pila (stack) sigue el orden','LIFO (ultimo en entrar, primero en salir)','Aleatorio','FIFO (primero en entrar, primero en salir)','Alfabetico','A'),(139,10,'Una cola (queue) sigue el orden','LIFO (ultimo en entrar, primero en salir)','FIFO (primero en entrar, primero en salir)','Alfabetico','Aleatorio','B'),(140,10,'El operador % en programacion representa','Una potencia','Un porcentaje','Una multiplicacion','El residuo de una division','D'),(141,10,'Una variable global se puede acceder','Nunca','Solo dentro de una funcion','Desde cualquier parte del programa','Solo una vez','C'),(142,10,'El termino debugging significa','Instalar una libreria','Compilar un programa','Encontrar y corregir errores en el codigo','Crear una base de datos','C'),(143,10,'Un algoritmo es','Un error de sintaxis','Un tipo de variable','Un lenguaje de programacion','Una secuencia de pasos para resolver un problema','D'),(144,10,'El paradigma orientado a objetos se basa en','Ciclos infinitos','Clases y objetos','Solo variables globales','Solo funciones','B'),(145,10,'Una excepcion (exception) ocurre cuando','El programa compila correctamente','Hay un error en tiempo de ejecucion','Se termina el programa normalmente','Se declara una variable','B'),(146,10,'El termino compilar significa','Borrar un archivo','Traducir codigo fuente a codigo ejecutable','Guardar un archivo','Ejecutar un programa','B'),(147,10,'Un comentario en el codigo sirve para','Crear ciclos','Ejecutar codigo extra','Declarar variables','Documentar sin afectar la ejecucion','D'),(148,10,'La complejidad O(n) describe un algoritmo','Que nunca termina','Con tiempo constante','Con tiempo de ejecucion lineal','Que siempre falla','C'),(149,10,'Git se usa principalmente para','Crear bases de datos','Control de versiones de codigo','Disenar interfaces','Compilar programas','B'),(150,10,'Una funcion que no retorna ningun valor se dice que retorna','Un numero','Un texto','Un arreglo','void o null','D'),(151,11,'SQL significa','Structured Question Language','Simple Query Logic','System Query Language','Structured Query Language','D'),(152,11,'Una llave primaria (PRIMARY KEY) identifica','El nombre de la tabla','La base de datos completa','El tipo de dato de una columna','De forma unica cada registro de una tabla','D'),(153,11,'El comando SELECT se usa para','Consultar datos de una tabla','Modificar la estructura de una tabla','Crear una base de datos','Eliminar una tabla','A'),(154,11,'Una llave foranea (FOREIGN KEY) sirve para','Relacionar dos tablas entre si','Ordenar resultados','Crear indices','Eliminar duplicados','A'),(155,11,'El comando INSERT se usa para','Modificar la estructura de una tabla','Agregar nuevos registros a una tabla','Eliminar una tabla','Consultar datos','B'),(156,11,'El comando UPDATE se usa para','Modificar registros existentes','Consultar datos','Crear una tabla','Eliminar una base de datos','A'),(157,11,'El comando DELETE se usa para','Eliminar registros de una tabla','Crear una tabla nueva','Modificar la estructura de una tabla','Consultar datos','A'),(158,11,'Una relacion uno a muchos significa que','Dos tablas nunca se relacionan','Cada registro tiene un solo dato','Las tablas deben ser identicas','Un registro se relaciona con varios registros de otra tabla','D'),(159,11,'La normalizacion de una base de datos busca','Eliminar todas las relaciones','Duplicar informacion','Aumentar el numero de tablas sin razon','Reducir la redundancia de datos','D'),(160,11,'Un indice en una base de datos sirve para','Cambiar el tipo de dato','Acelerar las busquedas','Crear relaciones','Eliminar registros automaticamente','B'),(161,11,'La clausula WHERE se usa para','Ordenar resultados','Unir tablas','Crear una tabla','Filtrar registros segun una condicion','D'),(162,11,'La clausula ORDER BY se usa para','Crear indices','Eliminar duplicados','Ordenar los resultados de una consulta','Filtrar registros','C'),(163,11,'Un JOIN se usa para','Eliminar una tabla','Modificar un registro','Combinar datos de dos o mas tablas','Crear una base de datos','C'),(164,11,'El tipo de dato VARCHAR almacena','Texto de longitud variable','Solo numeros enteros','Solo valores booleanos','Solo fechas','A'),(165,11,'Una transaccion en base de datos garantiza','Que no existan llaves primarias','Que un conjunto de operaciones se ejecute completamente o no se ejecute','Que las tablas se dupliquen','Que los datos se eliminen automaticamente','B'),(166,11,'El comando CREATE TABLE se usa para','Eliminar registros','Consultar datos','Definir una nueva tabla','Modificar un registro existente','C'),(167,11,'Una base de datos relacional organiza los datos en','Documentos JSON unicamente','Archivos de texto plano','Tablas con filas y columnas','Imagenes','C'),(168,11,'El atributo AUTO_INCREMENT sirve para','Definir el nombre de una tabla','Eliminar registros duplicados','Cifrar una columna','Generar automaticamente un valor numerico consecutivo','D'),(169,11,'La clausula GROUP BY se usa para','Agrupar filas que comparten un valor','Crear una llave foranea','Ordenar resultados alfabeticamente','Eliminar una tabla','A'),(170,11,'Un backup de base de datos sirve para','Eliminar datos antiguos','Tener una copia de seguridad de los datos','Acelerar las consultas','Cambiar el motor de base de datos','B'),(171,11,'El motor de base de datos MySQL es de tipo','Solo para archivos de texto','No relacional exclusivamente','Solo para imagenes','Relacional','D'),(172,11,'La integridad referencial evita que','Se puedan crear tablas','Se puedan insertar datos','Se eliminen registros que estan relacionados con otra tabla sin control','Se puedan hacer consultas','C'),(173,11,'El comando ALTER TABLE se usa para','Consultar registros','Crear un usuario','Modificar la estructura de una tabla existente','Eliminar una base de datos completa','C'),(174,11,'Una consulta con COUNT() sirve para','Ordenar filas','Contar el numero de filas','Modificar filas','Eliminar filas','B'),(175,11,'El termino CRUD se refiere a las operaciones','Copy, Read, Undo, Delete','Create, Read, Update, Delete','Copy, Run, Undo, Duplicate','Create, Run, Update, Duplicate','B'),(176,12,'Una direccion IP identifica','A un programa instalado','A una base de datos','A un archivo en el disco duro','A un dispositivo dentro de una red','D'),(177,12,'El modelo OSI tiene','5 capas','3 capas','10 capas','7 capas','D'),(178,12,'El protocolo TCP se caracteriza por ser','No confiable y sin conexion','Solo para correo electronico','Exclusivo de redes inalambricas','Orientado a conexion y confiable','D'),(179,12,'El protocolo UDP se caracteriza por ser','No orientado a conexion y mas rapido pero menos confiable','Exclusivo de paginas web','Siempre confiable','Mas lento que TCP siempre','A'),(180,12,'Un router sirve principalmente para','Ejecutar programas','Conectar y dirigir trafico entre diferentes redes','Crear paginas web','Almacenar archivos','B'),(181,12,'Un switch opera principalmente en la capa','Fisica unicamente','De enlace de datos','De transporte','De aplicacion','B'),(182,12,'El termino DNS significa','Sistema de Nombres de Dominio','Direccion de Nodo de Servidor','Sistema de Numeros Seriales','Datos de Nueva Sesion','A'),(183,12,'El protocolo HTTP se utiliza para','Transferir paginas web','Traducir nombres de dominio','Enviar correos electronicos','Asignar direcciones IP','A'),(184,12,'El protocolo HTTPS agrega a HTTP','Menor consumo de datos','Compatibilidad con impresoras','Cifrado y seguridad','Mayor velocidad unicamente','C'),(185,12,'Una direccion IPv4 esta compuesta por','8 letras','2 numeros separados por coma','4 octetos separados por puntos','6 grupos hexadecimales','C'),(186,12,'El termino LAN significa','Red de Area Nacional','Lenguaje de Aplicacion de Red','Red de Area Local','Red de Acceso Nulo','C'),(187,12,'El termino WAN significa','Red de Area Nula','Red de Area Amplia','Red de Aplicacion Nacional','Word Area Network','B'),(188,12,'El protocolo DHCP sirve para','Traducir nombres de dominio','Cifrar contrasenas','Enviar correos','Asignar direcciones IP automaticamente','D'),(189,12,'Un firewall se usa para','Traducir direcciones IP','Almacenar paginas web','Filtrar y controlar el trafico de red por seguridad','Acelerar la conexion a internet','C'),(190,12,'El puerto 80 se usa comunmente para','Trafico DNS','Trafico HTTP','Trafico FTP','Trafico de correo electronico','B'),(191,12,'El puerto 443 se usa comunmente para','Trafico de impresoras','Trafico HTTPS','Trafico DHCP','Trafico DNS','B'),(192,12,'Una VPN sirve para','Traducir paginas web','Almacenar archivos en la nube','Aumentar la velocidad del procesador','Crear una conexion segura y cifrada a traves de internet','D'),(193,12,'El termino ancho de banda se refiere a','El tipo de cable usado','La distancia entre dos routers','La cantidad de datos que se pueden transferir en un tiempo dado','El numero de dispositivos conectados','C'),(194,12,'Una topologia de red en estrella conecta todos los dispositivos a','Un punto central','Una sola linea','Ningun punto central','Cada dispositivo con todos los demas','A'),(195,12,'El modelo TCP/IP tiene','4 capas','10 capas','2 capas','7 capas','A'),(196,12,'Una direccion MAC identifica','Una pagina web','De forma unica una tarjeta de red','Un servidor DNS','Un puerto de red','B'),(197,12,'El termino ping se usa para','Configurar un router','Crear una VPN','Instalar software','Verificar la conectividad entre dos dispositivos','D'),(198,12,'Una red inalambrica utiliza principalmente el estandar','Ethernet exclusivamente','Bluetooth exclusivamente','USB','Wi-Fi (802.11)','D'),(199,12,'El termino latencia se refiere a','La marca del router','El numero de dispositivos en la red','El tiempo que tarda un dato en viajar de un punto a otro','El tipo de cable usado','C'),(200,12,'Un servidor proxy sirve para','Crear paginas web','Almacenar contrasenas','Instalar sistemas operativos','Actuar como intermediario entre un cliente y otro servidor','D');
/*!40000 ALTER TABLE `preguntas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `quejas_sugerencias`
--

DROP TABLE IF EXISTS `quejas_sugerencias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `quejas_sugerencias` (
  `id` int NOT NULL AUTO_INCREMENT,
  `usuario_id` int NOT NULL,
  `tipo` enum('queja','sugerencia') NOT NULL,
  `mensaje` text NOT NULL,
  `estatus` enum('pendiente','atendida') DEFAULT 'pendiente',
  `respuesta_admin` text,
  `creado_en` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `archivado` tinyint(1) NOT NULL DEFAULT '0',
  `archivado_usuario` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `usuario_id` (`usuario_id`),
  CONSTRAINT `quejas_sugerencias_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quejas_sugerencias`
--

LOCK TABLES `quejas_sugerencias` WRITE;
/*!40000 ALTER TABLE `quejas_sugerencias` DISABLE KEYS */;
INSERT INTO `quejas_sugerencias` VALUES (1,6,'queja','Tuve un problema al agendar una asesoria.','atendida','Gracias por tu comentario, ya fue atendido.','2026-07-14 02:05:59',1,0),(2,6,'queja','Tuve un problema al agendar una asesoria.','pendiente',NULL,'2026-07-14 23:28:22',0,0),(3,5,'queja','Tuve un problema al agendar una asesoria.','pendiente',NULL,'2026-07-14 23:41:36',0,0),(4,6,'queja','Tuve un problema al agendar una asesoria.','pendiente',NULL,'2026-07-15 16:47:31',0,0),(5,10,'sugerencia','puedes contestarme','atendida','si estaremos atentos','2026-07-23 00:19:07',1,0),(6,9,'sugerencia','deberias de mejorar','atendida','si estamos trabajando','2026-07-23 22:07:18',1,0),(7,11,'queja','hola puedes mejorar','atendida','si claro escucho tu mejora','2026-07-25 09:01:26',0,1);
/*!40000 ALTER TABLE `quejas_sugerencias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `solicitudes`
--

DROP TABLE IF EXISTS `solicitudes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `solicitudes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `estudiante_id` int NOT NULL,
  `asesor_id` int NOT NULL,
  `materia_id` int NOT NULL,
  `estatus` enum('pendiente','aceptada','rechazada','cancelada','finalizada') NOT NULL DEFAULT 'pendiente',
  `creado_en` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `archivado_asesor` tinyint(1) NOT NULL DEFAULT '0',
  `archivado_estudiante` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `estudiante_id` (`estudiante_id`),
  KEY `asesor_id` (`asesor_id`),
  KEY `materia_id` (`materia_id`),
  CONSTRAINT `solicitudes_ibfk_1` FOREIGN KEY (`estudiante_id`) REFERENCES `estudiantes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `solicitudes_ibfk_2` FOREIGN KEY (`asesor_id`) REFERENCES `asesores` (`id`) ON DELETE CASCADE,
  CONSTRAINT `solicitudes_ibfk_3` FOREIGN KEY (`materia_id`) REFERENCES `materias` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `solicitudes`
--

LOCK TABLES `solicitudes` WRITE;
/*!40000 ALTER TABLE `solicitudes` DISABLE KEYS */;
INSERT INTO `solicitudes` VALUES (1,2,1,1,'cancelada','2026-07-14 01:36:19',0,0),(2,2,1,1,'cancelada','2026-07-14 22:35:27',0,0),(3,2,1,1,'cancelada','2026-07-14 23:25:06',0,0),(4,2,1,1,'cancelada','2026-07-14 23:27:20',0,0),(5,2,1,1,'pendiente','2026-07-15 16:45:05',0,0),(6,4,3,3,'finalizada','2026-07-23 22:07:44',1,0),(7,5,3,3,'finalizada','2026-07-24 18:41:51',1,0),(8,5,3,3,'finalizada','2026-07-24 19:42:55',1,0),(9,5,3,3,'finalizada','2026-07-24 21:01:15',1,1),(10,5,3,3,'finalizada','2026-07-24 21:45:07',1,1),(11,5,3,3,'finalizada','2026-07-25 06:58:59',1,1);
/*!40000 ALTER TABLE `solicitudes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `apellido_paterno` varchar(100) NOT NULL,
  `apellido_materno` varchar(100) NOT NULL,
  `fecha_nacimiento` date NOT NULL,
  `correo` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `rol` enum('admin','asesor','estudiante') NOT NULL,
  `foto_perfil` varchar(255) DEFAULT NULL,
  `activo` tinyint(1) DEFAULT '1',
  `creado_en` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `reset_token` varchar(64) DEFAULT NULL,
  `reset_token_expira` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `correo` (`correo`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES (3,'Administrador','Administrador','NEVOLUX','2000-01-01','utp0139797@alumno.utpuebla.edu.mx','$2a$10$a2o5urmXIwbStZiGKNgUwe.5q0FyYBQMNLnqKDpWfVK9qJJ8dIcCu','admin',NULL,1,'2026-07-11 23:36:26',NULL,NULL),(4,'Juan','Perez','Lopez','2003-05-10','juan.perez@alumno.utpuebla.edu.mx','$2a$10$6OlR5IOAkF1X2K.Q/dcf7OKfeyfdWdoeOAQY53HyzVUGNmCgrk4AC','estudiante',NULL,1,'2026-07-12 07:38:16',NULL,NULL),(5,'Ana','Garcia','Torres','2002-03-15','ana.garcia@alumno.utpuebla.edu.mx','$2a$10$V9MwTX6ESuza710xWhXRf..Sp7P/GNu.sZvnIV0vXwDLgBPWp0WdO','asesor',NULL,1,'2026-07-13 15:41:22',NULL,NULL),(6,'Juan','Perez','Lopez','2004-02-15','ana.ramirez@alumno.utpuebla.edu.mx','$2a$10$ODK5TjTTJphXNT7HtTgyxOYVm6Ii.qsTWqSgf13wvhx1QuTGPwUUS','estudiante','/uploads/6-1783994643873.png',1,'2026-07-13 16:19:55',NULL,NULL),(7,'Sofia','Hernandez','Torres','2004-09-22','sofia.hernandez@alumno.utpuebla.edu.mx','$2a$10$thCtSvLw0wd9BYHqANKWBuwaVpjQr6hhYF3QOHrznuvo4n6/F.e8y','estudiante',NULL,1,'2026-07-15 02:18:58',NULL,NULL),(9,'jose','suarez','arrollo','2000-01-05','utp0149898@alumno.utpuebla.edu.mx','$2a$10$fQzqgp2BXs1NzonnER5c0.k1ICkjXy5mExZKUMHQreq8cQkPTKxcW','estudiante','/uploads/9-1784836280257.png',1,'2026-07-21 20:44:05',NULL,NULL),(10,'pablo','leandro','paredes','2000-06-06','utp0159796@alumno.utpuebla.edu.mx','$2a$10$iHD5rbQOuo88mP3DqQihZekt5lDd.mgqKAgh8osXh1DZeDjHS8YIS','asesor',NULL,1,'2026-07-22 06:48:10',NULL,NULL),(11,'cobie moises','torreblanca','rodriguez','2005-03-25','utp0216446@alumno.utpuebla.edu.mx','$2a$10$HhqVroGZnOLoC9xJAfGSUO6V2raG9w2ECI/Dxm6HX32/CLLnrcKAC','estudiante',NULL,1,'2026-07-24 18:40:24',NULL,NULL);
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-07-25 10:06:57
