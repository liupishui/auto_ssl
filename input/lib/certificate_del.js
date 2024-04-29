let getCertificateDel = function (hash = '') {
    // hash //使用者,根据证书哈希删除对应证书
    let certificateList = require('./certificateList.js');
    let certificateListArr = certificateList();
    //证书分类 certCat My|Root  默认My
    const { execSync } = require('child_process');
    try{
        certificateListArr.forEach((item,index)=>{
            if(item.hash == hash){
                execSync(`certutil -delstore My ${index}`, { windowsHide: true, encoding: 'buffer' });
            }
        })
    }catch(e){

    }
    return true;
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
module.exports = getCertificateDel
