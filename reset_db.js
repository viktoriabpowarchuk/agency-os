const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'src/data/db.json');
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

// Desarquivar ABSOLUTAMENTE TUDO que não for churn
Object.keys(db.clientStatuses).forEach(clientId => {
  const status = db.clientStatuses[clientId];
  if (status.healthScore !== 'churn') {
    status.isArchived = false;
  }
});

fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
console.log('Reset global de arquivamento concluído.');
