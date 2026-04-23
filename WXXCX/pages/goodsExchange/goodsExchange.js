const app = getApp();
Page({
  data: {
    myPoints: 0,
    goodsList: [],
    role: "user",
    adList: [],
    form: { name: "", points: "", limit: "", imgPath: "" },
    adGoodsId: "",
    adImage: ""
  },

  onLoad(options) {
    this.focusGoodsId = options.focusGoodsId || "";
  },

  onShow() {
    const role = app.globalData.role || "user";
    this.setData({
      myPoints: app.getMyPoints(),
      goodsList: app.getAvailableGoods(),
      role,
      adList: app.globalData.adList || []
    });
  },

  exchangeGoods(e) {
    const goodsId = e.currentTarget.dataset.id;
    const goods = this.data.goodsList.find(g => g.id == goodsId);
    const myPoints = app.getMyPoints();
    const usedCount = app.getMyExchangeCount(goods.id);

    if (myPoints < goods.points) {
      wx.showToast({ title: '积分不足', icon: 'none' });
      return;
    }
    if (goods.limit > 0 && usedCount >= goods.limit) {
      wx.showToast({ title: '已达限购次数', icon: 'none' });
      return;
    }

    // 扣减积分
    app.reduceMyPoints(goods.points);
    app.increaseMyExchangeCount(goods.id);
    
    // 生成订单
    app.addOrder({
      order_no: 'ORD' + Date.now(),
      goods_name: goods.name,
      use_integral: goods.points,
      create_time: require('../../utils/util').formatTime(new Date()),
      status: 3
    });

    // 刷新页面积分
    this.setData({
      myPoints: app.getMyPoints()
    });

    wx.showToast({ title: '兑换成功' });
  },

  toUserList() {
    wx.navigateTo({ url: '/pages/userList/userList' });
  },

  inputForm(e) {
    const key = e.currentTarget.dataset.key;
    this.setData({ [`form.${key}`]: e.detail.value });
  },

  chooseGoodsImage() {
    wx.chooseImage({
      count: 1,
      success: (res) => this.setData({ "form.imgPath": res.tempFilePaths[0] })
    });
  },

  addGoods() {
    if (this.data.role !== "admin" && this.data.role !== "superAdmin") return;
    const { name, points, limit, imgPath } = this.data.form;
    if (!name || !points || !imgPath) {
      wx.showToast({ title: "请填写完整商品信息", icon: "none" });
      return;
    }
    app.globalData.goodsList.unshift({
      id: Date.now(),
      name,
      points: Number(points),
      limit: Number(limit || 0),
      imgPath,
      stockStatus: "on",
      adEnabled: false
    });
    app.saveGoodsList();
    this.setData({ form: { name: "", points: "", limit: "", imgPath: "" } });
    this.onShow();
    wx.showToast({ title: "上架成功" });
  },

  toggleGoodsStatus(e) {
    const id = Number(e.currentTarget.dataset.id);
    app.globalData.goodsList = app.globalData.goodsList.map(item => {
      if (item.id === id) return { ...item, stockStatus: item.stockStatus === "on" ? "off" : "on" };
      return item;
    });
    app.saveGoodsList();
    this.onShow();
  },

  updateGoodsConfig(e) {
    const id = Number(e.currentTarget.dataset.id);
    const key = e.currentTarget.dataset.key;
    const value = Number(e.detail.value || 0);
    app.globalData.goodsList = app.globalData.goodsList.map(item => {
      if (item.id === id) return { ...item, [key]: value };
      return item;
    });
    app.saveGoodsList();
  },

  bindAdGoods(e) {
    this.setData({ adGoodsId: e.detail.value });
  },

  chooseAdImage() {
    wx.chooseImage({
      count: 1,
      success: (res) => this.setData({ adImage: res.tempFilePaths[0] })
    });
  },

  addAd() {
    if (!this.data.adImage) {
      wx.showToast({ title: "请选择广告图", icon: "none" });
      return;
    }
    const idx = Number(this.data.adGoodsId);
    const goods = this.data.goodsList[idx];
    if (!goods) {
      wx.showToast({ title: "请选择商品", icon: "none" });
      return;
    }
    const newAd = { goodsId: goods.id, title: goods.name, image: this.data.adImage };
    app.globalData.adList = [newAd].concat((app.globalData.adList || []).filter(i => i.goodsId !== goods.id));
    app.saveAdList();
    this.onShow();
    wx.showToast({ title: "广告已加入轮播" });
  },

  removeAd(e) {
    const goodsId = Number(e.currentTarget.dataset.id);
    app.globalData.adList = (app.globalData.adList || []).filter(i => i.goodsId !== goodsId);
    app.saveAdList();
    this.onShow();
  }
});