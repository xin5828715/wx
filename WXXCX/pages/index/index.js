const app = getApp();
Page({
  data: {
    displayName: '',
    adList: []
  },

  onLoad() {
    this.updateDisplayName();
  },

  onShow() {
    this.updateDisplayName();
    this.setData({
      adList: app.globalData.adList || []
    });
  },

  updateDisplayName() {
    const userInfo = app.globalData.userInfo || {};
    this.setData({
      displayName: userInfo.nickName || userInfo.name || ''
    });
  },

  tapAd(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({
      url: `/pages/goodsExchange/goodsExchange?focusGoodsId=${id}`
    });
  },

  toOrderList() {
    wx.navigateTo({ url: '/pages/orderList/orderList' });
  },

  toPointsDetail() {
    wx.navigateTo({ url: '/pages/pointsDetail/pointsDetail' });
  },

  toGoodsExchange() {
    wx.navigateTo({ url: '/pages/goodsExchange/goodsExchange' });
  }
});