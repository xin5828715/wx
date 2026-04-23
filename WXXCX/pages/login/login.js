const app = getApp();
Page({
  data: {
    userInfo: null,
    loginForm: {
      avatarUrl: "",
      nickName: ""
    }
  },

  buildLocalUser(profile = {}) {
    const cachedOpenid = wx.getStorageSync("localOpenid");
    const stableOpenid = cachedOpenid || `local_${Date.now()}`;
    if (!cachedOpenid) {
      wx.setStorageSync("localOpenid", stableOpenid);
    }
    const oldUserInfo = app.globalData.userInfo || {};
    return {
      openid: stableOpenid,
      name: profile.nickName || oldUserInfo.name || "微信用户",
      nickName: profile.nickName || oldUserInfo.nickName || "微信用户",
      avatarUrl: profile.avatarUrl || oldUserInfo.avatarUrl || "",
      phone: oldUserInfo.phone || ""
    };
  },

  finishLogin(profile = {}, toastTitle = "登录成功") {
    app.saveUserInfo(this.buildLocalUser(profile));
    wx.showToast({ title: toastTitle, icon: "success" });
    wx.switchTab({ url: "/pages/index/index" });
  },

  onChooseAvatar(e) {
    this.setData({
      "loginForm.avatarUrl": e.detail.avatarUrl || ""
    });
  },

  onNickNameInput(e) {
    this.setData({
      "loginForm.nickName": e.detail.value || ""
    });
  },

  // 用户登录：采用 chooseAvatar + nickname，和个人页一致
  userLogin() {
    const form = this.data.loginForm || {};
    if (!form.nickName) {
      wx.showToast({ title: "请先填写微信昵称", icon: "none" });
      return;
    }
    this.finishLogin({
      nickName: form.nickName,
      avatarUrl: form.avatarUrl
    }, "登录成功");
  },

  // 角色激活
  activateRole() {
    wx.navigateTo({ url: '/pages/adminPassword/adminPassword' });
  }
});