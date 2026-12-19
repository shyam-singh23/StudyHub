// Server-Sent Events (SSE) broadcaster for real-time database updates
const clients = new Set();

function sseHandler(req, res) {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  res.write(`data: ${JSON.stringify({ type: 'connected', timestamp: Date.now() })}\n\n`);
  clients.add(res);

  req.on('close', () => {
    clients.delete(res);
  });
}

function emitDbChange(entity, action = 'updated', payload = {}) {
  const event = JSON.stringify({
    type: 'db_change',
    entity,
    action,
    payload,
    timestamp: Date.now()
  });
  for (const client of clients) {
    client.write(`data: ${event}\n\n`);
  }
}

module.exports = {
  sseHandler,
  emitDbChange
};
