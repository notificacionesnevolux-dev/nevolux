-- ============================================
-- NEVOLUX - Examenes y banco de preguntas (respuestas aleatorias A/B/C/D)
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
(@ex_calculo, 'La derivada de una constante es', 'La misma constante', '1', 'Infinito', '0', 'D'),
(@ex_calculo, 'La derivada de x^2 es', '2', 'x^2', '2x', 'x', 'C'),
(@ex_calculo, 'El limite representa', 'La derivada de una funcion', 'Una constante', 'El area bajo la curva', 'El valor al que se aproxima una funcion', 'D'),
(@ex_calculo, 'La integral es la operacion inversa de', 'La suma', 'La multiplicacion', 'La derivada', 'La division', 'C'),
(@ex_calculo, 'Una funcion es continua en un punto si', 'Es una linea recta', 'Su derivada es cero', 'Tiene un maximo', 'No tiene saltos ni huecos en ese punto', 'D'),
(@ex_calculo, 'La pendiente de una recta tangente se obtiene con', 'La integral', 'La suma de Riemann', 'El limite al infinito', 'La derivada', 'D'),
(@ex_calculo, 'El area bajo una curva se calcula con', 'El limite', 'La derivada', 'La integral definida', 'La pendiente', 'C'),
(@ex_calculo, 'La derivada de sen(x) es', '-cos(x)', '-sen(x)', 'cos(x)', 'sen(x)', 'C'),
(@ex_calculo, 'La derivada de una suma de funciones es', 'La suma de las derivadas', 'La resta de las derivadas', 'El producto de las derivadas', 'Cero', 'A'),
(@ex_calculo, 'Un punto critico de una funcion es donde', 'La funcion cruza el eje Y', 'La funcion es constante', 'La derivada es cero o no existe', 'La funcion es negativa', 'C'),
(@ex_calculo, 'La segunda derivada se usa para determinar', 'El rango', 'El dominio', 'La continuidad', 'Concavidad de la funcion', 'D'),
(@ex_calculo, 'El limite de una funcion cuando x tiende a infinito describe', 'La integral definida', 'La derivada en cero', 'El valor minimo', 'El comportamiento de la funcion en valores muy grandes', 'D'),
(@ex_calculo, 'La regla de la cadena se usa para derivar', 'Matrices', 'Funciones constantes', 'Funciones compuestas', 'Numeros primos', 'C'),
(@ex_calculo, 'Una funcion creciente tiene derivada', 'Cero', 'Indefinida', 'Negativa', 'Positiva', 'D'),
(@ex_calculo, 'El teorema fundamental del calculo relaciona', 'Derivadas e integrales', 'Suma y resta', 'Probabilidad y estadistica', 'Matrices y vectores', 'A'),
(@ex_calculo, 'La derivada de e^x es', 'ln(x)', 'e^x', '1', 'x*e^x', 'B'),
(@ex_calculo, 'Un maximo local ocurre cuando la derivada pasa de', 'Negativa a positiva', 'Infinito a cero', 'Cero a cero', 'Positiva a negativa', 'D'),
(@ex_calculo, 'La integral indefinida siempre incluye', 'Un limite', 'Un exponente', 'Una constante de integracion', 'Una derivada', 'C'),
(@ex_calculo, 'La derivada de ln(x) es', 'e^x', 'ln(x)', 'x', '1/x', 'D'),
(@ex_calculo, 'El dominio de una funcion es', 'El conjunto de valores validos de entrada', 'El conjunto de valores de salida', 'La derivada de la funcion', 'El area bajo la curva', 'A'),
(@ex_calculo, 'Una asintota vertical ocurre cuando', 'La funcion tiende a infinito en un punto', 'La derivada es cero', 'La funcion es constante', 'La funcion es cero', 'A'),
(@ex_calculo, 'La derivada de una funcion constante multiplicada por x es', 'La constante', 'x al cuadrado', 'x', 'Cero', 'A'),
(@ex_calculo, 'El calculo diferencial estudia principalmente', 'Las areas', 'Las probabilidades', 'Los volumenes', 'Las tasas de cambio', 'D'),
(@ex_calculo, 'La notacion dy/dx representa', 'Un limite', 'Una suma', 'La derivada de y respecto a x', 'Una integral', 'C'),
(@ex_calculo, 'Una funcion par es simetrica respecto', 'Al origen', 'Al eje Y', 'Al eje X', 'A ninguno', 'B');

