// pages/category/category.js
const config = require('../../utils/util.js');

Page({

  /**
   * 页面的初始数据
   */
  data: {
    categoryList: [],
    activeIndex: 0,
    adImages: []
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.loadCategoryList();
    this.loadAdvertImage();
  },

  loadAdvertImage(){
      var that = this;
      var requestData = {
        appid: config.appid,
        type: "category"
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
                  "adImages": advertList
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
   * 加载分类列表数据
   */
  loadCategoryList() {
    var that = this
    var requestData = {
      appid: config.appid
    }
    setTimeout(() => {
      wx.request({
        url: config.appletServer + '/appletGoodsEndPoint/selectGoodsCategory',
        method: "POST",
        data: JSON.stringify(requestData),
        success: function(res){
          var data = res.data;
          // console.log(data)
          if(data.success){
            //赋值
            const categoryList = data.data.map(item => {
              // 拼接图片服务器地址
              return {
                ...item,
                gcImage: config.pictureServer + item.gcImage,
                param: config.pictureServer + item.param
              };
            });
            that.setData({
              categoryList: categoryList
            });
            
          }else{
            wx.showModal({
              title: '提示',
              content: data.message
            })
          }
        },
        fail:  function(res){
          wx.showModal({
            title: '提示',
            content: '请求超时！'
          })
        }
      })
    }, 1000);
    
  },

  /**
   * 分类项点击事件
   */
  onCategoryTap(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({
      activeIndex: index
    });
  },

  /**
   * 商品分类项点击事件
   */
  onGoodsItemTap(e) {
    const item = e.currentTarget.dataset.item;
    // console.log("item:", item);
    if (item) {
      // 跳转到商品列表页
      wx.navigateTo({
        url: `/pages/goods/list/index?cateId=${item.gcId}`
      });
    }
  }
})