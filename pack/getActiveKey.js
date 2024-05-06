//获取激活秘钥
let mac = `fc:aa:14:7d:03:57`;
let crypto = require('crypto');
const fs = require('fs');
//读取私钥
let privateKey = fs.readFileSync('private.pem');
//用私钥加密mac地址
const encryptedData = crypto.privateEncrypt({
    key:privateKey,
    passphrase:""
},Buffer.from(mac));
let activeKey = encryptedData.toString('base64');
console.log(activeKey);