-- ============================================
-- PROGRAMACION (25 preguntas)
-- ============================================
INSERT INTO preguntas (examen_id, texto, opcion_a, opcion_b, opcion_c, opcion_d, respuesta_correcta) VALUES
(@ex_prog, 'Una variable sirve para', 'Ejecutar un ciclo', 'Compilar un programa', 'Almacenar un valor en memoria', 'Definir una clase', 'C'),
(@ex_prog, 'Un ciclo for se usa para', 'Importar librerias', 'Definir funciones', 'Declarar variables', 'Repetir instrucciones un numero determinado de veces', 'D'),
(@ex_prog, 'Una condicional if evalua', 'Un numero entero', 'Un arreglo', 'Una expresion booleana', 'Una cadena de texto', 'C'),
(@ex_prog, 'Un arreglo (array) almacena', 'Una clase', 'Un solo valor', 'Una coleccion de elementos', 'Una funcion', 'C'),
(@ex_prog, 'Una funcion en programacion es', 'Un bloque de codigo reutilizable', 'Una variable global', 'Un tipo de dato', 'Un error de sintaxis', 'A'),
(@ex_prog, 'El tipo de dato boolean puede tener valor', 'Solo texto', 'true o false', 'Solo cero', 'Cualquier numero', 'B'),
(@ex_prog, 'Un ciclo while se repite mientras', 'La condicion sea verdadera', 'Se declare una variable', 'El programa termine', 'La condicion sea falsa', 'A'),
(@ex_prog, 'Una funcion recursiva es aquella que', 'Se llama a si misma', 'Nunca termina', 'No recibe parametros', 'Solo existe en Python', 'A'),
(@ex_prog, 'El operador == se usa para', 'Asignar un valor', 'Declarar una variable', 'Comparar igualdad entre valores', 'Sumar dos numeros', 'C'),
(@ex_prog, 'Una clase en programacion orientada a objetos es', 'Una variable', 'Un ciclo', 'Un molde para crear objetos', 'Un operador', 'C'),
(@ex_prog, 'Un objeto es', 'Un tipo de dato primitivo', 'Un ciclo infinito', 'Un comentario', 'Una instancia de una clase', 'D'),
(@ex_prog, 'El termino API significa', 'Programa de Instalacion Automatica', 'Interfaz de Programacion de Aplicaciones', 'Archivo de Proceso Interno', 'Aplicacion de Instalacion Personal', 'B'),
(@ex_prog, 'Una pila (stack) sigue el orden', 'LIFO (ultimo en entrar, primero en salir)', 'Aleatorio', 'FIFO (primero en entrar, primero en salir)', 'Alfabetico', 'A'),
(@ex_prog, 'Una cola (queue) sigue el orden', 'LIFO (ultimo en entrar, primero en salir)', 'FIFO (primero en entrar, primero en salir)', 'Alfabetico', 'Aleatorio', 'B'),
(@ex_prog, 'El operador % en programacion representa', 'Una potencia', 'Un porcentaje', 'Una multiplicacion', 'El residuo de una division', 'D'),
(@ex_prog, 'Una variable global se puede acceder', 'Nunca', 'Solo dentro de una funcion', 'Desde cualquier parte del programa', 'Solo una vez', 'C'),
(@ex_prog, 'El termino debugging significa', 'Instalar una libreria', 'Compilar un programa', 'Encontrar y corregir errores en el codigo', 'Crear una base de datos', 'C'),
(@ex_prog, 'Un algoritmo es', 'Un error de sintaxis', 'Un tipo de variable', 'Un lenguaje de programacion', 'Una secuencia de pasos para resolver un problema', 'D'),
(@ex_prog, 'El paradigma orientado a objetos se basa en', 'Ciclos infinitos', 'Clases y objetos', 'Solo variables globales', 'Solo funciones', 'B'),
(@ex_prog, 'Una excepcion (exception) ocurre cuando', 'El programa compila correctamente', 'Hay un error en tiempo de ejecucion', 'Se termina el programa normalmente', 'Se declara una variable', 'B'),
(@ex_prog, 'El termino compilar significa', 'Borrar un archivo', 'Traducir codigo fuente a codigo ejecutable', 'Guardar un archivo', 'Ejecutar un programa', 'B'),
(@ex_prog, 'Un comentario en el codigo sirve para', 'Crear ciclos', 'Ejecutar codigo extra', 'Declarar variables', 'Documentar sin afectar la ejecucion', 'D'),
(@ex_prog, 'La complejidad O(n) describe un algoritmo', 'Que nunca termina', 'Con tiempo constante', 'Con tiempo de ejecucion lineal', 'Que siempre falla', 'C'),
(@ex_prog, 'Git se usa principalmente para', 'Crear bases de datos', 'Control de versiones de codigo', 'Disenar interfaces', 'Compilar programas', 'B'),
(@ex_prog, 'Una funcion que no retorna ningun valor se dice que retorna', 'Un numero', 'Un texto', 'Un arreglo', 'void o null', 'D');

