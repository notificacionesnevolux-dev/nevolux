-- ============================================
-- NEVOLUX - Examenes y banco de preguntas (contenido real proporcionado)
-- Materias: 1=Calculo, 2=Programacion, 3=Bases de Datos, 4=Fundamentos de Redes
-- ============================================

DELETE FROM preguntas WHERE examen_id IN (SELECT id FROM examenes WHERE materia_id IN (1,2,3,4));
DELETE FROM examenes WHERE materia_id IN (1,2,3,4);

INSERT INTO examenes (materia_id, duracion_minutos, num_preguntas, puntaje_minimo_aprobatorio) VALUES
(1, 10, 25, 80),
(2, 10, 25, 80),
(3, 10, 25, 80),
(4, 10, 25, 80);

SET @ex_calculo = (SELECT id FROM examenes WHERE materia_id = 1 ORDER BY id DESC LIMIT 1);
SET @ex_prog    = (SELECT id FROM examenes WHERE materia_id = 2 ORDER BY id DESC LIMIT 1);
SET @ex_bd      = (SELECT id FROM examenes WHERE materia_id = 3 ORDER BY id DESC LIMIT 1);
SET @ex_redes   = (SELECT id FROM examenes WHERE materia_id = 4 ORDER BY id DESC LIMIT 1);

-- ============================================
-- CALCULO (25 preguntas)
-- ============================================
INSERT INTO preguntas (examen_id, texto, opcion_a, opcion_b, opcion_c, opcion_d, respuesta_correcta) VALUES
(@ex_calculo, '¿Qué estudia el cálculo?', 'Los idiomas', 'Los cambios y las variaciones de las funciones', 'La historia', 'Ninguna de las anteriores', 'B'),
(@ex_calculo, '¿Qué es una función?', 'Una operación matemática que relaciona dos conjuntos', 'Un número primo', 'Un tipo de ecuación sin variables', 'Ninguna de las anteriores', 'A'),
(@ex_calculo, '¿Qué representa la variable independiente?', 'El resultado de la función', 'La variable que se elige libremente, generalmente x', 'Una constante', 'Ninguna de las anteriores', 'B'),
(@ex_calculo, '¿Qué representa la variable dependiente?', 'La variable que depende de x, generalmente y', 'Un número fijo', 'Un exponente', 'Ninguna de las anteriores', 'A'),
(@ex_calculo, '¿Qué es un límite?', 'El valor al que se aproxima una función cuando la variable se acerca a un punto', 'El resultado de una suma', 'Un número negativo', 'Ninguna de las anteriores', 'A'),
(@ex_calculo, '¿Qué significa que una función sea continua?', 'Que tiene interrupciones', 'Que puede dibujarse sin levantar el lápiz', 'Que siempre es creciente', 'Ninguna de las anteriores', 'B'),
(@ex_calculo, '¿Qué es una derivada?', 'La pendiente de la recta tangente a una función en un punto', 'Una multiplicación', 'Una división', 'Ninguna de las anteriores', 'A'),
(@ex_calculo, '¿Qué representa la pendiente de una recta?', 'La rapidez con la que cambia una función', 'El área de una figura', 'El volumen de un sólido', 'Ninguna de las anteriores', 'A'),
(@ex_calculo, '¿Cuál es la derivada de una constante?', '1', 'La misma constante', '0', 'Ninguna de las anteriores', 'C'),
(@ex_calculo, '¿Cuál es la derivada de x?', '0', '1', 'x', 'Ninguna de las anteriores', 'B'),
(@ex_calculo, '¿Qué regla se utiliza para derivar x^n?', 'Regla del producto', 'Regla de la potencia', 'Regla del cociente', 'Ninguna de las anteriores', 'B'),
(@ex_calculo, '¿Qué es una integral?', 'Una operación que permite calcular áreas y acumulaciones', 'Una multiplicación', 'Una raíz cuadrada', 'Ninguna de las anteriores', 'A'),
(@ex_calculo, '¿Cómo se llama la integral sin límites de integración?', 'Integral definida', 'Integral impropia', 'Integral indefinida', 'Ninguna de las anteriores', 'C'),
(@ex_calculo, '¿Qué representa una integral definida?', 'El área bajo una curva entre dos puntos', 'La pendiente de una recta', 'El valor máximo de una función', 'Ninguna de las anteriores', 'A'),
(@ex_calculo, '¿Qué símbolo representa una integral?', 'Σ', '∫', '√', 'Ninguna de las anteriores', 'B'),
(@ex_calculo, '¿Qué símbolo representa una derivada?', 'd/dx', '%', 'π', 'Ninguna de las anteriores', 'A'),
(@ex_calculo, '¿Qué es un punto crítico?', 'Un punto donde la derivada es cero o no existe', 'Un punto donde la función vale cero', 'Un punto donde la función siempre aumenta', 'Ninguna de las anteriores', 'A'),
(@ex_calculo, '¿Para qué se utiliza la derivada en la vida real?', 'Para analizar velocidades, cambios y optimización', 'Solo para resolver sumas', 'Para convertir unidades', 'Ninguna de las anteriores', 'A'),
(@ex_calculo, '¿Qué es una antiderivada?', 'La operación inversa de derivar', 'Una derivada de segundo orden', 'Una multiplicación', 'Ninguna de las anteriores', 'A'),
(@ex_calculo, '¿Cuál es la derivada de x^2?', '2x', 'x', '2', 'Ninguna de las anteriores', 'A'),
(@ex_calculo, '¿Qué significa optimizar una función?', 'Encontrar sus valores máximos o mínimos', 'Multiplicarla por dos', 'Dividirla entre cero', 'Ninguna de las anteriores', 'A'),
(@ex_calculo, '¿Qué representa la segunda derivada?', 'La razón de cambio de la derivada y la concavidad de la función', 'El área bajo la curva', 'El dominio de la función', 'Ninguna de las anteriores', 'A'),
(@ex_calculo, '¿Qué es una recta tangente?', 'Una recta que toca la curva en un punto y tiene la misma pendiente', 'Una recta paralela al eje x', 'Una recta vertical', 'Ninguna de las anteriores', 'A'),
(@ex_calculo, '¿Qué se obtiene al integrar una función velocidad respecto al tiempo?', 'La aceleración', 'La distancia o desplazamiento', 'La masa', 'Ninguna de las anteriores', 'B'),
(@ex_calculo, '¿Cuál es uno de los principales usos del cálculo?', 'Resolver problemas de movimiento, áreas, volúmenes y optimización', 'Traducir idiomas', 'Diseñar páginas web', 'Ninguna de las anteriores', 'A');

