const mysql = require('mysql2/promise');
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'P4tr1x10@DB', 
  database: 'Registro',
});
module.exports = pool;
