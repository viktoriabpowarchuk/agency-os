const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'src/data/db.json');
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

// Desarquivar todos os clientes que têm um squad atribuído
Object.keys(db.clientSquads).forEach(clientId => {
  if (db.clientStatuses[clientId]) {
    db.clientStatuses[clientId].isArchived = false;
  }
});

fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
console.log('Clientes desarquivados com sucesso.');
