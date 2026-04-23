const app = getApp();
Page({
  data: {
    pointsList: []
  },

  onShow() {
    this.setData({
      pointsList: app.globalData.pointsList.sort((a, b) => {
        return new Date(b.time) - new Date(a.time);
      })
    });
  }
});