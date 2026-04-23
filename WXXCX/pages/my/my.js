const app = getApp();
Page({
  data: {
    userInfo: {},
    role: "user",
    isAdmin: false,
    isSuperAdmin: false,
    avatarText: '用',
    canCheckIn: true,
    myPoints: 0
  },

  onLoad() {
    this.initData();
  },

  onShow() {
    this.initData();
  },

  initData() {
    const userInfo = app.globalData.userInfo || {};
    const role = app.globalData.role || "user";
    const today = app.getTodayDateStr();
    this.setData({
      userInfo: userInfo,
      role,
      isAdmin: role === "admin" || role === "superAdmin",
      isSuperAdmin: role === "superAdmin",
      avatarText: (userInfo.name || '用').charAt(0),
      canCheckIn: app.globalData.lastCheckInDate !== today,
      myPoints: app.getMyPoints()
    });
  },

  // 选择微信头像
  onChooseAvatar(e) {
    const { avatarUrl } = e.detail;
    this.setData({
      'userInfo.avatarUrl': avatarUrl
    });
  },

  // 输入/选择微信昵称
  onNameInput(e) {
    this.setData({
      'userInfo.name': e.detail.value,
      avatarText: (e.detail.value || '用').charAt(0)
    });
  },

  // 输入电话
  onPhoneInput(e) {
    this.setData({
      'userInfo.phone': e.detail.value
    });
  },

  // 保存个人信息
  saveUserInfo() {
    const userInfo = this.data.userInfo;
    
    if (!userInfo.name) {
      wx.showToast({ title: '请填写昵称', icon: 'none' });
      return;
    }

    // 保存到全局和本地存储
    app.saveUserInfo(userInfo);
    
    // 自动把自己加入用户列表（如果未存在）
    this.addMeToUserList(userInfo);

    const gotReward = app.tryRewardProfileCompletion();

    wx.showToast({
      title: gotReward ? '保存成功，+20积分' : '保存成功',
      icon: 'success'
    });
    this.initData();
  },

  // 自动把自己加入用户列表
  addMeToUserList(userInfo) {
    let userList = app.globalData.userList || [];
    const isExist = userList.some(item => app.isSameUser(item, userInfo));
    
    if (!isExist) {
      const newId = userList.length > 0 ? Math.max(...userList.map(i => i.id)) + 1 : 1;
      userList.push({
        id: newId,
        name: userInfo.name,
        phone: userInfo.phone || '未填写',
        avatarUrl: userInfo.avatarUrl || "",
        openid: userInfo.openid || "",
        points: 500 // 初始送500积分
      });
      app.globalData.userList = userList;
      app.saveUserList();
      
      // 新增：添加初始积分记录
      app.addPointsRecord("增加", 500, "新用户注册");
    }
  },

  toOrderList() {
    wx.navigateTo({ url: '/pages/orderList/orderList' });
  },

  toPointsDetail() {
    wx.navigateTo({ url: '/pages/pointsDetail/pointsDetail' });
  },

  toGoodsExchange() {
    wx.navigateTo({ url: '/pages/goodsExchange/goodsExchange' });
  },

  toAdminPassword() {
    wx.navigateTo({ url: '/pages/adminPassword/adminPassword' });
  },

  toPointsLog() {
    wx.navigateTo({ url: '/pages/pointsLog/pointsLog' });
  },

  toUserList() {
    wx.navigateTo({ url: '/pages/userList/userList' });
  },

  toApprovalList() {
    wx.navigateTo({ url: '/pages/approvalList/approvalList' });
  },

  doCheckIn() {
    const result = app.doDailyCheckIn();
    wx.showToast({ title: result.msg, icon: result.ok ? "success" : "none" });
    this.initData();
  },

  logout() {
    wx.showModal({
      title: "退出登录",
      content: "确认退出当前账号吗？",
      success: (res) => {
        if (!res.confirm) return;
        app.logout();
        wx.reLaunch({
          url: "/pages/login/login"
        });
      }
    });
  }
});