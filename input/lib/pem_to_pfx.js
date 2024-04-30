async function pem_to_pfx(pemCertPath='',pemKeyPath='',pfxPath='') {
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
        let convertScript = `openssl pkcs12 -export -out ${pfxPath} -in ${pemCertPath} -inkey ${pemKeyPath} -password pass:123456`
        console.log(opensslPath);
        let rst = child_process.execSync(convertScript,{cwd:opensslPath});
        return true;
    }catch(e){
        console.log(e)
        return false;
    }
}
// console.log(`PFX file created at: ${pfxPath}`);
pem_to_pfx('C:/Certbot/archive/qk6080.com-0001/fullchain5.pem','C:/Certbot/archive/qk6080.com-0001/privkey5.pem','C:/Certbot/archive/qk6080.com-0001/pro.pfx');
// module.exports = pem_to_pfx

// pkcs12 -export -out D:\home\sckq.pfx -in C:\Certbot\live\scsty.cn\fullchain.pem -inkey D:\home\privkey.pem -nodes
