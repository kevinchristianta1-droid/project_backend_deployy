const admin = require('firebase-admin');
const serviceAccount = require('../serviceAccountKey.json');

console.log('Admin Loaded:', !!admin);
console.log('Credential Loaded:', !!admin.credential);
console.log('Service Account:', serviceAccount.project_id);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

module.exports = db;