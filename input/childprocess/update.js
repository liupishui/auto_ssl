let rst = { isUpdate: false };
process.on('message', async args => {
    let certbot = require('../lib/certbot.js');
    let fullchainPath = await certbot(args.command);
    if (fullchainPath) {
        // pem转pfx
        let pem_to_pfx = require('../lib/pem_to_pfx.js');
        let path = require('path');
        // console.log(path.normalize(str));
        if (await pem_to_pfx(path.normalize(`${fullchainPath}/fullchain.pem`), path.normalize(`${fullchainPath}/privkey.pem`), path.normalize(`${fullchainPath}/pro.pfx`))) {
            //获取原有证书
            let certificateList = require('../lib/certificateList.js');
            let certificateListArr = certificateList();
            // 证书导入
            let import_pfx = require('../lib/import_pfx.js');
            if (await import_pfx(path.normalize(`${fullchainPath}/pro.pfx`))) {
                rst.isUpdate = true;
                //因为有的服务器不需要或者没有启用iis服务器，所有证书绑定是否成功都默认证书更新成功了。
                // 没有启用iis服务器执行证书绑定等其他命令失败，rst.isUpdate=false会导致证书不断下载更新
                try {
                    //导入成功后，将证书绑定到对应的iis站点
                    let certificateListArrLast = certificateList();
                    //找出args.name里最后导入的证书
                    let orgList = certificateListArr.filter(item => {
                        return item.subject == 'CN=' + args.name;
                    });
                    let newList = certificateListArrLast.filter(item => {
                        return item.subject == 'CN=' + args.name;
                    })
                    const differentItems = newList.filter(itemB => !orgList.find(itemA => itemA.hash === itemB.hash));
                    if (differentItems.length > 0) {
                        let ssl_iis_binding = require('../lib/ssl_iis_binding.js');
                        ssl_iis_binding(differentItems[0].subject, differentItems[0].hash);
                    }
                    //证书绑定到对应的iis站点结束
                    //导绑定到iis结束后，删除原有证书
                    for (let i = 0; i < certificateListArr.length; i++) {
                        if (certificateListArr[i].subject == 'CN=' + args.name) {
                            let certificate_del = require('../lib/certificate_del.js');
                            certificate_del(certificateListArr[i].hash);
                        }
                    }
                    //删除原有证书结束
                    // // 重启iis，改为重启单个web站点
                    // let { execSync } = require('child_process');
                    // execSync('iisreset')
                } catch (e) {
                   // rst.isUpdate = false;
                }
            };
        }
        process.send(rst);
        setTimeout(() => {
            process.exit(0);
        }, 100);
    }else{
        process.send(rst);
    };
});
// 添加错误处理
process.on('uncaughtException', (err) => {
    console.error(`工作进程 ${process.pid} 发生未捕获的异常:`, err);
    process.send(rst);
    setTimeout(() => {
        process.exit(1);
    }, 100);
});
process.on('unhandledRejection', (err) => {
    console.error(`工作进程 ${process.pid} 发生未处理的异常:`, err);
    process.send(rst);
    setTimeout(() => {
        process.exit(1);
    }, 100);
});
