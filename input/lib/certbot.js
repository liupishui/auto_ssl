async function certbot(command){
    // command 从https://freessl.cn/acme-deploy 页面内域名管理列表每个域名的详情里获取 例如 certbot certonly --manual -d www.qk6080.com  --server https://acme.freessl.cn/v2/DV90/directory/5012af8ul16u3do2n5km
    let child_process = require('child_process');
    let certbotBinPath = `C:/Program Files/Certbot/bin`;
    try{
        // certbot certonly --manual -d so4.icu --server https://acme.freessl.cn/v2/DV90/directory/5012af8ul16u3do2n5km --force-renewal
        let rst = child_process.execSync(`${command} --force-renewal`,{cwd:certbotBinPath,encoding:'utf-8'});
        // console.log(rst);
        // let rst1 = `Successfully received certificate.
        // Certificate is saved at: C:\Certbot\live\so4.icu\fullchain.pem
        // Key is saved at:         C:\Certbot\live\so4.icu\privkey.pem
        // This certificate expires on 2024-07-29.
        // These files will be updated when the certificate renews.`;
        let fullchainPath = /Certificate is saved at:([\s\S]*)fullchain\.pem/igm.exec(rst);

        //let fullchainPath = /Certificate is saved at:([\s\S]*)fullchain\.pem/gm.exec(rst1);
        console.log(fullchainPath);
        if(fullchainPath){
            return fullchainPath[1].trim();
        }else{
            return false;
        }
    }catch(e){
        console.log(e);
        return false;
    }
    // certbot certonly --manual -d www.qk6080.com  --server https://acme.freessl.cn/v2/DV90/directory/5012af8ul16u3do2n5km
}
module.exports = certbot;