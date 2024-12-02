const {publicPem, privatePem} = require('../../config/key');
const forge = require('node-forge');


//加密
function Encrypt(plainText){
  const publicKey = forge.pki.publicKeyFromPem(publicPem);
  let cipherText = publicKey.encrypt(plainText, 'RSA-OAEP');
  cipherText = forge.util.encode64(cipherText);
  return cipherText;
}


//解密
function Decrypt(cipherText){
  const privateKey = forge.pki.privateKeyFromPem(privatePem);
  cipherText = forge.util.decode64(cipherText);
  let plainText = privateKey.decrypt(cipherText, 'RSA-OAEP');
  return plainText;
}



module.exports = {Encrypt, Decrypt};