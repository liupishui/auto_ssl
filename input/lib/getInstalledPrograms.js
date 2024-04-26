const { exec } = require('child_process');

// Windows 示例
function getInstalledProgramsWindows() {
    return new Promise((resolve, reject) => {
        exec('wmic product get name', (error, stdout) => {
            if (error) {
                reject(error);
                return;
            }
            // 解析输出并提取程序列表
            const programs = stdout.split('\n').slice(1).filter(program => program.trim() !== '');
            resolve(programs);
        });
    });
}

// Unix 示例（以Debian/Ubuntu为例）
function getInstalledProgramsUnix() {
    return new Promise((resolve, reject) => {
        exec('dpkg -l | grep "^ii"', (error, stdout) => {
            if (error) {
                reject(error);
                return;
            }
            // 解析输出并提取程序列表
            const programs = stdout.split('\n').map(line => {
                const parts = line.split(/\s+/);
                return parts[1];
            }).filter(program => program.trim() !== '');
            resolve(programs);
        });
    });
}

// 使用适当的函数根据操作系统获取已安装的程序列表
function getInstalledPrograms() {
    if (process.platform === 'win32') {
        return getInstalledProgramsWindows();
    } else {
        // 假设Unix平台
        return getInstalledProgramsUnix();
    }
}

// // 使用示例
// getInstalledPrograms()
//     .then(programs => {
//         console.log('已安装的程序列表：', programs);
//     })
//     .catch(error => {
//         console.error('获取已安装程序列表时出错：', error);
//     });
module.exports = getInstalledPrograms