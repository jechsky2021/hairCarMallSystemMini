// pages/index/index.js
const config = require('../../utils/util.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    isClickDisabled:false,
    swiperList: [],
    swiperWords: '',
    goodsList: [],
    searchValue: '',
    loading: false,
    pageSize:10,
    pageNumber:1,
    hasMore: true
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().init();
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const userinfo = wx.getStorageSync("userInfo");
    if(!userinfo){
      wx.navigateTo({
        url: '/pages/firstLogin/firstLogin',
      })
    }

    this.loadAdvertImage();
    this.loadAdvertWords();
    // 设置初始加载状态
    this.setData({
      hasMore: true,
      pageNumber: 1
    });
    this.loadGoodsList();
  },

  /**
   * 加载广告信息
   */
  loadAdvertImage(){
    var that = this;
    var requestData = {
      appid: config.appid,
      type: "index"
    }
    setTimeout(() => {
      wx.request({
        url: config.appletServer + '/appletAdvertEndPoint/loadAdvertList',
        method: "POST",
        data: JSON.stringify(requestData),
        success: function(res){
          var data = res.data;
          // console.log("广告图data:",data)
          if(data.success){
            //赋值
            if(data.data!=null && data.data.length>0){
             // console.log("广告图data.data:",data.data)
              const advertList = data.data.map(item => {
                // 拼接图片服务器地址
                return {
                  ...item,
                  gcImage: config.pictureServer + item.gcImage
                };
              });
              that.setData({
                "swiperList": advertList
              })
            }
            
          }else{
            wx.showModal({
              title: '提示',
              showCancel: false,
              content: data.message
            })
          }
        },
        fail:  function(res){
          wx.showModal({
            title: '提示',
            showCancel: false,
            content: '请求超时！'
          })
        }
      })
    }, 1000);
  },
   /**
   * 加载广告信息
   */
  loadAdvertWords(){
    var that = this;
    var requestData = {
      appid: config.appid,
      type: "font"
    }
    setTimeout(() => {
      wx.request({
        url: config.appletServer + '/appletAdvertEndPoint/getAdvertFontByWechatCode',
        method: "POST",
        data: JSON.stringify(requestData),
        success: function(res){
          var data = res.data;
          // console.log("广告图文字data:",data)
          if(data.success){
            //赋值
             that.setData({
                "swiperWords": data.data?.gcImage || ''
              })
          }else{
            wx.showModal({
              title: '提示',
              showCancel: false,
              content: data.message
            })
          }
        },
        fail:  function(res){
          wx.showModal({
            title: '提示',
            showCancel: false,
            content: '请求超时！'
          })
        }
      })
    }, 1000);
  },
  /**
   * 加载商品列表
   */
  loadGoodsList() {
    var that=this;
    
    // 如果正在加载或者没有更多数据，则不执行
    if(this.data.loading || !this.data.hasMore){
      return;
    }
    
    // 设置加载状态为true
    that.setData({
      loading: true
    });
    
    var requestData = {
      appid: config.appid,
      pageSize: this.data.pageSize,
      pageNumber: this.data.pageNumber,
      goodsName: this.data.searchValue
    }
    // console.log(requestData)
    // 模拟异步加载数据
    setTimeout(() => {
      wx.request({
        url: config.appletServer + '/appletGoodsEndPoint/loadGoodsList',
        method: "POST",
        data: JSON.stringify(requestData),
        success: function(res){
          var data = res.data;
          // console.log(data)
          if(data.success){
            //赋值
            if(data.data!=null && data.data.length>0){
              const goodsList = data.data.map(item => {
                // 拼接图片服务器地址
                return {
                  ...item,
                  gsImageFile: config.pictureServer + item.gsImageFile
                };
              });                
              if(that.data.pageNumber==1){
                that.setData({
                  goodsList: goodsList
                })
              }else{
                const mergedList = [...that.data.goodsList, ...goodsList];
                that.setData({
                  goodsList: mergedList
                })
              }
              if(data.data.length==that.data.pageSize){
                that.setData({
                  pageNumber:that.data.pageNumber+1,
                  loading: false,
                  hasMore: true
                })
              }else{
                that.setData({
                  loading: false,
                  hasMore: false
                })
              }
            }else{
              if(that.data.pageNumber==1){
                that.setData({
                  goodsList: [],
                  loading: false,
                  hasMore: false
                })
              }else{
                that.setData({
                  loading: false,
                  hasMore: false
                })
              }
            }
            
          }else{
            wx.showModal({
              title: '提示',
              showCancel: false,
              content: data.message
            })
            that.setData({
              loading: false
            })
          }
        },
        fail:  function(res){
          wx.showModal({
            title: '提示',
            showCancel: false,
            content: '请求超时！'
          })
          that.setData({
            loading: false
          })
        }
      })
      }, 1000);
  },

  /**
   * 搜索输入事件 - 实时更新搜索值
   */
  onSearchInput(e) {
    this.setData({
      searchValue: e.detail.value
    });
  },

  /**
   * 搜索框点击事件 - 跳转到搜索页面
   */
  onSearchTap() {
    wx.navigateTo({
      url: '/pages/search/search'
    });
  },

  /**
   * 搜索确认事件 - 按下回车键时触发
   */
  onSearchConfirm(e) {
    const searchValue = e.detail.value;
    if (searchValue) {
      wx.navigateTo({
        url: '/pages/search/search?searchValue=' + searchValue
      });
    } else {
      wx.navigateTo({
        url: '/pages/search/search'
      });
    }
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
    // 下拉刷新时重置状态
    this.setData({
      pageNumber: 1,
      hasMore: true
    });
    // 重新加载数据
    this.loadGoodsList();
    // 停止下拉刷新动画
    wx.stopPullDownRefresh();
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {
    // 只有在没有正在加载且还有更多数据时才加载更多
    if (!this.data.loading && this.data.hasMore) {
      this.loadGoodsList()
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: '美业小程序',
      path: '/pages/index/index',
      imageUrl: ''
    };
  },

  /**
   * 用户点击右上角分享到朋友圈
   */
  onShareTimeline() {
    return {
      title: '美业小程序',
      imageUrl: ''
    };
  }

})