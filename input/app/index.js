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
    if (false) { //禁用激活
        //if (!hasRight) {
            window.location.href = __dirname_app + '/app/active.html';
    }
})()
//执行权限结束
let electronRemote = window.nodeRequire('@electron/remote');
let ipcRenderer = window.nodeRequire('electron').ipcRenderer;

let app = new Vue({
    el:"#appId",
    data() {
        return {
            domainList:[
                // {
                //     name:'www.qk6080.com',
                //     command:'certbot certonly --manual -d www.qk6080.com  --server https://acme.freessl.cn/v2/DV90/directory/5012af8ul16u3do2n5km',
                //     isUpdateInProgress:false,
                //     lastUpdateTime:0
                // },
            ],
            commandTemp:'',
        }
    },
    mounted() {
        let data = DB.getItem('data');
        if (data != null) {
            this.domainList = JSON.parse(data);
        }
        ipcRenderer.on('updateRst',(event,args)=>{
            // console.log(args)
            console.log(args)
            this.domainList.forEach((item, index)=>{
                if(item.name == args.name){
                    this.$data.domainList[index].isUpdateInProgress = false;
                    if(args.isUpdate==true){
                        this.$data.domainList[index].lastUpdateTime = new Date().getTime();
                    }
                }
            })
        })
        setInterval(() => {
            this.domainList.forEach((item,index)=>{
                if (this.$data.domainList[index].isUpdateInProgress == true) {
                    return;
                }
                if(new Date().getTime() - item.lastUpdateTime > 7*24*60*60*1000){
                    //7天更新一次,90天到期提前更新
                    if (new Date().getHours()<4 && new Date().getHours()>=0) {
                        //凌晨1到3点自动更新
                        this.update(index);
                    }
                }
            })
        }, 60*60*1000);
    },
    computed:{
        updateStatus:function(){
            return (item) =>{
                return item.isUpdateInProgress ? '证书更新中':'更新证书'
            }
        },
        ExpiryDate:function(){
            return (item)=>{
                let rstStr='';
                if (item.lastUpdateTime==0) {
                    rstStr = '证书未初始化';
                }else{
                    rstStr = '有效期至:' + new Date(new Date(item.lastUpdateTime).getTime() + 90*24*60*60*1000).toLocaleDateString();
                }
                return rstStr;
            }
        }
    },
    methods: {
        delCommand(index){
            this.$data.domainList.splice(index,1);
        },
        addCommand(){
            if(this.commandTemp==''){
                alert('请输入证书更新命令,获取地址 https://freessl.cn/acme-deploy');
                return;
            }
            // let commandName = this.commandTemp.matchAll(/-d (.*) --server/g);
            var paramArr = this.commandTemp.split('--server')[0].split(' ');
            // let commandNameArr = Array.from(commandName);
            let commondTemp = {};

            try{
                let commandName = paramArr.filter(item=>{
                    return item.indexOf('.')!==-1;
                })[0].trim();  
                commondTemp.name = commandName;
                commondTemp.command = this.commandTemp;
                commondTemp.lastUpdateTime = 0;
                let hasDomain = this.domainList.filter(item=>{
                    return item.name == commandName;
                }).length > 0;
                if (!hasDomain) {
                    this.$data.domainList.push(commondTemp);
                }else{
                    alert('域名已存在，请勿重复添加');
                }
            }catch(e){
                alert('命令格式不正确，请认真检查');
            }
        },
        update(index,isClick = false){
            //更新单个证书
            if(this.$data.domainList[index].isUpdateInProgress){
                // alert(this.$data.domainList[index].isUpdateInProgress);
                if (isClick==true) {
                    alert('正在更新中，请稍后');
                }
                return;
            }
            this.$data.domainList[index].isUpdateInProgress = true;
            ipcRenderer.send('updatePfx',this.$data.domainList[index]);
        },
        openLink(link){
            electronRemote.shell.openExternal(link)
        }
    },
    watch:{
        'domainList':{
            handler:(newData,oldData)=>{
                // console.log(JSON.stringify(newData),JSON.stringify(oldData));
                let dataSave = JSON.parse(JSON.stringify(newData));
                dataSave = dataSave.map(item=>{
                    item.isUpdateInProgress = false;
                    return item;
                })
                DB.setItem('data',JSON.stringify(dataSave));
            },
            deep:true
        }
    }
})