-- ============================================
-- BASES DE DATOS (25 preguntas)
-- ============================================
INSERT INTO preguntas (examen_id, texto, opcion_a, opcion_b, opcion_c, opcion_d, respuesta_correcta) VALUES
(@ex_bd, 'SQL significa', 'Structured Question Language', 'Simple Query Logic', 'System Query Language', 'Structured Query Language', 'D'),
(@ex_bd, 'Una llave primaria (PRIMARY KEY) identifica', 'El nombre de la tabla', 'La base de datos completa', 'El tipo de dato de una columna', 'De forma unica cada registro de una tabla', 'D'),
(@ex_bd, 'El comando SELECT se usa para', 'Consultar datos de una tabla', 'Modificar la estructura de una tabla', 'Crear una base de datos', 'Eliminar una tabla', 'A'),
(@ex_bd, 'Una llave foranea (FOREIGN KEY) sirve para', 'Relacionar dos tablas entre si', 'Ordenar resultados', 'Crear indices', 'Eliminar duplicados', 'A'),
(@ex_bd, 'El comando INSERT se usa para', 'Modificar la estructura de una tabla', 'Agregar nuevos registros a una tabla', 'Eliminar una tabla', 'Consultar datos', 'B'),
(@ex_bd, 'El comando UPDATE se usa para', 'Modificar registros existentes', 'Consultar datos', 'Crear una tabla', 'Eliminar una base de datos', 'A'),
(@ex_bd, 'El comando DELETE se usa para', 'Eliminar registros de una tabla', 'Crear una tabla nueva', 'Modificar la estructura de una tabla', 'Consultar datos', 'A'),
(@ex_bd, 'Una relacion uno a muchos significa que', 'Dos tablas nunca se relacionan', 'Cada registro tiene un solo dato', 'Las tablas deben ser identicas', 'Un registro se relaciona con varios registros de otra tabla', 'D'),
(@ex_bd, 'La normalizacion de una base de datos busca', 'Eliminar todas las relaciones', 'Duplicar informacion', 'Aumentar el numero de tablas sin razon', 'Reducir la redundancia de datos', 'D'),
(@ex_bd, 'Un indice en una base de datos sirve para', 'Cambiar el tipo de dato', 'Acelerar las busquedas', 'Crear relaciones', 'Eliminar registros automaticamente', 'B'),
(@ex_bd, 'La clausula WHERE se usa para', 'Ordenar resultados', 'Unir tablas', 'Crear una tabla', 'Filtrar registros segun una condicion', 'D'),
(@ex_bd, 'La clausula ORDER BY se usa para', 'Crear indices', 'Eliminar duplicados', 'Ordenar los resultados de una consulta', 'Filtrar registros', 'C'),
(@ex_bd, 'Un JOIN se usa para', 'Eliminar una tabla', 'Modificar un registro', 'Combinar datos de dos o mas tablas', 'Crear una base de datos', 'C'),
(@ex_bd, 'El tipo de dato VARCHAR almacena', 'Texto de longitud variable', 'Solo numeros enteros', 'Solo valores booleanos', 'Solo fechas', 'A'),
(@ex_bd, 'Una transaccion en base de datos garantiza', 'Que no existan llaves primarias', 'Que un conjunto de operaciones se ejecute completamente o no se ejecute', 'Que las tablas se dupliquen', 'Que los datos se eliminen automaticamente', 'B'),
(@ex_bd, 'El comando CREATE TABLE se usa para', 'Eliminar registros', 'Consultar datos', 'Definir una nueva tabla', 'Modificar un registro existente', 'C'),
(@ex_bd, 'Una base de datos relacional organiza los datos en', 'Documentos JSON unicamente', 'Archivos de texto plano', 'Tablas con filas y columnas', 'Imagenes', 'C'),
(@ex_bd, 'El atributo AUTO_INCREMENT sirve para', 'Definir el nombre de una tabla', 'Eliminar registros duplicados', 'Cifrar una columna', 'Generar automaticamente un valor numerico consecutivo', 'D'),
(@ex_bd, 'La clausula GROUP BY se usa para', 'Agrupar filas que comparten un valor', 'Crear una llave foranea', 'Ordenar resultados alfabeticamente', 'Eliminar una tabla', 'A'),
(@ex_bd, 'Un backup de base de datos sirve para', 'Eliminar datos antiguos', 'Tener una copia de seguridad de los datos', 'Acelerar las consultas', 'Cambiar el motor de base de datos', 'B'),
(@ex_bd, 'El motor de base de datos MySQL es de tipo', 'Solo para archivos de texto', 'No relacional exclusivamente', 'Solo para imagenes', 'Relacional', 'D'),
(@ex_bd, 'La integridad referencial evita que', 'Se puedan crear tablas', 'Se puedan insertar datos', 'Se eliminen registros que estan relacionados con otra tabla sin control', 'Se puedan hacer consultas', 'C'),
(@ex_bd, 'El comando ALTER TABLE se usa para', 'Consultar registros', 'Crear un usuario', 'Modificar la estructura de una tabla existente', 'Eliminar una base de datos completa', 'C'),
(@ex_bd, 'Una consulta con COUNT() sirve para', 'Ordenar filas', 'Contar el numero de filas', 'Modificar filas', 'Eliminar filas', 'B'),
(@ex_bd, 'El termino CRUD se refiere a las operaciones', 'Copy, Read, Undo, Delete', 'Create, Read, Update, Delete', 'Copy, Run, Undo, Duplicate', 'Create, Run, Update, Duplicate', 'B');

