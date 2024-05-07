let {spawnSync,execSync} = require('child_process');
let siteList = execSync('appcmd list sites',{cwd:'C:\\Windows\\System32\\inetsrv\\',encoding:'utf-8'}).split('\r\n');
//updateSiteSSL
getSiteNameList = function(certificateSubject){
    // certificateSubject，证书拥有者的格式为:CN=sitename.com
    // 根据证书描述里的证书拥有者和iis里的配置,推导出iis里的项目名(即iis里左侧列表的网站那列名字)siteName
    siteName = certificateSubject.split('=')[1];
    siteName = siteName.replace(/\./g,'\\.');
    let MatchSites = siteList.filter(item=>{
        let pattern = new RegExp(`,https\/\\*:443:${siteName},`,'g');
        return pattern.test(item);
    })
    return MatchSites.map(item=>{
        return /SITE "([\s\S]*)" /g.exec(item)[1]; 
    });
}
function ssl_iis_binding(certificateSubject,certificateHash){
    // 证书拥有者 certificateSubject, 证书哈希certificateHash
    // 将证书绑定到iis对应的站点上,根据证书信息和iis里已有信息，重新绑定ssl，需要siteName对应的站点已经配置过相同名字的ssl
    let siteNameList = getSiteNameList(certificateSubject);
    let isAllBinded = true;
    for(i=0;i<siteNameList.length;i++){
        // powershell绑定证书
        let commandScript = `Import-Module WebAdministration
        $siteName = "${siteNameList[i]}"
        $thumbprint = "${certificateHash}"
        $bindingInfo = "*:443:${certificateSubject.split('=')[1]}"
        $certStore = "My"
        $binding = Get-WebBinding -Name $siteName -Port 443 -Protocol https
        $binding.AddSslCertificate($thumbprint, $certStore)`
        try{
            spawnSync('powershell',['-Command', commandScript],{encoding:'utf-8'});
            //绑定结束重启该网站
            let commandScriptRestartSite = `Import-Module WebAdministration
            $siteName = "${siteNameList[i]}"
            
            # 停止指定名称的网站
            Stop-WebSite -Name $siteName
            
            # 等待一段时间，确保网站已经停止
            Start-Sleep -Seconds 2
            
            # 启动指定名称的网站
            Start-WebSite -Name $siteName
            `
            spawnSync('powershell',['-Command', commandScriptRestartSite],{encoding:'utf-8'});

        }catch(e){
            isAllBinded = false;
        }
    }
   return isAllBinded;
}
// console.log(getSiteNameList('CN=qk6080.com')[0]);
module.exports = ssl_iis_binding;