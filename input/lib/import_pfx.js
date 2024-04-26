async function import_pfx(pfx_path){
    // pfx_path c:\\test.pfx
    let child_process = require("child_process");
    try{
        let importPfxScript = `$Pwd = ConvertTo-SecureString -String "123456" -Force -AsPlainText
        Import-PfxCertificate -FilePath "${pfx_path}" -CertStoreLocation Cert:\\LocalMachine\\My -Password $Pwd`
        child_process.spawnSync('powershell',['-Command', importPfxScript],{encoding:'utf-8'});
        return true;
    }catch(e){
        return Promise.reject(e);
    }

}
module.exports = import_pfx