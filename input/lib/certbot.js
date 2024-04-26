async function certbot(command){
    // command 从https://freessl.cn/acme-deploy 页面内域名管理列表每个域名的详情里获取 例如 certbot certonly --manual -d www.qk6080.com  --server https://acme.freessl.cn/v2/DV90/directory/5012af8ul16u3do2n5km
    let child_process = require('child_process');
    let certbotBinPath = `C:/Program Files/Certbot/bin`;
    try{
        //
        let rst = child_process.execSync(`${command} --force-renewal`,{cwd:certbotBinPath,encoding:'utf-8'});
        // console.log(rst);
        return true;
    }catch(e){
        // console.log(e.stderr.toString());
        return false;
    }
    // certbot certonly --manual -d www.qk6080.com  --server https://acme.freessl.cn/v2/DV90/directory/5012af8ul16u3do2n5km
}
module.exports = certbot;