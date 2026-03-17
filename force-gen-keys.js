const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const rootDir = 'C:\\Users\\Asus\\OneDrive\\Desktop\\NNPTUD-C3';
const privatePath = path.join(rootDir, 'private.pem');
const publicPath = path.join(rootDir, 'public.pem');

const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
});

fs.writeFileSync(privatePath, privateKey);
fs.writeFileSync(publicPath, publicKey);

console.log('Keys written to:');
console.log(privatePath);
console.log(publicPath);
if (fs.existsSync(privatePath)) {
    console.log('Verification: private.pem exists.');
}
if (fs.existsSync(publicPath)) {
    console.log('Verification: public.pem exists.');
}
