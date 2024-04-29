let getCertificateList = function (certCat = 'My') {
    //证书分类 certCat My|Root  默认My
    const { execSync } = require('child_process');

    // 执行 certutil 命令获取证书列表
    // process.env.CERTUTIL_NO_UI = '1';
    let stdout = execSync(`certutil -store ${certCat}`, { windowsHide: true, encoding: 'buffer' });
    // 另一个获取证书列表的命令(在powershell里执行) Get-ChildItem -Path Cert:\LocalMachine\My | Format-List

    // 解析 stdout 中的证书信息
    // 定义正则表达式匹配证书信息的模式
    // const pattern = /================ ([\s\S]*)/gm;
    // const pattern = /================ [\s\S]{2} (\d+) ================\s*序列号: ([\da-fA-F]+)\s*颁发者: ([^\n]+)\s* NotBefore: (.+)\s* NotAfter: (.+)\s*使用者: ([^\n]+)\s*([\s\S]*?)\s*通过了加密测试/g;
    // const pattern = /================ [\s\S]{3} (\d+) ================\s*[\s\S]{5}:\s*([\da-fA-F]+)\s*[\s\S]{5}:\s*(.+)\s*NotBefore:\s*(.+)\s*NotAfter:\s+(.+)\s*[\s\S]{5}:\s*(.+)\s*([\s\S]*?)==/g;
    // 使用正则表达式匹配字符串中的证书信息
    // stdout.replace(pattern,(a,b)=>{
    //     console.log(a,b);
    // })
    let iconv = require('iconv-lite');
    let chardet = require('chardet');
    // console.log(chardet.detect(stdout));
    stdout = iconv.decode(stdout, chardet.detect(stdout));
    const pattern = /================ 证书 \d+ ================/;
    let split1 = stdout.split(pattern);
    split1.shift(0);
    let certificateListArr = [];
    split1.forEach((item) => {
        let certificateInfoEach = {};
        let pattern = /.*[\s\S]{5}:\s*([\da-fA-F]+)\s*[\s\S]{5}:\s*(.+)\s*NotBefore:\s*(.+)\s*NotAfter:\s+(.+)\s*[\s\S]{5}:\s*(.+)\s*([\s\S]*)/g
        // let matchRst = pattern.exec(partt)
        let matchRst = Array.from(item.matchAll(pattern));
        if (matchRst.length > 0) {
            certificateInfoEach.serial = matchRst[0][1]; //序列号
            certificateInfoEach.issuer = matchRst[0][2]; //颁发者
            certificateInfoEach.validFrom = matchRst[0][3];//有效期开始
            certificateInfoEach.validTo = matchRst[0][4];//有效期结束
            certificateInfoEach.subject = matchRst[0][5];//使用者
            certificateInfoEach.extraInfo = matchRst[0][6];//额外信息

        }
        let patternHash = /\(sha1\): (.*)\r\n/gm.exec(certificateInfoEach.extraInfo);
        certificateInfoEach.hash = patternHash == null ? null : patternHash[1];//证书哈希
        let patternKeyContainer = /密钥容器 = (.*)\r\n/gm.exec(certificateInfoEach.extraInfo);
        certificateInfoEach.KeyContainer = patternKeyContainer == null ? null : patternKeyContainer[1];//密钥容器
        let patternOnlyContainerName = /唯一容器名称:\s+(.*)\r\n/gm.exec(certificateInfoEach.extraInfo);
        certificateInfoEach.onlyContainerName = patternOnlyContainerName == null ? null : patternOnlyContainerName[1];//唯一容器
        let patternProvideParam = /提供程序 = (.*)\r\n/gm.exec(certificateInfoEach.extraInfo);
        certificateInfoEach.provideParam = patternProvideParam == null ? null : patternProvideParam[1];//提供程序
        certificateListArr.push(certificateInfoEach);
    })
    return certificateListArr;
    // console.log(split1);
    // let match;
    // while ((match = pattern.exec(stdout)) !== null) {
    //   const [, index, serial, issuer, validFrom, validTo, subject, extraInfo] = match;
    //   console.log(`证书 ${index}:`);
    //   console.log(`序列号: ${serial}`);
    //   console.log(`颁发者: ${issuer}`);
    //   console.log(`有效期: ${validFrom} - ${validTo}`);
    //   console.log(`使用者: ${subject}`);
    //   console.log(`额外信息: ${extraInfo.trim()}`);
    //   console.log('---');
    // }
}
module.exports = getCertificateList
