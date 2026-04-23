const app = getApp();

Page({
  data: {
    logList: []
  },

  onLoad() {
    // 权限拦截：非管理员禁止访问
    if (!["admin", "superAdmin"].includes(app.globalData.role || "user")) {
      wx.showToast({ title: "无管理员权限，请先激活", icon: "none", duration: 2000 });
      setTimeout(() => wx.navigateBack({ delta: 1 }), 1000);
      return;
    }
    this.loadLogList();
  },

  onPullDownRefresh() {
    this.loadLogList();
    wx.stopPullDownRefresh();
  },

  // 加载操作日志（读取本地全局数据）
  loadLogList() {
    wx.showLoading({ title: '加载中...' });
    try {
      const logList = app.globalData.operateLog.sort((a, b) => {
        return new Date(b.time) - new Date(a.time);
      });
      this.setData({ logList });
      wx.hideLoading();
    } catch (err) {
      wx.hideLoading();
      console.error('加载日志失败', err);
      wx.showToast({ title: "加载日志失败", icon: "none" });
    }
  }
});