-- ============================================
-- PROGRAMACION (25 preguntas)
-- ============================================
INSERT INTO preguntas (examen_id, texto, opcion_a, opcion_b, opcion_c, opcion_d, respuesta_correcta) VALUES
(@ex_prog, '¿Qué es un algoritmo?', 'Conjunto de pasos para resolver un problema', 'Un programa antivirus', 'Un sistema operativo', 'Ninguna de las anteriores', 'A'),
(@ex_prog, '¿Qué es una variable?', 'Un monitor', 'Espacio donde se almacena información', 'Una impresora', 'Ninguna de las anteriores', 'B'),
(@ex_prog, '¿Cuál es un tipo de dato entero?', 'string', 'int', 'bool', 'Ninguna de las anteriores', 'B'),
(@ex_prog, '¿Qué almacena un dato de tipo booleano?', 'Números decimales', 'Texto', 'Verdadero o falso', 'Ninguna de las anteriores', 'C'),
(@ex_prog, '¿Qué estructura permite tomar decisiones?', 'input', 'if', 'print', 'Ninguna de las anteriores', 'B'),
(@ex_prog, '¿Qué ciclo repite instrucciones mientras una condición sea verdadera?', 'if', 'break', 'while', 'Ninguna de las anteriores', 'C'),
(@ex_prog, '¿Qué ciclo se utiliza cuando se conoce el número de repeticiones?', 'for', 'return', 'switch', 'Ninguna de las anteriores', 'A'),
(@ex_prog, '¿Qué hace la función print() en Python?', 'Muestra información en pantalla', 'Borra datos', 'Guarda archivos', 'Ninguna de las anteriores', 'A'),
(@ex_prog, '¿Qué hace la función input()?', 'Cierra el programa', 'Imprime documentos', 'Solicita datos al usuario', 'Ninguna de las anteriores', 'C'),
(@ex_prog, '¿Cuál es el operador de suma?', '%', '+', '*', 'Ninguna de las anteriores', 'B'),
(@ex_prog, '¿Qué operador compara igualdad?', '==', '=', '+=', 'Ninguna de las anteriores', 'A'),
(@ex_prog, '¿Qué hace un comentario en el código?', 'Ejecuta instrucciones', 'Explica el código sin ejecutarse', 'Borra variables', 'Ninguna de las anteriores', 'B'),
(@ex_prog, '¿Cómo inicia un comentario en Python?', '//', '#', '<!-', 'Ninguna de las anteriores', 'B'),
(@ex_prog, '¿Qué es una función?', 'Una variable', 'Bloque de código reutilizable', 'Un operador', 'Ninguna de las anteriores', 'B'),
(@ex_prog, '¿Qué palabra devuelve un valor en una función?', 'print', 'break', 'return', 'Ninguna de las anteriores', 'C'),
(@ex_prog, '¿Qué estructura almacena varios elementos en Python?', 'Lista', 'Booleano', 'Entero', 'Ninguna de las anteriores', 'A'),
(@ex_prog, '¿Qué hace el operador %?', 'Multiplica números', 'Obtiene el residuo de una división', 'Compara valores', 'Ninguna de las anteriores', 'B'),
(@ex_prog, '¿Cuál es un lenguaje de programación?', 'Python', 'Windows', 'Excel', 'Ninguna de las anteriores', 'A'),
(@ex_prog, '¿Qué significa IDE?', 'Internet Data Exchange', 'Internal Development Engine', 'Entorno de Desarrollo Integrado', 'Ninguna de las anteriores', 'C'),
(@ex_prog, '¿Qué estructura permite ejecutar diferentes opciones?', 'print', 'input', 'if-elif-else', 'Ninguna de las anteriores', 'C'),
(@ex_prog, '¿Qué hace break?', 'Termina un ciclo', 'Imprime texto', 'Reinicia el programa', 'Ninguna de las anteriores', 'A'),
(@ex_prog, '¿Qué hace continue?', 'Finaliza el programa', 'Elimina variables', 'Salta a la siguiente iteración', 'Ninguna de las anteriores', 'C'),
(@ex_prog, '¿Qué es un error de sintaxis?', 'Un error en la escritura del código', 'Un error de hardware', 'Un error de red', 'Ninguna de las anteriores', 'A'),
(@ex_prog, '¿Qué estructura almacena datos en pares clave-valor?', 'Tupla', 'Lista', 'Diccionario', 'Ninguna de las anteriores', 'C'),
(@ex_prog, '¿Cuál es el objetivo principal de programar?', 'Resolver problemas mediante instrucciones para una computadora', 'Mejorar la velocidad de Internet', 'Aumentar la memoria RAM', 'Ninguna de las anteriores', 'A');

