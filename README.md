# ssl证书自动部署安装

### 用到的工具

1.sll证书申请 https://freessl.cn/ (申请证书)

2.certbot 下载 https://github.com/certbot/certbot/releases (下载证书)

### 实现功能

1.到期自动下载证书 (certbot)

2.自动导入新证书 (powershell)


### 参考文档

[Windows系统下使用免费证书](https://www.jianshu.com/p/651112293633)

[ACME v2证书自动化快速入门](https://blog.freessl.cn/acme-quick-start/)

[Powershell导入PFX证书](https://blog.csdn.net/softstand/article/details/128705820)

### 说明

powershell 命令`Set-ExecutionPolicy RemoteSigned -Scope CurrentUser -Force` 将当前用户的执行策略设置为 RemoteSigned，这意味着您可以运行本地未签名的脚本，但是从 Internet 下载的脚本必须由受信任的出版者签名。同时，使用 -Scope 参数设置为 CurrentUser，确保此设置只影响当前用户。最后，-Force 参数用于强制执行更改，以便无需确认。

第一次使用需要手动执行命令`certbot certonly --manual -d www.qk6080.com  --server https://acme.freessl.cn/v2/DV90/directory/5012af8ul16u3do2n5km`;

### todo

利用certbot命令自动下载

优化 pem_to_pfx.js

更新证书放到子进程去执行，否则会阻碍主进程，导致未响应
