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

[letsencrypt命令使用文档](https://eff-certbot.readthedocs.io/en/latest/using.html#changing-the-acme-server)

[知乎吃灰的教程](https://zhuanlan.zhihu.com/p/354241539)

[一个比较好的certbot教程](https://www.digitalocean.com/community/tutorials/how-to-acquire-a-let-s-encrypt-certificate-using-dns-validation-with-acme-dns-certbot-on-ubuntu-18-04)
### 说明

powershell 命令`Set-ExecutionPolicy RemoteSigned -Scope CurrentUser -Force` 将当前用户的执行策略设置为 RemoteSigned，这意味着您可以运行本地未签名的脚本，但是从 Internet 下载的脚本必须由受信任的出版者签名。同时，使用 -Scope 参数设置为 CurrentUser，确保此设置只影响当前用户。最后，-Force 参数用于强制执行更改，以便无需确认。

第一次使用需要手动执行命令`certbot certonly --manual -d www.qk6080.com  --server https://acme.freessl.cn/v2/DV90/directory/5012af8ul16u3do2n5km`;

certbot 申请通配符证书命令(第一次也需要手动执行)： 通配符 dns-01  || cnname dns ||  http-01：在域名对应的 Web 服务器下放置一个 HTTP well-known URL 资源文件 || tls-sni-01：在域名对应的 Web 服务器下放置一个 HTTPS well-known URL 资源文件


```bash
certbot certonly -d *.qk6080.com --manual --preferred-challenges dns-01  --server https://acme-v02.api.letsencrypt.org/directory
```


#### 给子域名申请证书，必须先在域名管理面板添加 二级域名的DNS的CNAME解析

cname方式:(未走通，https://freessl.cn/可以通过cname添加)

certbot certonly -d test.so4.icu --manual --manual-auth-hook acme-dns-auth.py --preferred-challenges dns --debug-challenges --server https://acme-v02.api.letsencrypt.org/directory

在certbot目录的bin目录下新建文件"acme-dns-auth.py"内容为

```python
#!/usr/bin/env python3
import json
import os
import requests
import sys

### EDIT THESE: Configuration values ###

# URL to acme-dns instance
ACMEDNS_URL = "https://auth.acme-dns.io"
# Path for acme-dns credential storage
STORAGE_PATH = "/etc/letsencrypt/acmedns.json"
# Whitelist for address ranges to allow the updates from
# Example: ALLOW_FROM = ["192.168.10.0/24", "::1/128"]
ALLOW_FROM = []
# Force re-registration. Overwrites the already existing acme-dns accounts.
FORCE_REGISTER = False

###   DO NOT EDIT BELOW THIS POINT   ###
###         HERE BE DRAGONS          ###

DOMAIN = os.environ["CERTBOT_DOMAIN"]
if DOMAIN.startswith("*."):
    DOMAIN = DOMAIN[2:]
VALIDATION_DOMAIN = "_acme-challenge."+DOMAIN
VALIDATION_TOKEN = os.environ["CERTBOT_VALIDATION"]


class AcmeDnsClient(object):
    """
    Handles the communication with ACME-DNS API
    """

    def __init__(self, acmedns_url):
        self.acmedns_url = acmedns_url

    def register_account(self, allowfrom):
        """Registers a new ACME-DNS account"""

        if allowfrom:
            # Include whitelisted networks to the registration call
            reg_data = {"allowfrom": allowfrom}
            res = requests.post(self.acmedns_url+"/register",
                                data=json.dumps(reg_data))
        else:
            res = requests.post(self.acmedns_url+"/register")
        if res.status_code == 201:
            # The request was successful
            return res.json()
        else:
            # Encountered an error
            msg = ("Encountered an error while trying to register a new acme-dns "
                   "account. HTTP status {}, Response body: {}")
            print(msg.format(res.status_code, res.text))
            sys.exit(1)

    def update_txt_record(self, account, txt):
        """Updates the TXT challenge record to ACME-DNS subdomain."""
        update = {"subdomain": account['subdomain'], "txt": txt}
        headers = {"X-Api-User": account['username'],
                   "X-Api-Key": account['password'],
                   "Content-Type": "application/json"}
        res = requests.post(self.acmedns_url+"/update",
                            headers=headers,
                            data=json.dumps(update))
        if res.status_code == 200:
            # Successful update
            return
        else:
            msg = ("Encountered an error while trying to update TXT record in "
                   "acme-dns. \n"
                   "------- Request headers:\n{}\n"
                   "------- Request body:\n{}\n"
                   "------- Response HTTP status: {}\n"
                   "------- Response body: {}")
            s_headers = json.dumps(headers, indent=2, sort_keys=True)
            s_update = json.dumps(update, indent=2, sort_keys=True)
            s_body = json.dumps(res.json(), indent=2, sort_keys=True)
            print(msg.format(s_headers, s_update, res.status_code, s_body))
            sys.exit(1)

class Storage(object):
    def __init__(self, storagepath):
        self.storagepath = storagepath
        self._data = self.load()

    def load(self):
        """Reads the storage content from the disk to a dict structure"""
        data = dict()
        filedata = ""
        try:
            with open(self.storagepath, 'r') as fh:
                filedata = fh.read()
        except IOError as e:
            if os.path.isfile(self.storagepath):
                # Only error out if file exists, but cannot be read
                print("ERROR: Storage file exists but cannot be read")
                sys.exit(1)
        try:
            data = json.loads(filedata)
        except ValueError:
            if len(filedata) > 0:
                # Storage file is corrupted
                print("ERROR: Storage JSON is corrupted")
                sys.exit(1)
        return data

    def save(self):
        """Saves the storage content to disk"""
        serialized = json.dumps(self._data)
        try:
            with os.fdopen(os.open(self.storagepath,
                                   os.O_WRONLY | os.O_CREAT, 0o600), 'w') as fh:
                fh.truncate()
                fh.write(serialized)
        except IOError as e:
            print("ERROR: Could not write storage file.")
            sys.exit(1)

    def put(self, key, value):
        """Puts the configuration value to storage and sanitize it"""
        # If wildcard domain, remove the wildcard part as this will use the
        # same validation record name as the base domain
        if key.startswith("*."):
            key = key[2:]
        self._data[key] = value

    def fetch(self, key):
        """Gets configuration value from storage"""
        try:
            return self._data[key]
        except KeyError:
            return None

if __name__ == "__main__":
    # Init
    client = AcmeDnsClient(ACMEDNS_URL)
    storage = Storage(STORAGE_PATH)

    # Check if an account already exists in storage
    account = storage.fetch(DOMAIN)
    if FORCE_REGISTER or not account:
        # Create and save the new account
        account = client.register_account(ALLOW_FROM)
        storage.put(DOMAIN, account)
        storage.save()

        # Display the notification for the user to update the main zone
        msg = "Please add the following CNAME record to your main DNS zone:\n{}"
        cname = "{} CNAME {}.".format(VALIDATION_DOMAIN, account["fulldomain"])
        print(msg.format(cname))

    # Update the TXT record in acme-dns instance
    client.update_txt_record(account, VALIDATION_TOKEN)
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

## powershell重启web站点

[Restart-WebItem](https://learn.microsoft.com/zh-cn/powershell/module/webadministration/restart-webitem?view=windowsserver2022-ps&viewFallbackFrom=exchange-ps)

### certbot安装路径

C:/Program Files/Certbot

```
Successfully received certificate.
Certificate is saved at: C:\Certbot\live\so4.icu\fullchain.pem
Key is saved at:         C:\Certbot\live\so4.icu\privkey.pem
This certificate expires on 2024-07-29.
These files will be updated when the certificate renews.
```


-----BEGIN RSA PRIVATE KEY-----
MIIFbQIBAAKCAS4Ai9hL6EsTFEsceCz0qYMygHbPZAnn1TMK93g9Usu3qp6/1P6c
ftqmkT9xuGhnxadObxL3aUbvAzf1QOFvvLzS+LXp88nZRJGyLbx53Rmm5RZl0ykq
Mg6s/sX8YhZE2QeEbaIUqZFHM0kNrlWgp9NQ8gqFUsBR6xrqNXQb+6i/EOTVXuzH
ci8VKU4e49NkEroYyGQK1Fz5x663oLzZ5Iq7QNx3ocfZ/eWvuj1o0TJasDyJpzue
kNkwjD/qPU4FJiLN3nwfsiaFn0XT0f3Eg2KfcjOABf0X7uqvVzg3yf9w74N0dKzz
xUKYOO9r/qtXKsMVvpxa1EZoEutl5Roq/h+1+H2QQJm/bRed/3D1/Z1cYOLfsIUS
p7hwi+RZO1aMnLjjVrunUbPmO8N6rvmuvQIDAQABAoIBLRxupww9C02CcfDbDwlR
49grj8Hio7B8lru2xh0JzzdQ3GbFN3MxKFF6qTfZflO4zuEVZZkRc3HflC0TSKEC
cRBhCAZpYROoXaYf3lT+LKkCE0TJ50rTIggQn94fcfMALMQPgozxPR0nurDZtva4
J4p2aiHneSBIUhr5FuFlLyeTpvAMSwajnPVPbUdbyMpn7Lb9ZBhGKPvJsuu7O04A
CMkTc6mH7KByecIsebbEo8Hfou4vPLBnMqTBZFIcIL2+/4lZr7XYsWrLhAPfwn7K
n6uXxSU/OKhQ9C4sgfcKDGiiIWqhBmG73arcI4uKx8oiGidTLI6Tpl0TR5tDd0O0
YwEsKqUULuMCarUvhtzGdjZHjJhUI8f4Wv476NnpEeraC69pMiEXQMy1uZvjvPEC
gZcL67FN+LBKuJMtARRnTjM0ukYNfkfheUzPuhrUrO70cpxv7PLZAgO5mpJYaWTB
8O0VDOyZXxC+RfW+7pKF0UIK8GZgzzHV7Um8WZOuZ8BILdfjtD0jBBADzUuFLz0Z
/U2YsZjSZWKrbVMvZHvPYdpn/ER2UAD3rNyOk3jGcfQbnmWlXDdgledNa2sTBNJ+
dAn0BAhSA/rlAoGXC7s18YIs+lRdhndI41p5z7C52L0/et+1sLhKOcZHytIhaVtZ
7JpDCbALo493u0e3zxKHiMeeRRrZGAqJIg9r9d9IFf4LSyvrG8phVNvUJmrTgzOM
PO5Kmj+IUQNfHQaA70Hi2ZDuV3zMLQKuav8o+zTZuJRlWDipnTrgKJuL+xnDw3/N
SJVmtOQANHsUOMCntJF5Yheu+QKBlwGDphk2fwZu3ds4qOPajiyjgOST5wOgSf6V
MHVVpmEM8gxRuCOS2vBHz1FFyhPMzAEBjEiLR/AzqNzhJ2GyTEZhdU/U4gq/wr8X
Teg4q7c/g44cRivdhz9EY9R+RK+5epLr9HK9iEQodgmuJQAZ+Ql+hR/WV9keb0H5
P71NmmmrvFO+HBa71A8ElyxqT2bazKzfmkL42HUCgZcFF3uBWEvnVwjE3S9Aprtq
Hr17SiCsVz7H9iUZUGtGp8+ip+iu3gGsycEze4ivO6CW+ubiwil6uv1xBtmgc+sa
64+hJAOI3AYOqNd3+nXpOsKVFqGOrKqqqlqjNwBoW7NIpWMtpU8dn+gKvTgw7pC9
/6FkENyv3uAXgz9ZwLGQCg3C48yY7WeHqdJA9Q7A1zWzFNUHc1oZAoGXCfAgs+9L
LC394q1Rbi+8MlGsNqL2IfMd0wSS2BeNUTFKIQ3c0n36FMf/5zhSYxkkbPaH+iup
+qGBDnDxVrpkmv2G/ZD50tpGak9Snt1qiK3kRBA058D0G33H8ziaj94dQTs9hFva
nY9ZdVRpkGupgqpY2vT3XD00Ak4ZvxZIV6od9Zdg6nwKc20PKIIMCS3nwx9lnssq
WQ==
-----END RSA PRIVATE KEY-----

-----BEGIN RSA PUBLIC KEY-----
MIIBNwKCAS4Ai9hL6EsTFEsceCz0qYMygHbPZAnn1TMK93g9Usu3qp6/1P6cftqm
kT9xuGhnxadObxL3aUbvAzf1QOFvvLzS+LXp88nZRJGyLbx53Rmm5RZl0ykqMg6s
/sX8YhZE2QeEbaIUqZFHM0kNrlWgp9NQ8gqFUsBR6xrqNXQb+6i/EOTVXuzHci8V
KU4e49NkEroYyGQK1Fz5x663oLzZ5Iq7QNx3ocfZ/eWvuj1o0TJasDyJpzuekNkw
jD/qPU4FJiLN3nwfsiaFn0XT0f3Eg2KfcjOABf0X7uqvVzg3yf9w74N0dKzzxUKY
OO9r/qtXKsMVvpxa1EZoEutl5Roq/h+1+H2QQJm/bRed/3D1/Z1cYOLfsIUSp7hw
i+RZO1aMnLjjVrunUbPmO8N6rvmuvQIDAQAB
-----END RSA PUBLIC KEY-----

# 注意

```javascript
//执行权限开始，需要将此段代码拷贝到除了active.html外的每个html对应的js文件里面
(function(){
    //没有激活或者没有权限
    let hasRight = true;
    let crypto = nodeRequire('crypto');
    let publicKey = nodeRequire('fs').readFileSync(__dirname_app+'/app/jsc/key.pem','utf-8');
    let activeKey = DB.getItem('activeKey');
    let getMac = nodeRequire('getmac').default;
    let mac = getMac().toLowerCase();
    if(activeKey==null){
        hasRight = false;
    }else{
        //用公钥解密加密后的代码获取mac地址，判断mac地址是否正确
        let macActive = crypto.publicDecrypt(publicKey,Buffer.from(activeKey,'base64')).toString();
        if(mac!==macActive){
            hasRight = false;
        }
    }
    if (!hasRight) {
        window.location.href = __dirname_app + '/app/active.html';
    }
})()
//执行权限结束
```
