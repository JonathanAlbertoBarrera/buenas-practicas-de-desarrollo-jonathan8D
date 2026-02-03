// ============================================
// SISTEMA DE REGISTRO DE USUARIOS
// ============================================

// BUENA PRACTICA: Se elimino codigo comentado que mostraba informacion de la base de datos como la version, puerto, usuario y su password

// Variables globales (accesibles desde toda la aplicación)
var registros = [];
var contador = 0;
// BUENA PRACTICA: SE ELIMINO API KEY, que estaba HARDCODEADA y expuesta en el repositorio de github
// BUENA PRACTICA: SE ELIMINO CONENCTION STRING ya que estaba harcodeada y exponia datos sensibles de la bd para poder conectarse

// BUENA PRACTICA: Configuración del sistema se quedo unicamente con lo necesario y que no expone datos sensibles como correo y contra del admin
const CONFIG = {
    maxRegistros: 1000
};

// BUENA PRACTICA: Console.logs eliminados ya que exponian informacion sensible, ademas de que no es bueno dejar console log, tal vez solo para depurar pero despues hay que borrarlos

// ============================================
// FUNCIONES DE CIFRADO
// ============================================
// BUENA PRACTICA: Cifrado de datos sensibles para protegerlos en tránsito y almacenamiento
const CLAVE_CIFRADO = "Cl4v3S3gur4_2026"; // aunque aqui estoy haciendo mala practica de harcode pero bueno jeje

// Función para cifrar datos sensibles
function cifrarDato(texto) {
    if (!texto) return "";
    
    // Convertir texto a Base64 y aplicar XOR con la clave
    let resultado = "";
    const textoBase64 = btoa(unescape(encodeURIComponent(texto)));
    
    for (let i = 0; i < textoBase64.length; i++) {
        const charCode = textoBase64.charCodeAt(i) ^ CLAVE_CIFRADO.charCodeAt(i % CLAVE_CIFRADO.length);
        resultado += String.fromCharCode(charCode);
    }
    
    // Convertir resultado a Base64 para seguridad en transmisión
    return btoa(resultado);
}

// Función para descifrar datos sensibles
function descifrarDato(textoCifrado) {
    if (!textoCifrado) return "";
    
    try {
        // Decodificar de Base64
        const textoIntermedio = atob(textoCifrado);
        let resultado = "";
        
        // Aplicar XOR inverso
        for (let i = 0; i < textoIntermedio.length; i++) {
            const charCode = textoIntermedio.charCodeAt(i) ^ CLAVE_CIFRADO.charCodeAt(i % CLAVE_CIFRADO.length);
            resultado += String.fromCharCode(charCode);
        }
        
        // Decodificar de Base64 y retornar texto original
        return decodeURIComponent(escape(atob(resultado)));
    } catch (error) {
        console.error("Error al descifrar:", error);
        return "[Error al descifrar]";
    }
}

/*
 BUENA PRÁCTICA:
 - Se llama a la funcion inicializar cuando el DOM esta listo
*/
document.addEventListener("DOMContentLoaded", () => {
    inicializar();
});

// Función principal de inicialización
function inicializar() {
    // BUENA PRACTICA: Console.logs eliminados no es bueno dejar console log, tal vez solo para depurar pero despues hay que borrarlos
    
    // Event listener para el formulario
    document.getElementById('registroForm').addEventListener('submit', function(e) {
        e.preventDefault();
        guardarRegistro();
    });
    
    // BUENA PRACTICA: Console.logs eliminados no es bueno dejar console log, tal vez solo para depurar pero despues hay que borrarlos
}