-- ============================================
-- BASE DE DATOS (25 preguntas)
-- ============================================
INSERT INTO preguntas (examen_id, texto, opcion_a, opcion_b, opcion_c, opcion_d, respuesta_correcta) VALUES
(@ex_bd, '¿Qué es una base de datos?', 'Un programa para editar imágenes', 'Un conjunto organizado de datos almacenados electrónicamente', 'Un sistema operativo', 'Ninguna de las anteriores', 'B'),
(@ex_bd, '¿Qué es un Sistema Gestor de Bases de Datos (SGBD)?', 'Un programa que administra bases de datos', 'Un antivirus', 'Un navegador web', 'Ninguna de las anteriores', 'A'),
(@ex_bd, '¿Cuál de los siguientes es un SGBD?', 'Microsoft Word', 'MySQL', 'Paint', 'Ninguna de las anteriores', 'B'),
(@ex_bd, '¿Qué es una tabla en una base de datos?', 'Un conjunto de registros organizados en filas y columnas', 'Una imagen', 'Un archivo de audio', 'Ninguna de las anteriores', 'A'),
(@ex_bd, '¿Qué es un registro?', 'Una fila de una tabla', 'Una columna de una tabla', 'Un índice', 'Ninguna de las anteriores', 'A'),
(@ex_bd, '¿Qué es un campo?', 'Una columna de una tabla que almacena un tipo de dato', 'Un programa', 'Una carpeta', 'Ninguna de las anteriores', 'A'),
(@ex_bd, '¿Qué es una clave primaria (Primary Key)?', 'Un campo que identifica de forma única cada registro', 'Un campo repetido', 'Una contraseña del sistema', 'Ninguna de las anteriores', 'A'),
(@ex_bd, '¿Qué es una clave foránea (Foreign Key)?', 'Un campo que relaciona dos tablas', 'Una contraseña', 'Un índice', 'Ninguna de las anteriores', 'A'),
(@ex_bd, '¿Qué lenguaje se utiliza para consultar bases de datos relacionales?', 'HTML', 'SQL', 'CSS', 'Ninguna de las anteriores', 'B'),
(@ex_bd, '¿Qué significa SQL?', 'Structured Query Language', 'Simple Query Line', 'System Question Language', 'Ninguna de las anteriores', 'A'),
(@ex_bd, '¿Qué comando SQL se utiliza para consultar datos?', 'SELECT', 'DELETE', 'INSERT', 'Ninguna de las anteriores', 'A'),
(@ex_bd, '¿Qué comando SQL se utiliza para agregar registros?', 'UPDATE', 'INSERT', 'DROP', 'Ninguna de las anteriores', 'B'),
(@ex_bd, '¿Qué comando SQL se utiliza para modificar registros?', 'UPDATE', 'CREATE', 'SELECT', 'Ninguna de las anteriores', 'A'),
(@ex_bd, '¿Qué comando SQL se utiliza para eliminar registros?', 'DELETE', 'ALTER', 'INSERT', 'Ninguna de las anteriores', 'A'),
(@ex_bd, '¿Qué comando SQL crea una tabla nueva?', 'CREATE TABLE', 'SELECT', 'UPDATE', 'Ninguna de las anteriores', 'A'),
(@ex_bd, '¿Qué comando SQL elimina una tabla?', 'DROP TABLE', 'INSERT', 'WHERE', 'Ninguna de las anteriores', 'A'),
(@ex_bd, '¿Qué cláusula SQL se utiliza para filtrar registros?', 'GROUP BY', 'WHERE', 'ORDER BY', 'Ninguna de las anteriores', 'B'),
(@ex_bd, '¿Qué cláusula SQL se utiliza para ordenar los resultados?', 'ORDER BY', 'WHERE', 'HAVING', 'Ninguna de las anteriores', 'A'),
(@ex_bd, '¿Qué es una relación uno a muchos (1:N)?', 'Un registro de una tabla puede relacionarse con varios registros de otra tabla', 'Un registro solo puede relacionarse consigo mismo', 'Todas las tablas tienen un solo registro', 'Ninguna de las anteriores', 'A'),
(@ex_bd, '¿Qué es la normalización?', 'Un proceso para organizar los datos y evitar redundancia', 'Un método para eliminar la base de datos', 'Un tipo de respaldo', 'Ninguna de las anteriores', 'A'),
(@ex_bd, '¿Cuál es el objetivo principal de una base de datos?', 'Organizar, almacenar y facilitar el acceso a la información', 'Crear imágenes', 'Reproducir videos', 'Ninguna de las anteriores', 'A'),
(@ex_bd, '¿Qué tipo de dato se utiliza para almacenar texto?', 'VARCHAR', 'INT', 'DATE', 'Ninguna de las anteriores', 'A'),
(@ex_bd, '¿Qué tipo de dato se utiliza para almacenar números enteros?', 'CHAR', 'INT', 'BOOLEAN', 'Ninguna de las anteriores', 'B'),
(@ex_bd, '¿Qué tipo de dato se utiliza para almacenar fechas?', 'DATE', 'FLOAT', 'VARCHAR', 'Ninguna de las anteriores', 'A'),
(@ex_bd, '¿Cuál es una ventaja de utilizar bases de datos?', 'Permiten almacenar, organizar y recuperar información de manera eficiente', 'Solo sirven para escribir documentos', 'Únicamente almacenan imágenes', 'Ninguna de las anteriores', 'A');

