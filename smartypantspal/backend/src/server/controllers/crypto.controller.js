const forge = require('node-forge');
let {key, iv} = require('../../config/key');


key = forge.util.hexToBytes(key);
iv = forge.util.hexToBytes(iv);


// 加密
function Encrypt(plainText){
    try {
        var cipher = forge.cipher.createCipher('AES-CBC', key);
        cipher.start({iv: iv});
        cipher.update(forge.util.createBuffer(plainText));
        cipher.finish();
        var cipherText = cipher.output;
        cipherText = forge.util.encode64(cipherText.data);
        return cipherText;
    } catch (error) {
        console.log(error);
    }
    
}


//解密
function Decrypt(cipherText){
    try {
        cipherText = forge.util.createBuffer(forge.util.decode64(cipherText));
        var decipher = forge.cipher.createDecipher('AES-CBC', key);
        decipher.start({iv: iv});
        decipher.update(cipherText);
        decipher.finish(); 
        var plainText = decipher.output.data;
        return plainText;
    } catch (error) {
        console.log(error)
    }
    
}


module.exports = {Encrypt, Decrypt};