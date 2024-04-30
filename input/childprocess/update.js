let rst = { isUpdate: false };
process.on('message', async args => {
    let certbot = require('../lib/certbot.js');
    if (await certbot(args.command)) {
        // pem转pfx
        let pem_to_pfx = require('../lib/pem_to_pfx.js');
        if (await pem_to_pfx(`C:/Certbot/live/${args.name}/cert.pem`, `C:/Certbot/live/${args.name}/privkey.pem`, `C:/Certbot/live/${args.name}/pro.pfx`)) {
            //获取原有证书
            let certificateList = require('../lib/certificateList.js');
            let certificateListArr = certificateList();
            // 证书导入
            let import_pfx = require('../lib/import_pfx.js');
            if (await import_pfx(`C:/Certbot/live/${args.name}/pro.pfx`)) {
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
                    //重启iis
                    let { execSync } = require('child_process');
                    execSync('iisreset')
                    rst.isUpdate = true;
                } catch (e) {
                    rst.isUpdate = false;
                }
            };
        }
        process.send(rst);
        setTimeout(() => {
            process.exit(0);
        }, 100);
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