// Función para guardar un registro
// BUENAS PRACTICAS CONSOLE LOGS eliminados, faltaban trim() ya que solo se obtenia value. solo se validaba que nombre no estuviera vacio pero hay que validar todos los campos
//habia codigo comentado,  tampoco se aprovecho que se pueden validar datos con regex como el telefono
//al crear el objeto de nuevo registro se incluian cosas que ni se ocupan ni es seguro, como api key
function guardarRegistro() {
    const nombre = document.getElementById("nombre").value.trim();
    const apellido1 = document.getElementById("apellido1").value.trim();
    const apellido2 = document.getElementById("apellido2").value.trim();
    const telefono = document.getElementById("telefono").value.trim();
    const curp = document.getElementById("curp").value.trim();
    const email = document.getElementById("email").value.trim();

    // BUENA PRACTICA: Validar que todos los campos estén llenos (incluido apellido2)
    if (!nombre || !apellido1 || !apellido2 || !telefono || !curp || !email) {
        alert("Debes llenar todos los campos");
        return;
    }

    // BUENA PRACTICA: Validación de nombre - solo letras, espacios y acentos
    const nombreRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{2,50}$/;
    if (!nombreRegex.test(nombre)) {
        alert("El nombre debe contener solo letras y tener entre 2 y 50 caracteres");
        return;
    }

    // BUENA PRACTICA: Validación de apellidos - solo letras y espacios
    const apellidoRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{2,50}$/;
    if (!apellidoRegex.test(apellido1)) {
        alert("El primer apellido debe contener solo letras y tener entre 2 y 50 caracteres");
        return;
    }
    if (!apellidoRegex.test(apellido2)) {
        alert("El segundo apellido debe contener solo letras y tener entre 2 y 50 caracteres");
        return;
    }

    // BUENA PRACTICA: Validación de teléfono - exactamente 10 dígitos
    const telefonoRegex = /^[0-9]{10}$/;
    if (!telefonoRegex.test(telefono)) {
        alert("El teléfono debe contener solo números y tener 10 dígitos");
        return;
    }

    // BUENA PRACTICA: Validación de CURP - formato oficial mexicano (18 caracteres)
    // Formato: 4 letras + 6 números (fecha) + H/M (sexo) + 5 letras (estado) + 2 alfanuméricos (homoclave)
    const curpRegex = /^[A-Z]{4}[0-9]{6}[HM][A-Z]{5}[A-Z0-9]{2}$/;
    if (!curpRegex.test(curp.toUpperCase())) {
        alert("El CURP debe tener el formato correcto (18 caracteres)");
        return;
    }

    // BUENA PRACTICA: Validación de email - formato válido
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    if (!emailRegex.test(email)) {
        alert("El correo electrónico no tiene un formato válido");
        return;
    }

    // BUENA PRACTICA: Cifrar datos sensibles antes de almacenar
    // Esto protege la información en caso de inspección de memoria, network o almacenamiento
    const nuevoRegistro = {
        id: contador++,
        nombreCompleto: `${nombre} ${apellido1} ${apellido2}`,
        telefono: cifrarDato(telefono), // Cifrado de teléfono
        curp: cifrarDato(curp.toUpperCase()), // Cifrado de CURP
        email: cifrarDato(email.toLowerCase()), // Cifrado de email
        fechaRegistro: new Date().toISOString()
    };

    // BUENA PRACTICA DE SEGURIDAD: Los datos sensibles se cifran antes de almacenar
    // Esto evita que sean visibles en:
    // 1. Network tab del navegador
    // 2. Inspección de memoria/variables
    // 3. localStorage/sessionStorage si se implementa persistencia
    // NOTA: En producción usar HTTPS y cifrado del lado del servidor con algoritmos robustos
    registros.push(nuevoRegistro);
    agregarFilaTabla(nuevoRegistro);

    document.getElementById("registroForm").reset();
}

// BUENA PRACTICA: se eliminaron console logs, ademas se agrego a la tabla usando la funcion append child y no concatenado como si fuera string
// BUENA PRACTICA: Descifrar datos sensibles solo al momento de mostrar
function agregarFilaTabla(registro) {
    const tabla = document.getElementById("tablaRegistros");
    const fila = document.createElement("tr");

    // Descifrar datos sensibles para visualización
    fila.innerHTML = `
        <td>${registro.nombreCompleto}</td>
        <td>${descifrarDato(registro.telefono)}</td>
        <td>${descifrarDato(registro.curp)}</td>
        <td>${descifrarDato(registro.email)}</td>
    `;

    tabla.appendChild(fila);
}

// BUENA PRACTICA: se elimino funcion enviar a servidor ya que no se ocupaba en realidad ademas de que hace console logs de infor sensible

// BUENA PRACTICA: se elimino codigo comentado de funciones autenticar usuario y encriptacon vieja


// BUENA PRACTICA: se elimino funcion diagnostico sistema ya que no se ocupaba en realidad ademas de que hace console logs

//BUENA PRACTICA: se elimino codigo comentado de old registros y restaurar backup


// BUENA PRACTICA: Se elimino una funcion para eliminar registros que quedo comentada

//BUENA PRACTICA: Ultimos console logs eliminados ya que mostraban informacion sensible como version del sistema
