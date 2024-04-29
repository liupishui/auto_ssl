// const forge = require('node-forge');

// // 获取证书列表
// function getCertificateList() {
//   const pki = forge.pki;
//   const certificateList = [];

//   // 加载当前用户的证书存储
//   const certStore = forge.pki.createCaStore();

//   // 获取本地计算机中已导入的证书
//   certStore.listAllCertificates().forEach(cert => {
//     const certificate = pki.certificateFromPem(cert);
//     // 将证书信息添加到列表中
//     certificateList.push({
//       subject: certificate.subject.getField('CN').value,
//       issuer: certificate.issuer.getField('CN').value,
//       validFrom: certificate.validity.notBefore,
//       validTo: certificate.validity.notAfter,
//     });
//   });

//   return certificateList;
// }

// // 打印证书列表
// console.log(getCertificateList());
const { exec } = require('child_process');

// 执行 certutil 命令获取证书列表
process.env.CERTUTIL_NO_UI = '1';
exec('certutil -store My', {windowsHide:true}, (error, stdout, stderr) => {
  if (error) {
    console.error(`exec error: ${error}`);
    return;
  }
  // 解析 stdout 中的证书信息
  // 定义正则表达式匹配证书信息的模式
// const pattern = /================ ([\s\S]*)/gm;
// const pattern = /================ [\s\S]{2} (\d+) ================\s*序列号: ([\da-fA-F]+)\s*颁发者: ([^\n]+)\s* NotBefore: (.+)\s* NotAfter: (.+)\s*使用者: ([^\n]+)\s*([\s\S]*?)\s*通过了加密测试/g;
// const pattern = /================ [\s\S]{3} (\d+) ================\s*[\s\S]{5}:\s*([\da-fA-F]+)\s*[\s\S]{5}:\s*(.+)\s*NotBefore:\s*(.+)\s*NotAfter:\s+(.+)\s*[\s\S]{5}:\s*(.+)\s*([\s\S]*?)==/g;
// 使用正则表达式匹配字符串中的证书信息
// stdout.replace(pattern,(a,b)=>{
//     console.log(a,b);
// })
const pattern = /================ [\s\S]{3} \d+ ================/;
let split1 = stdout.split(pattern);
split1.shift(0);
let certificateListArr = [];
split1.forEach((item)=>{
    let certificateInfoEach = {};
    let pattern = /.*[\s\S]{5}:\s*([\da-fA-F]+)\s*[\s\S]{5}:\s*(.+)\s*NotBefore:\s*(.+)\s*NotAfter:\s+(.+)\s*[\s\S]{5}:\s*(.+)\s*([\s\S]*)/g
    let 
    console.log(item.matchAll(pattern));
})
console.log(split1);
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
});
