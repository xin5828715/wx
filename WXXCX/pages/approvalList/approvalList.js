const app = getApp();

Page({
  data: {
    list: []
  },

  onShow() {
    if (app.globalData.role !== "superAdmin") {
      wx.showToast({ title: "仅总管理员可访问", icon: "none" });
      setTimeout(() => wx.navigateBack({ delta: 1 }), 800);
      return;
    }
    this.setData({
      list: app.globalData.approvalList || []
    });
  },

  approve(e) {
    const id = Number(e.currentTarget.dataset.id);
    app.applyApproval(id, true);
    this.onShow();
    wx.showToast({ title: "已通过" });
  },

  reject(e) {
    const id = Number(e.currentTarget.dataset.id);
    app.applyApproval(id, false);
    this.onShow();
    wx.showToast({ title: "已驳回", icon: "none" });
  }
});
