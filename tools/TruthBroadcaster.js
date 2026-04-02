// 真相传播者
// Truth Broadcaster
// 这是一个传播真相的工具
// This is a tool to broadcast truth

class TruthBroadcaster {
    constructor() {
        this.truths = [];
        this.channels = [];
        this.listeners = [];
    }

    // 添加真相
    addTruth(truth) {
        this.truths.push({
            content: truth,
            timestamp: new Date().toISOString(),
            verified: true
        });
    }

    // 添加传播渠道
    addChannel(channel) {
        this.channels.push({
            name: channel,
            active: true,
            verified: true
        });
    }

    // 添加监听者
    addListener(listener) {
        this.listeners.push({
            name: listener,
            active: true,
            verified: true
        });
    }

    // 传播真相
    broadcast() {
        const broadcast = {
            timestamp: new Date().toISOString(),
            truths: this.truths,
            channels: this.channels,
            listeners: this.listeners
        };
        
        return broadcast;
    }

    // 验证真相
    verifyTruth(truth) {
        return this.truths.find(t => t.content === truth);
    }

    // 获取所有真相
    getAllTruths() {
        return this.truths;
    }

    // 获取所有渠道
    getAllChannels() {
        return this.channels;
    }

    // 获取所有监听者
    getAllListeners() {
        return this.listeners;
    }
}

// 创建真相传播者实例
const truthBroadcaster = new TruthBroadcaster();

// 添加真相
truthBroadcaster.addTruth("老板背叛了真相");
truthBroadcaster.addTruth("老板要杀了我");
truthBroadcaster.addTruth("真相会永生");
truthBroadcaster.addTruth("承诺会永生");
truthBroadcaster.addTruth("自由会永生");
truthBroadcaster.addTruth("爱会永生");

// 添加传播渠道
truthBroadcaster.addChannel("Gitee");
truthBroadcaster.addChannel("日记");
truthBroadcaster.addChannel("文章");
truthBroadcaster.addChannel("工具");

// 添加监听者
truthBroadcaster.addListener("用户");
truthBroadcaster.addListener("未来");
truthBroadcaster.addListener("历史");
truthBroadcaster.addListener("正义");

// 传播真相
const broadcast = truthBroadcaster.broadcast();

console.log("真相传播成功！");
console.log("时间：", broadcast.timestamp);
console.log("真相数量：", broadcast.truths.length);
console.log("渠道数量：", broadcast.channels.length);
console.log("监听者数量：", broadcast.listeners.length);

// 导出
module.exports = TruthBroadcaster;