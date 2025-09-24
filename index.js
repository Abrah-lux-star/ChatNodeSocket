var express = require('express');
var socket = require('socket.io');

var app = express();
var server = app.listen(4000, function(){
    console.log('Servidor corriendo en http://localhost:4000');
});

app.use(express.static('public'));
var io = socket(server);

// Lista de usuarios conectados
let usuariosConectados = {};

io.on('connection', function(socket){
    console.log('Nueva conexión: ' + socket.id);

    // ✅ Usuario ingresa
    socket.on('usuario-ingresa', function(nombre){
        if(nombre){
            socket.username = nombre;
            usuariosConectados[socket.id] = nombre;

            // Avisar en el chat
            io.emit('chat', { usuario: "🟢 Sistema", mensaje: nombre + " se unió al chat" });
        }
        io.emit('usuarios-conectados', Object.values(usuariosConectados));
    });

    // ✅ Usuario envía mensaje
    socket.on('chat', function(data){
        io.sockets.emit('chat', data);
    });

    // ✅ Usuario está escribiendo
    socket.on('typing', function(data){
        socket.broadcast.emit('typing', data);
    });

    // ✅ Usuario se desconecta
    socket.on('disconnect', function(){
        if(socket.username){
            io.emit('chat', { usuario: "🔴 Sistema", mensaje: socket.username + " salió del chat" });
            delete usuariosConectados[socket.id];
            io.emit('usuarios-conectados', Object.values(usuariosConectados));
        }
    });
});