-- ============================================
-- FUNDAMENTOS DE REDES (25 preguntas)
-- ============================================
INSERT INTO preguntas (examen_id, texto, opcion_a, opcion_b, opcion_c, opcion_d, respuesta_correcta) VALUES
(@ex_redes, '¿Qué es una red informática?', 'Un programa para editar documentos', 'Un conjunto de computadoras conectadas para compartir información', 'Un dispositivo de almacenamiento', 'Ninguna de las anteriores', 'B'),
(@ex_redes, '¿Qué dispositivo conecta varias computadoras dentro de una red local?', 'Impresora', 'Monitor', 'Switch', 'Ninguna de las anteriores', 'C'),
(@ex_redes, '¿Qué significa LAN?', 'Long Access Network', 'Local Access Node', 'Local Area Network', 'Ninguna de las anteriores', 'C'),
(@ex_redes, '¿Qué significa WAN?', 'Wireless Area Network', 'World Access Network', 'Wide Area Network', 'Ninguna de las anteriores', 'C'),
(@ex_redes, '¿Cuál es el protocolo principal de Internet?', 'HDMI', 'TCP/IP', 'USB', 'Ninguna de las anteriores', 'B'),
(@ex_redes, '¿Qué dispositivo permite conectar una red a Internet?', 'Router', 'Teclado', 'Mouse', 'Ninguna de las anteriores', 'A'),
(@ex_redes, '¿Qué medio de transmisión utiliza luz?', 'Cable coaxial', 'Cable UTP', 'Fibra óptica', 'Ninguna de las anteriores', 'C'),
(@ex_redes, '¿Cuál es la función de una dirección IP?', 'Almacenar archivos', 'Imprimir documentos', 'Identificar un dispositivo en la red', 'Ninguna de las anteriores', 'C'),
(@ex_redes, '¿Qué significa DNS?', 'Digital Network Service', 'Data Name Server', 'Domain Name System', 'Ninguna de las anteriores', 'C'),
(@ex_redes, '¿Cuál es la función del DNS?', 'Aumentar la memoria RAM', 'Traducir nombres de dominio en direcciones IP', 'Crear páginas web', 'Ninguna de las anteriores', 'B'),
(@ex_redes, '¿Qué topología conecta todos los equipos a un dispositivo central?', 'Estrella', 'Bus', 'Anillo', 'Ninguna de las anteriores', 'A'),
(@ex_redes, '¿Qué cable es el más utilizado en redes LAN?', 'VGA', 'HDMI', 'UTP', 'Ninguna de las anteriores', 'C'),
(@ex_redes, '¿Qué significa Wi-Fi?', 'Tecnología de red inalámbrica', 'Cable de fibra óptica', 'Tipo de servidor', 'Ninguna de las anteriores', 'A'),
(@ex_redes, '¿Cuál es el puerto estándar para HTTP?', '21', '25', '80', 'Ninguna de las anteriores', 'C'),
(@ex_redes, '¿Qué protocolo se utiliza para navegar de forma segura?', 'HTTPS', 'FTP', 'SMTP', 'Ninguna de las anteriores', 'A'),
(@ex_redes, '¿Cuál es la función de un firewall?', 'Proteger la red de accesos no autorizados', 'Aumentar la velocidad del procesador', 'Imprimir documentos', 'Ninguna de las anteriores', 'A'),
(@ex_redes, '¿Qué protocolo se utiliza para enviar correos electrónicos?', 'FTP', 'HTTP', 'SMTP', 'Ninguna de las anteriores', 'C'),
(@ex_redes, '¿Qué protocolo se usa para recibir correos?', 'CSS', 'POP3', 'HTML', 'Ninguna de las anteriores', 'B'),
(@ex_redes, '¿Qué es una dirección MAC?', 'Un tipo de cable', 'Nombre de un servidor', 'Identificador físico de una tarjeta de red', 'Ninguna de las anteriores', 'C'),
(@ex_redes, '¿Qué capa del modelo OSI transmite bits?', 'Presentación', 'Aplicación', 'Física', 'Ninguna de las anteriores', 'C'),
(@ex_redes, '¿Cuántas capas tiene el modelo OSI?', '7', '10', '5', 'Ninguna de las anteriores', 'A'),
(@ex_redes, '¿Qué protocolo transfiere archivos?', 'SSH', 'HTTP', 'FTP', 'Ninguna de las anteriores', 'C'),
(@ex_redes, '¿Qué significa URL?', 'Universal Routing Link', 'Uniform Resource Locator', 'User Resource Line', 'Ninguna de las anteriores', 'B'),
(@ex_redes, '¿Qué función cumple una VPN?', 'Elimina virus del equipo', 'Aumenta la velocidad del procesador', 'Crea una conexión segura y cifrada a través de internet', 'Ninguna de las anteriores', 'C'),
(@ex_redes, '¿Qué protocolo asigna direcciones IP automáticamente en una red?', 'DHCP', 'FTP', 'SMTP', 'Ninguna de las anteriores', 'A');

-- ============================================
-- Verificacion final
-- ============================================
SELECT e.materia_id, m.nombre AS materia, e.id AS examen_id, COUNT(p.id) AS total_preguntas
FROM examenes e
JOIN materias m ON m.id = e.materia_id
LEFT JOIN preguntas p ON p.examen_id = e.id
WHERE e.materia_id IN (1,2,3,4)
GROUP BY e.id;