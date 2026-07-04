function initSockets(io) {
  io.on('connection', (socket) => {
    console.log(`Browser connected: ${socket.id}`);
    socket.on('disconnect', () => console.log(`Browser disconnected: ${socket.id}`));
  });
}
module.exports = { initSockets };
