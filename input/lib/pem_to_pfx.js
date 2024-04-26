async function exchange(pemCertPath='',pemKeyPath='',pfxPath='') {
    const fs = require('fs');
    let child_process = require("child_process");

    // // PEM 格式的证书和私钥文件路径
    // const pemCertPath = 'certificate.pem';
    // const pemKeyPath = 'privateKey.pem';

    // PFX 格式的输出文件路径
    // const pfxPath = 'certificate.pfx';

    // 读取 PEM 格式的证书和私钥内容
    const certPem = fs.readFileSync(pemCertPath);
    const keyPem = fs.readFileSync(pemKeyPath);
    let getExtraResourcesPath = require('./getExtraResourcesPath.js');
    let opensslPath = `${getExtraResourcesPath()}/OpenSSL/bin/`;
    try{
        let convertScript = `openssl pkcs12 -export -out c:/16.pfx -in C:/Certbot/live/www.qk6080.com/cert.pem -inkey C:/Certbot/live/www.qk6080.com/privkey.pem -password pass:123456`
        console.log(opensslPath);
        let rst = child_process.execSync(convertScript,{cwd:opensslPath});
        console.log(99999,rst);
    }catch(e){
        console.log(e)
    }
}
// console.log(`PFX file created at: ${pfxPath}`);
module.exports = exchange

// pkcs12 -export -out D:\home\sckq.pfx -in C:\Certbot\live\scsty.cn\fullchain.pem -inkey D:\home\privkey.pem -nodes