-- ============================================
-- FUNDAMENTOS DE REDES (25 preguntas)
-- ============================================
INSERT INTO preguntas (examen_id, texto, opcion_a, opcion_b, opcion_c, opcion_d, respuesta_correcta) VALUES
(@ex_redes, 'Una direccion IP identifica', 'A un programa instalado', 'A una base de datos', 'A un archivo en el disco duro', 'A un dispositivo dentro de una red', 'D'),
(@ex_redes, 'El modelo OSI tiene', '5 capas', '3 capas', '10 capas', '7 capas', 'D'),
(@ex_redes, 'El protocolo TCP se caracteriza por ser', 'No confiable y sin conexion', 'Solo para correo electronico', 'Exclusivo de redes inalambricas', 'Orientado a conexion y confiable', 'D'),
(@ex_redes, 'El protocolo UDP se caracteriza por ser', 'No orientado a conexion y mas rapido pero menos confiable', 'Exclusivo de paginas web', 'Siempre confiable', 'Mas lento que TCP siempre', 'A'),
(@ex_redes, 'Un router sirve principalmente para', 'Ejecutar programas', 'Conectar y dirigir trafico entre diferentes redes', 'Crear paginas web', 'Almacenar archivos', 'B'),
(@ex_redes, 'Un switch opera principalmente en la capa', 'Fisica unicamente', 'De enlace de datos', 'De transporte', 'De aplicacion', 'B'),
(@ex_redes, 'El termino DNS significa', 'Sistema de Nombres de Dominio', 'Direccion de Nodo de Servidor', 'Sistema de Numeros Seriales', 'Datos de Nueva Sesion', 'A'),
(@ex_redes, 'El protocolo HTTP se utiliza para', 'Transferir paginas web', 'Traducir nombres de dominio', 'Enviar correos electronicos', 'Asignar direcciones IP', 'A'),
(@ex_redes, 'El protocolo HTTPS agrega a HTTP', 'Menor consumo de datos', 'Compatibilidad con impresoras', 'Cifrado y seguridad', 'Mayor velocidad unicamente', 'C'),
(@ex_redes, 'Una direccion IPv4 esta compuesta por', '8 letras', '2 numeros separados por coma', '4 octetos separados por puntos', '6 grupos hexadecimales', 'C'),
(@ex_redes, 'El termino LAN significa', 'Red de Area Nacional', 'Lenguaje de Aplicacion de Red', 'Red de Area Local', 'Red de Acceso Nulo', 'C'),
(@ex_redes, 'El termino WAN significa', 'Red de Area Nula', 'Red de Area Amplia', 'Red de Aplicacion Nacional', 'Word Area Network', 'B'),
(@ex_redes, 'El protocolo DHCP sirve para', 'Traducir nombres de dominio', 'Cifrar contrasenas', 'Enviar correos', 'Asignar direcciones IP automaticamente', 'D'),
(@ex_redes, 'Un firewall se usa para', 'Traducir direcciones IP', 'Almacenar paginas web', 'Filtrar y controlar el trafico de red por seguridad', 'Acelerar la conexion a internet', 'C'),
(@ex_redes, 'El puerto 80 se usa comunmente para', 'Trafico DNS', 'Trafico HTTP', 'Trafico FTP', 'Trafico de correo electronico', 'B'),
(@ex_redes, 'El puerto 443 se usa comunmente para', 'Trafico de impresoras', 'Trafico HTTPS', 'Trafico DHCP', 'Trafico DNS', 'B'),
(@ex_redes, 'Una VPN sirve para', 'Traducir paginas web', 'Almacenar archivos en la nube', 'Aumentar la velocidad del procesador', 'Crear una conexion segura y cifrada a traves de internet', 'D'),
(@ex_redes, 'El termino ancho de banda se refiere a', 'El tipo de cable usado', 'La distancia entre dos routers', 'La cantidad de datos que se pueden transferir en un tiempo dado', 'El numero de dispositivos conectados', 'C'),
(@ex_redes, 'Una topologia de red en estrella conecta todos los dispositivos a', 'Un punto central', 'Una sola linea', 'Ningun punto central', 'Cada dispositivo con todos los demas', 'A'),
(@ex_redes, 'El modelo TCP/IP tiene', '4 capas', '10 capas', '2 capas', '7 capas', 'A'),
(@ex_redes, 'Una direccion MAC identifica', 'Una pagina web', 'De forma unica una tarjeta de red', 'Un servidor DNS', 'Un puerto de red', 'B'),
(@ex_redes, 'El termino ping se usa para', 'Configurar un router', 'Crear una VPN', 'Instalar software', 'Verificar la conectividad entre dos dispositivos', 'D'),
(@ex_redes, 'Una red inalambrica utiliza principalmente el estandar', 'Ethernet exclusivamente', 'Bluetooth exclusivamente', 'USB', 'Wi-Fi (802.11)', 'D'),
(@ex_redes, 'El termino latencia se refiere a', 'La marca del router', 'El numero de dispositivos en la red', 'El tiempo que tarda un dato en viajar de un punto a otro', 'El tipo de cable usado', 'C'),
(@ex_redes, 'Un servidor proxy sirve para', 'Crear paginas web', 'Almacenar contrasenas', 'Instalar sistemas operativos', 'Actuar como intermediario entre un cliente y otro servidor', 'D');

-- ============================================
-- Verificacion final
-- ============================================
SELECT e.materia_id, m.nombre AS materia, e.id AS examen_id, COUNT(p.id) AS total_preguntas
FROM examenes e
JOIN materias m ON m.id = e.materia_id
LEFT JOIN preguntas p ON p.examen_id = e.id
WHERE e.materia_id IN (1,2,3,4)
GROUP BY e.id;