App({
  globalData: {
    userInfo: null,
    role: "user",
    adminPwd: "1351756",
    superAdminPwd: "5828715",
    userCompletedProfileRewarded: false,
    lastCheckInDate: "",
    checkInReward: 10,
    pointsList: [
      { id: 1, type: "增加", points: 100, time: "2024-05-01 10:20:30" },
      { id: 2, type: "减少", points: 50, time: "2024-05-02 14:10:20" }
    ],
    operateLog: [
      { id: 1, userName: "张三", operate: "增加积分", points: 20, targetUser: "李四", time: "2024-05-03 09:15:00" }
    ],
    userList: [
      { id: 1, name: "张三", phone: "13800138000", points: 500 },
      { id: 2, name: "李四", phone: "13900139000", points: 300 },
      { id: 3, name: "王五", phone: "13700137000", points: 800 }
    ],
    orderList: [],
    goodsList: [
      { id: 1, name: "保温杯", points: 200, imgPath: "/pages/images/baowenbei.jpg", limit: 2, stockStatus: "on", adEnabled: true },
      { id: 2, name: "雨伞", points: 100, imgPath: "/pages/images/yusan.jpg", limit: 3, stockStatus: "on", adEnabled: false },
      { id: 3, name: "空气加湿器", points: 300, imgPath: "/pages/images/jiashiqi.jpg", limit: 1, stockStatus: "on", adEnabled: true }
    ],
    adList: [],
    exchangeCountMap: {},
    approvalList: []
  },

  onLaunch() {
    // 读取本地数据
    const userInfo = wx.getStorageSync('userInfo');
    const role = wx.getStorageSync('role');
    const orderList = wx.getStorageSync('orderList');
    const userCompletedProfileRewarded = wx.getStorageSync('userCompletedProfileRewarded');
    const lastCheckInDate = wx.getStorageSync('lastCheckInDate');
    if (userInfo) this.globalData.userInfo = userInfo;
    if (role) this.globalData.role = role;
    if (orderList) this.globalData.orderList = orderList;
    if (typeof userCompletedProfileRewarded === "boolean") {
      this.globalData.userCompletedProfileRewarded = userCompletedProfileRewarded;
    }
    if (lastCheckInDate) this.globalData.lastCheckInDate = lastCheckInDate;
    this.syncLocalData();
    this.syncAdList();
  },

  syncLocalData() {
    const pointsList = wx.getStorageSync('pointsList');
    const operateLog = wx.getStorageSync('operateLog');
    const userList = wx.getStorageSync('userList');
    const goodsList = wx.getStorageSync('goodsList');
    const adList = wx.getStorageSync('adList');
    const exchangeCountMap = wx.getStorageSync('exchangeCountMap');
    const approvalList = wx.getStorageSync('approvalList');
    if (pointsList) this.globalData.pointsList = pointsList;
    if (operateLog) this.globalData.operateLog = operateLog;
    if (userList) this.globalData.userList = userList;
    if (goodsList) this.globalData.goodsList = goodsList;
    if (adList) this.globalData.adList = adList;
    if (exchangeCountMap) this.globalData.exchangeCountMap = exchangeCountMap;
    if (approvalList) this.globalData.approvalList = approvalList;
  },

  saveUserInfo(info) {
    this.globalData.userInfo = { ...this.globalData.userInfo, ...info };
    wx.setStorageSync('userInfo', this.globalData.userInfo);
    // 同步更新用户列表中的当前用户信息
    this.syncCurrentUserToUserList();
    this.ensureCurrentUserInUserList();
  },

  savePointsList() {
    wx.setStorageSync('pointsList', this.globalData.pointsList);
  },

  saveOperateLog() {
    wx.setStorageSync('operateLog', this.globalData.operateLog);
  },

  saveUserList() {
    wx.setStorageSync('userList', this.globalData.userList);
  },

  saveOrderList() {
    wx.setStorageSync('orderList', this.globalData.orderList);
  },

  saveGoodsList() {
    wx.setStorageSync('goodsList', this.globalData.goodsList);
    this.syncAdList();
  },

  saveAdList() {
    wx.setStorageSync('adList', this.globalData.adList);
  },

  saveApprovalList() {
    wx.setStorageSync('approvalList', this.globalData.approvalList);
  },

  saveRole(role) {
    this.globalData.role = role;
    wx.setStorageSync('role', role);
  },

  logout() {
    this.globalData.userInfo = null;
    this.globalData.role = "user";
    this.globalData.lastCheckInDate = "";
    this.globalData.userCompletedProfileRewarded = false;
    wx.removeStorageSync("userInfo");
    wx.removeStorageSync("role");
    wx.removeStorageSync("lastCheckInDate");
    wx.removeStorageSync("userCompletedProfileRewarded");
  },

  saveCheckInDate(dateStr) {
    this.globalData.lastCheckInDate = dateStr;
    wx.setStorageSync('lastCheckInDate', dateStr);
  },

  saveProfileRewardedFlag(flag) {
    this.globalData.userCompletedProfileRewarded = flag;
    wx.setStorageSync('userCompletedProfileRewarded', flag);
  },

  // 获取自己当前积分
  getMyPoints() {
    const user = this.globalData.userInfo;
    if (!user) return 0;
    const u = this.globalData.userList.find(i => this.isSameUser(i, user));
    return u ? u.points : 0;
  },

  // 扣减自己积分（兑换商品用）
  reduceMyPoints(p) {
    const user = this.globalData.userInfo;
    if (!user) return;
    this.globalData.userList = this.globalData.userList.map(i => {
      if (this.isSameUser(i, user)) {
        i.points = Math.max(0, i.points - p);
      }
      return i;
    });
    this.saveUserList();
    
    // 新增：添加积分变动记录到积分明细
    this.addPointsRecord("减少", p, "商品兑换");
  },

  // 新增：添加积分变动记录
  addPointsRecord(type, points, reason) {
    const newRecord = {
      id: this.globalData.pointsList.length + 1,
      type: type,
      points: points,
      reason: reason,
      time: require("./utils/util").formatTime(new Date())
    };
    this.globalData.pointsList.push(newRecord);
    this.savePointsList();
  },

  // 新增：同步当前用户信息到用户列表
  syncCurrentUserToUserList() {
    const userInfo = this.globalData.userInfo;
    if (!userInfo) return;

    const userList = this.globalData.userList.map(item => {
      if (this.isSameUser(item, userInfo)) {
        return {
          ...item,
          name: userInfo.name || item.name,
          phone: userInfo.phone || item.phone,
          avatarUrl: userInfo.avatarUrl || item.avatarUrl
        };
      }
      return item;
    });
    this.globalData.userList = userList;
    this.saveUserList();
  },

  ensureCurrentUserInUserList() {
    const userInfo = this.globalData.userInfo;
    if (!userInfo) return;
    const exists = (this.globalData.userList || []).some(item => this.isSameUser(item, userInfo));
    if (exists) return;
    const maxId = this.globalData.userList.length ? Math.max(...this.globalData.userList.map(i => i.id || 0)) : 0;
    this.globalData.userList.unshift({
      id: maxId + 1,
      name: userInfo.name || userInfo.nickName || "微信用户",
      phone: userInfo.phone || "未填写",
      avatarUrl: userInfo.avatarUrl || "",
      openid: userInfo.openid || "",
      points: 500
    });
    this.saveUserList();
    this.addPointsRecord("增加", 500, "新用户注册");
  },

  // 添加订单
  addOrder(order) {
    this.globalData.orderList.push({
      id: this.globalData.orderList.length + 1,
      ...order
    });
    this.saveOrderList();
  },

  isSameUser(a, b) {
    if (!a || !b) return false;
    if (a.openid && b.openid) return a.openid === b.openid;
    if (a.phone && b.phone) return a.phone === b.phone;
    return a.name === b.name;
  },

  getTodayDateStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = `${d.getMonth() + 1}`.padStart(2, "0");
    const day = `${d.getDate()}`.padStart(2, "0");
    return `${y}-${m}-${day}`;
  },

  doDailyCheckIn() {
    const today = this.getTodayDateStr();
    if (this.globalData.lastCheckInDate === today) {
      return { ok: false, msg: "今天已经签到过了" };
    }
    this.addMyPoints(this.globalData.checkInReward, "每日签到");
    this.saveCheckInDate(today);
    return { ok: true, msg: `签到成功，+${this.globalData.checkInReward}积分` };
  },

  addMyPoints(points, reason) {
    const user = this.globalData.userInfo;
    if (!user) return;
    this.globalData.userList = this.globalData.userList.map(i => {
      if (this.isSameUser(i, user)) {
        i.points = (i.points || 0) + points;
      }
      return i;
    });
    this.saveUserList();
    this.addPointsRecord("增加", points, reason);
  },

  tryRewardProfileCompletion() {
    const user = this.globalData.userInfo || {};
    const completed = !!(user.name && user.avatarUrl && user.phone);
    if (!completed || this.globalData.userCompletedProfileRewarded) return false;
    this.addMyPoints(20, "完善个人信息奖励");
    this.saveProfileRewardedFlag(true);
    return true;
  },

  syncAdList() {
    const goodsMap = {};
    this.globalData.goodsList.forEach(g => {
      goodsMap[g.id] = g;
    });
    const keepAds = (this.globalData.adList || []).filter(ad => {
      const g = goodsMap[ad.goodsId];
      return g && g.stockStatus === "on" && ad.image;
    });
    this.globalData.adList = keepAds;
    this.saveAdList();
  },

  getAvailableGoods() {
    return (this.globalData.goodsList || []).filter(i => i.stockStatus === "on");
  },

  getMyExchangeCount(goodsId) {
    const user = this.globalData.userInfo;
    if (!user) return 0;
    const key = `${user.openid || user.phone || user.name}_${goodsId}`;
    return this.globalData.exchangeCountMap[key] || 0;
  },

  increaseMyExchangeCount(goodsId) {
    const user = this.globalData.userInfo;
    if (!user) return;
    const key = `${user.openid || user.phone || user.name}_${goodsId}`;
    this.globalData.exchangeCountMap[key] = (this.globalData.exchangeCountMap[key] || 0) + 1;
    wx.setStorageSync('exchangeCountMap', this.globalData.exchangeCountMap);
  },

  createApprovalRequest(payload) {
    const req = {
      id: Date.now(),
      status: "pending",
      ...payload
    };
    this.globalData.approvalList.unshift(req);
    this.saveApprovalList();
    return req;
  },

  applyApproval(approvalId, approved) {
    const target = this.globalData.approvalList.find(i => i.id === approvalId);
    if (!target || target.status !== "pending") return false;
    target.status = approved ? "approved" : "rejected";
    target.reviewTime = require("./utils/util").formatTime(new Date());
    if (approved) {
      this.globalData.userList = this.globalData.userList.map(item => {
        if (item.id === target.targetUser.id) {
          const delta = target.type === "增加" ? target.points : -target.points;
          return { ...item, points: Math.max(0, (item.points || 0) + delta) };
        }
        return item;
      });
      this.globalData.operateLog.unshift({
        id: this.globalData.operateLog.length + 1,
        userName: target.admin.name || "管理员",
        operate: `${target.type}积分(审批通过)`,
        points: target.points,
        targetUser: target.targetUser.name,
        time: require("./utils/util").formatTime(new Date())
      });
      this.saveUserList();
      this.saveOperateLog();
    }
    this.saveApprovalList();
    return true;
  }
});