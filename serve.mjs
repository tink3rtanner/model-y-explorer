import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
createServer((req, res) => {
  if (!['/', '/model-y.html'].includes(req.url)) {
    res.writeHead(404).end()
    return
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.end(readFileSync('model-y.html'))
}).listen(4176, '127.0.0.1', () => console.log('http://127.0.0.1:4176'))
