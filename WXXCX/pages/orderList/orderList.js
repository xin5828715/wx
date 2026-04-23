const app = getApp();

Page({
  data: {
    orderList: []
  },

  onLoad() {
    this.loadOrderList();
  },

  onPullDownRefresh() {
    this.loadOrderList();
    wx.stopPullDownRefresh();
  },

  // 加载订单列表（读取本地兑换订单）
  loadOrderList() {
    wx.showLoading({ title: '加载中...' });
    try {
      // 读取全局订单数据，按时间倒序
      const orderList = app.globalData.orderList.sort((a, b) => {
        return new Date(b.create_time) - new Date(a.create_time);
      });
      this.setData({ orderList });
      wx.hideLoading();
    } catch (err) {
      wx.hideLoading();
      console.error('加载订单失败', err);
      wx.showToast({ title: "加载订单失败", icon: "none" });
    }
  }
});