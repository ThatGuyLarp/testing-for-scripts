const http = require('http');
const { endianness } = require('os');
const url = require('url');

const forgeCDN = `
<!DOCTYPE html>
<html lang="en">
<body>
    <a href="https://forge.com">Forge CDN</a>
</body>
</html>
`;

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;
  const method = req.method.toLowerCase();
  res.writeHead(200, { 'Content-Type': 'text/html' })
  res.end(forgeCDN);
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});