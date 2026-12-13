const {test} = require('node:test')
const assert = require('node:assert/strict')
const createServer = require('../server.cjs')

test('Serve the SkyWars game and health check', async t => {
  const server = createServer()
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  const get = (url, method = 'GET') => fetch('http://127.0.0.1:' + server.address().port + url, {method})
  assert.equal(await (await get('/healthz')).text(), 'ok\n')
  const page = await (await get('/')).text()
  assert.match(page, /<title>SkyWars<\/title>/)
  for (const [, src] of page.matchAll(/<script src="([^"]+)"/g)) {
    const response = await get('/' + src + '?v=1')
    assert.equal(response.status, 200)
    assert.match(response.headers.get('content-type'), /javascript/)
  }
  for (const src of ['/assets/sky.png','/assets/pickups/collect-burst/collect-burst.png']) {
    const image = await get(src, 'HEAD')
    assert.equal(image.headers.get('content-type'), 'image/png')
    assert.ok(Number(image.headers.get('content-length')) > 0)
  }
  assert.equal((await get('/server.cjs')).status, 404)
  assert.equal((await get('/', 'POST')).status, 405)
})
