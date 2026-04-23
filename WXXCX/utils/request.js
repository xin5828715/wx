// utils/request.js 真机全适配版本
const baseUrl = "http://192.168.43.71:8080"

// 通用请求封装
function request(options) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: baseUrl + options.url,
      method: options.method || "GET",
      data: options.data || {},
      header: {
        // 自动带上登录token，解决鉴权接口全部401网络报错
        "Authorization": wx.getStorageSync("token") || "",
        "content-type": "application/json"
      },
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data)
        } else {
          wx.showToast({ title: "网络请求异常", icon: "none" })
          reject(res)
        }
      },
      fail: () => {
        wx.showToast({ title: "网络连接失败，请检查后端服务", icon: "none" })
        reject()
      }
    })
  })
}

// 头像上传专用接口（专门解决头像选图无法保存问题）
function uploadFile(filePath) {
  return new Promise((resolve, reject) => {
    wx.uploadFile({
      url: baseUrl + "/file/upload",
      filePath: filePath,
      name: "file",
      header: {
        "Authorization": wx.getStorageSync("token") || ""
      },
      success: (res) => {
        resolve(JSON.parse(res.data))
      },
      fail: () => {
        wx.showToast({ title: "头像上传失败", icon: "none" })
        reject()
      }
    })
  })
}

module.exports = { request, uploadFile }