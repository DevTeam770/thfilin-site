const cron = require('node-cron');
const db = require('../db/connection');
const { sendToUsers } = require('./pushService');

async function sendDailyReminder() {
  const shluchim = db.prepare("SELECT id FROM users WHERE role = 'shaliach'").all();
  await sendToUsers(
    shluchim.map((s) => s.id),
    {
      title: 'תזכורת יומית',
      body: 'אל תשכח להניח תפילין גם היום!',
    }
  );
}

function startCronJobs() {
  cron.schedule('30 8 * * *', sendDailyReminder, { timezone: 'Asia/Jerusalem' });
}

module.exports = { startCronJobs, sendDailyReminder };
