const app = getApp();
Page({
  data: {
    inputPwd: ""
  },

  // 输入密码
  inputPwd(e) {
    this.setData({ inputPwd: e.detail.value });
  },

  // 验证密码
  checkPwd() {
    if (this.data.inputPwd === app.globalData.superAdminPwd) {
      app.saveRole("superAdmin");
      wx.showToast({ title: "总管理员激活成功" });
      wx.navigateBack();
      return;
    }
    if (this.data.inputPwd === app.globalData.adminPwd) {
      app.saveRole("admin");
      wx.showToast({ title: "激活成功" });
      wx.navigateBack();
    } else {
      wx.showToast({ title: "激活码错误", icon: "none" });
    }
  }
});