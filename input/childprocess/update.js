let rst = {isUpdate : false};
process.on('message',async args => {
    let certbot = require('../lib/certbot.js');
    if(await certbot(args.command)){
        // pem转pfx
      let pem_to_pfx = require('../lib/pem_to_pfx.js');
      if (await pem_to_pfx(`C:/Certbot/live/${args.name}/cert.pem`,`C:/Certbot/live/${args.name}/privkey.pem`,`C:/Certbot/live/${args.name}/pro.pfx`)) {
        // 证书导入
        let import_pfx = require('../lib/import_pfx.js');
        if(await import_pfx(`C:/Certbot/live/${args.name}/pro.pfx`)){
            rst.isUpdate = true;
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
    process.send(JSON.stringify(rst));
    setTimeout(() => {
        process.exit(1);
    }, 100);
});
process.on('unhandledRejection', (err) => {
    console.error(`工作进程 ${process.pid} 发生未处理的异常:`, err);
    process.send(JSON.stringify(rst));
    setTimeout(() => {
        process.exit(1);
    }, 100);
});
