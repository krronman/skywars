'use strict'
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')

// Load the small game bundle before accepting traffic. Only public files are routed.
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.json': 'application/json'
}
const routes = new Map()
function load(dir, prefix) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name)
    const url = prefix + '/' + entry.name
    if (entry.isDirectory()) load(file, url)
    else if (entry.isFile()) routes.set(url, {
      body: fs.readFileSync(file),
      type: types[path.extname(file)] || 'text/plain; charset=utf-8'
    })
  }
}
load(path.join(__dirname, 'public'), '')
if (!routes.has('/index.html')) throw new Error('Missing game entry point')
routes.set('/', routes.get('/index.html'))
routes.set('/healthz', {body: Buffer.from('ok\n'), type: 'text/plain'})

function createServer() {
  const server = http.createServer((req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, {Allow: 'GET, HEAD'}).end()
      return
    }
    const file = routes.get(req.url.split('?')[0])
    if (!file) return res.writeHead(404).end()
    res.writeHead(200, {
      'Content-Type': file.type,
      'Content-Length': file.body.length,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    })
    res.end(req.method === 'HEAD' ? undefined : file.body)
  })
  require("./rooms.cjs")(server)
  return server
}
module.exports = createServer
if (require.main === module) {
  const server = createServer()
  server.listen(Number(process.env.PORT || 10000), '0.0.0.0', () => {
    console.log('SkyWars listening on port ' + server.address().port)
  })
  process.on('SIGTERM', () => server.close())
}
