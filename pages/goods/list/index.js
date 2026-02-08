// pages/goods/list/index.js
const config = require('../../../utils/util.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    cateId: '',
    pageTitle: '商品列表',
    goodsList: [],
    pageSize:10,
    pageNumber:1,
    hasMore: true,
    loading: false,
    searchValue: '',
    showFilterModal: false,
    priceSort: '' // 空字符串：不筛选，0：价格升序，1：价格降序
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // console.log("options:", options);
    const { cateId,searchValue} = options;
    // console.log("searchValue:", decodeURIComponent(searchValue));
    this.setData({
      cateId: cateId || ''
    });
     if(searchValue){
      this.setData({
        searchValue: decodeURIComponent(searchValue)
      })
     }
    // console.log("cateId:", this.data.cateId);
    this.loadGoodsList();
  },

  /**
   * 加载商品列表
   */
  loadGoodsList() {
    // console.log("data:", this.data);
    var that=this;
    
    // 如果正在加载或者没有更多数据，则不执行
    if(this.data.loading || !this.data.hasMore){
      return;
    }
    
    // 设置加载状态为true
    that.setData({
      loading: true
    });
    
    // if(this.data.cateId){
      var requestData = {
        appid: config.appid,
        gcId: this.data.cateId ? this.data.cateId:null,
        pageSize: this.data.pageSize,
        pageNumber: this.data.pageNumber,
        goodsName:this.data.searchValue,
        priceSort: this.data.priceSort === '' ? null : this.data.priceSort
      }
      //console.log(requestData)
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
              // console.log("data.data:", data.data);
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

    // } else {
    //   that.setData({
    //     loading: false
    //   });
    // }

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
    // 下拉刷新时重置状态
    this.setData({
      hasMore: true,
      pageNumber: 1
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
    // 上拉加载更多
    if (!this.data.loading && this.data.hasMore) {
      this.loadGoodsList();
    }
  },

  /**
   * 点击筛选按钮
   */
  onFilterTap() {
    this.setData({
      showFilterModal: true
    });
  },

  /**
   * 关闭筛选弹窗
   */
  onFilterClose() {
    this.setData({
      showFilterModal: false
    });
  },

  /**
   * 选择排序方式
   */
  onSortSelect(e) {
    const sortValue = e.currentTarget.dataset.sort;
    const priceSort = sortValue === '' ? '' : parseInt(sortValue);
    
    // 更新排序方式
    this.setData({
      priceSort: priceSort,
      showFilterModal: false,
      // 重置分页参数
      pageNumber: 1,
      hasMore: true
    });
    
    // 重新加载商品列表
    this.loadGoodsList();
  }

})