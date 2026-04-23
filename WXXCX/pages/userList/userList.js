const app = getApp();
Page({
  data: {
    userList: [],
    inputPoints: {},
    role: "user"
  },

  onLoad() {
    const role = app.globalData.role || "user";
    if (role !== "admin" && role !== "superAdmin") {
      wx.showToast({ title: "无管理员权限，请先激活", icon: "none", duration: 2000 });
      setTimeout(() => wx.navigateBack({ delta: 1 }), 1000);
      return;
    }
    this.setData({ userList: app.globalData.userList, role });
  },

  inputPoints(e) {
    const userId = e.currentTarget.dataset.id;
    this.setData({
      [`inputPoints.${userId}`]: e.detail.value
    });
  },

  addPoints(e) {
    this.updatePoints(e, "增加");
  },

  reducePoints(e) {
    this.updatePoints(e, "减少");
  },

  updatePoints(e, type) {
    const userId = e.currentTarget.dataset.id;
    const points = Number(this.data.inputPoints[userId] || 0);
    
    if (!points || isNaN(points)) {
      wx.showToast({ title: "请输入有效积分值", icon: "none" });
      return;
    }

    const target = this.data.userList.find(item => item.id == userId);
    const operatorName = app.globalData.userInfo?.name || "管理员";

    if (this.data.role === "admin") {
      app.createApprovalRequest({
        type,
        points,
        submitTime: require("../../utils/util").formatTime(new Date()),
        admin: { name: operatorName },
        targetUser: { id: target.id, name: target.name, phone: target.phone }
      });
      wx.showToast({ title: "已提交总管理员审批", icon: "success" });
    } else {
      app.globalData.userList = this.data.userList.map(item => {
        if (item.id == userId) {
          const newPoints = type === "增加" ? item.points + points : item.points - points;
          return { ...item, points: newPoints < 0 ? 0 : newPoints };
        }
        return item;
      });
      app.globalData.operateLog.push({
        id: app.globalData.operateLog.length + 1,
        userName: operatorName,
        operate: `${type}积分(总管理员直改)`,
        points: points,
        targetUser: target.name,
        time: require("../../utils/util").formatTime(new Date())
      });
      app.saveUserList();
      app.saveOperateLog();
    }

    this.setData({ 
      userList: app.globalData.userList,
      [`inputPoints.${userId}`]: "" 
    });
    if (this.data.role === "superAdmin") wx.showToast({ title: "操作成功" });
  }
});