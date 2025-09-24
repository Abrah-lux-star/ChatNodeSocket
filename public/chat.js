var socket = io.connect('http://localhost:4000');
var persona = document.getElementById('persona');
var appChat = document.getElementById('app-chat');
var panelBienvenida = document.getElementById('panel-bienvenida');
var usuario = document.getElementById('usuario');
var mensaje = document.getElementById('mensaje');
var botonEnviar = document.getElementById('enviar');
var escribiendoMensaje = document.getElementById('escribiendo-mensaje');
var output = document.getElementById('output');
var listaUsuarios = document.getElementById('lista-usuarios');

// 🎨 Paleta de colores para usuarios (fondos)
const colores = [
    "#e6194b", "#3cb44b", "#685e18ff", "#4363d8",
    "#f58231", "#911eb4", "#46f0f0", "#f032e6",
    "#bcf60c", "#fabebe", "#008080", "#e6beff",
    "#9a6324", "#fffac8", "#800000", "#aaffc3",
    "#808000", "#ffd8b1", "#000075", "#808080"
];
let colorUsuarios = {};

// 🎵 Sonidos
function playSendSound() {
    try {
        var ctx = new (window.AudioContext || window.webkitAudioContext)();
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
        osc.connect(gain).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
        setTimeout(() => ctx.close(), 200);
    } catch (e) {}
}

function playReceiveSound() {
    try {
        var ctx = new (window.AudioContext || window.webkitAudioContext)();
        var osc1 = ctx.createOscillator();
        var gain1 = ctx.createGain();
        osc1.type = "sine";
        osc1.frequency.setValueAtTime(880, ctx.currentTime);
        gain1.gain.setValueAtTime(0.2, ctx.currentTime);
        gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        osc1.connect(gain1).connect(ctx.destination);
        osc1.start();
        osc1.stop(ctx.currentTime + 0.4);
        setTimeout(() => ctx.close(), 500);
    } catch (e) {}
}

// ✅ Enviar mensaje
botonEnviar.addEventListener('click', function(){
    if(mensaje.value){
        socket.emit('chat', {
            mensaje: mensaje.value,
            usuario: usuario.value
        });
        playSendSound();
    }
    mensaje.value = '';
});

// También enviar con Enter
mensaje.addEventListener('keydown', function(e){
    if(e.key === 'Enter'){
        botonEnviar.click();
    }
});

// ✅ Detectar typing
mensaje.addEventListener('input', function(){
    socket.emit('typing', {
        nombre: usuario.value,
        texto: mensaje.value
    });
});

// ✅ Mostrar mensajes
socket.on('chat', function(data){
    escribiendoMensaje.innerHTML = '';

    // Asignar color si no tiene
    if(!colorUsuarios[data.usuario] && !data.usuario.includes("Sistema")){
        let index = Object.keys(colorUsuarios).length % colores.length;
        colorUsuarios[data.usuario] = colores[index];
    }

    // Mensaje del sistema
    if(data.usuario.includes("Sistema")){
        output.innerHTML += `<p style="color:gray; text-align:center; font-style:italic; font-family:'Rockwell Condensed', sans-serif;"><em>${data.mensaje}</em></p>`;
    } else {
        let color = colorUsuarios[data.usuario];
        output.innerHTML += `
            <p style="background-color:${color}40; color:black; padding:8px 12px; border-radius:12px; max-width:70%; margin:6px auto; text-align:left; font-family:'Rockwell Condensed', sans-serif; font-size:16px;">
                <strong>${data.usuario}:</strong> ${data.mensaje}
            </p>`;
    }

    output.scrollTop = output.scrollHeight;
    playReceiveSound();
});

// ✅ Mostrar typing
socket.on('typing', function(data){
    if(data.texto && data.nombre !== usuario.value){
        escribiendoMensaje.innerHTML = '<p style="font-family:\'Rockwell Condensed\', sans-serif;"><em>' + data.nombre + ' está escribiendo...</em></p>';
    } else {
        escribiendoMensaje.innerHTML = '';
    }
});

// ✅ Ingresar al chat
function ingresarAlChat(){
    if(persona.value){
        panelBienvenida.style.display = "none";
        appChat.style.display = "block";
        var nombreDeUsuario = persona.value;
        usuario.value = nombreDeUsuario;
        usuario.readOnly = true;
        socket.emit('usuario-ingresa', nombreDeUsuario);
    }
}

// ✅ Lista de usuarios conectados
socket.on('usuarios-conectados', function(usuarios){
    listaUsuarios.innerHTML = '';
    usuarios.forEach(function(nombre){
        if(!colorUsuarios[nombre]){
            let index = Object.keys(colorUsuarios).length % colores.length;
            colorUsuarios[nombre] = colores[index];
        }
        var li = document.createElement('li');
        li.textContent = nombre;
        li.style.color = "black";
        li.style.backgroundColor = colorUsuarios[nombre] + "40";
        li.style.padding = "4px 8px";
        li.style.borderRadius = "8px";
        li.style.marginBottom = "4px";
        li.style.fontFamily = "'Rockwell Condensed', sans-serif";
        listaUsuarios.appendChild(li);
    });
});
