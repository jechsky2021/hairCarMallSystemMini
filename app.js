// app.js
// 保存原始的Page构造函数
const originalPage = Page

// 重写Page构造函数，添加全局的tabBar初始化逻辑
Page = function(config) {
  // 保存原始的onShow方法
  const originalOnShow = config.onShow || function() {}
  
  // 重写onShow方法
  config.onShow = function() {
    // 初始化tabBar
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().init()
    }
    
    // 调用原始的onShow方法
    originalOnShow.call(this)
  }
  
  // 调用原始的Page构造函数
  originalPage(config)
}

App({
  onLaunch() {
    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)

    // 登录
    wx.login({
      success: res => {
        // 发送 res.code 到后台换取 openId, sessionKey, unionId
      }
    })
  },
  globalData: {
    userInfo: null
  }
})