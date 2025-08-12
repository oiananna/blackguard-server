const express = require('express');
const bodyParser = require('body-parser');
const axios = require('axios');

const TELEGRAM_TOKEN = '8238731907:AAG_OtFZLIXR0h0ysZMGqfQRYUo1GUPrSOk';
const TELEGRAM_CHAT_ID = '6321861559';

const app = express();
app.use(bodyParser.json());

let command = null;
let dataReport = {};

app.get('/', (req, res) => {
  res.send(`
    <h1>BlackGuard Control Panel</h1>
    <button onclick="fetch('/setcmd?cmd=gps')">📍 GPS</button>
    <button onclick="fetch('/setcmd?cmd=cam')">📷 Kamera</button>
    <button onclick="fetch('/setcmd?cmd=ring')">🔔 Dering</button>
    <pre id="output"></pre>
    <script>
      setInterval(() => {
        fetch('/data').then(r => r.json()).then(d => {
          document.getElementById('output').textContent = JSON.stringify(d, null, 2);
        });
      }, 2000);
    </script>
  `);
});

app.get('/setcmd', (req, res) => {
  command = req.query.cmd;
  res.send(`Command set to ${command}`);
});

app.get('/getcmd', (req, res) => {
  res.json({ cmd: command });
  command = null;
});

app.post('/report', async (req, res) => {
  dataReport = req.body;
  res.send('OK');

  // Kirim laporan ke Telegram
  let message = `📢 Laporan BlackGuard:\n\n${JSON.stringify(dataReport, null, 2)}`;
  try {
    await axios.post(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
      chat_id: TELEGRAM_CHAT_ID,
      text: message
    });
  } catch (err) {
    console.error('Gagal kirim Telegram:', err.message);
  }
});

app.get('/data', (req, res) => {
  res.json(dataReport);
});

app.listen(3000, () => console.log('Server running on port 3000'));
