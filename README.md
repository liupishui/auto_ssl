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

[APPCMD文档说明](https://learn.microsoft.com/zh-cn/iis/get-started/getting-started-with-iis/getting-started-with-appcmdexe#how-to-use-appcmdexe)

[证书申请和certbot使用](https://www.cnblogs.com/wangmo/p/13029931.html)

[letsencrypt.org官网](https://letsencrypt.org/zh-cn/docs/)


### 说明

powershell 命令`Set-ExecutionPolicy RemoteSigned -Scope CurrentUser -Force` 将当前用户的执行策略设置为 RemoteSigned，这意味着您可以运行本地未签名的脚本，但是从 Internet 下载的脚本必须由受信任的出版者签名。同时，使用 -Scope 参数设置为 CurrentUser，确保此设置只影响当前用户。最后，-Force 参数用于强制执行更改，以便无需确认。

第一次使用需要手动执行命令`certbot certonly --manual -d www.qk6080.com  --server https://acme.freessl.cn/v2/DV90/directory/5012af8ul16u3do2n5km`;

certbot 申请通配符证书命令(第一次也需要手动执行)：

```bash
certbot.exe certonly -d "*.qk6080.com" --manual --preferred-challenges dns-01  --server https://acme-v02.api.letsencrypt.org/directory
```



IIS里证书第一次需要手动导入

部署证书和pem转pfx都用```C:\Certbot\live\domainname\fullchain.pem```防止因证书链不完整，浏览器小程序等提示风险网站

### todo

利用certbot命令自动下载

优化 pem_to_pfx.js

更新证书放到子进程去执行，否则会阻碍主进程，导致未响应

//证书更新后是否需要重启iis
//证书更新时间段放在晚上还是任意时间


改为Let's Encrypt申请免费证书，调通单域名证书和通配符证书

通配符证书pfx测试

## 查看安装证书的命令

1.powershell的方式

```powershell
Get-ChildItem -Path Cert:\LocalMachine\My | Format-List
```

2.cmd命令

```bash
certutil -store My
```


## powershell绑定ssl证书的示例

`
Import-Module WebAdministration
$siteName = "jiuyijituan"
$thumbprint = "3470fac97680e3731ad25ec612a97a5afc6ca088"
$bindingInfo = "*:443:qk60080.com"
$certStore = "My"

New-WebBinding -Name $siteName -Port 443 -Protocol https -HostHeader "qk60080.com" -SslFlags 1
$binding = Get-WebBinding -Name $siteName -Port 443 -Protocol https
$binding.AddSslCertificate($thumbprint, $certStore)

`

### certbot安装路径

C:/Program Files/Certbot