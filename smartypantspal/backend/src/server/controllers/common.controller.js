var articleModule = require('../modules/article.module');
const {publicPem, privatePem} = require('../../config/key');
const forge = require('node-forge');


//加密
function Encrypt(plainText){
  const publicKey = forge.pki.publicKeyFromPem(publicPem);
  let cipherText = publicKey.encrypt(plainText, 'RSAES-PKCS1-V1_5');
  cipherText = forge.util.encode64(cipherText);
  return cipherText;
}


//解密
function Decrypt(cipherText){
  const privateKey = forge.pki.privateKeyFromPem(privatePem);
  cipherText = forge.util.decode64(cipherText);
  let plainText = privateKey.decrypt(cipherText, 'RSAES-PKCS1-V1_5');
  return plainText;
}



module.exports = {Encrypt, Decrypt};