let electronRemote = window.nodeRequire('@electron/remote');

let app = new Vue({
    el:"#appId",
    data() {
        return {
            domainList:[
                {
                    name:'www.qk6080.com',
                    command:'certbot certonly --manual -d www.qk6080.com  --server https://acme.freessl.cn/v2/DV90/directory/5012af8ul16u3do2n5km'
                },
            ],
            commandTemp:'',
        }
    },
    mounted() {
        console.log(444);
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
            let commandName = this.commandTemp.matchAll(/-d (.*) --server/g);
            let commandNameArr = Array.from(commandName);
            let commondTemp = {};
            if(commandNameArr.length>0 && commandNameArr[0][1]){
                commondTemp.name = commandNameArr[0][1];
                commondTemp.command = this.commandTemp;
            };
            this.domainList.push(commondTemp);
        },
        openLink(link){
            electronRemote.shell.openExternal(link)
        }
    },
})