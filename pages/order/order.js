const config = require('../../utils/util.js');

// pages/order/order.js
Page({
  /**
   * 页面的初始数据
   */
  data: {
    orderList: [],
    filterType: 'all',
    pageTitle: '我的订单',
    pageSize:10,
    pageNumber:1,
    showPaymentSelector: false,
    selectedPaymentMethod: 1, // 默认微信支付
    currentOrderId: '', // 当前操作的订单ID
    hasMore: true, // 是否还有更多数据
    showNoMore: false, // 是否显示没有更多提示
    refundReason: '', // 退款原因
    countdownTimer: null // 倒计时定时器
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 获取订单类型和标题
    const filterType = options.type || 'all';
    const pageTitle = options.title || '我的订单';
    
    this.setData({
      filterType: filterType,
      pageTitle: pageTitle
    });
    
    // 设置页面标题
    wx.setNavigationBarTitle({
      title: pageTitle
    });
    
    // 明确设置导航栏样式，避免继承其他页面样式
    wx.setNavigationBarColor({
      frontColor: '#000000', // 黑色文字
      backgroundColor: '#ffffff', // 白色背景
      animation: {
        duration: 0
      }
    });
    
    // 加载订单数据
    this.loadOrderList();
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    // 明确设置导航栏样式，确保从其他页面返回时样式正确
    wx.setNavigationBarColor({
      frontColor: '#000000', // 黑色文字
      backgroundColor: '#ffffff', // 白色背景
      animation: {
        duration: 0
      }
    });
    
    // 页面显示时从本地存储获取订单数据并筛选，避免API请求和本地数据冲突
    this.filterOrdersByStatus(this.data.filterType);
    
    // 启动倒计时定时器
    this.startCountdownTimer();
  },
  
  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {
    // 页面隐藏时清除倒计时定时器
    this.clearCountdownTimer();
  },
  
  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    // 页面卸载时清除倒计时定时器
    this.clearCountdownTimer();
  },
  
  /**
   * 启动倒计时定时器
   */
  startCountdownTimer() {
    // 清除之前的定时器
    this.clearCountdownTimer();
    
    // 每秒钟更新一次倒计时
    this.setData({
      countdownTimer: setInterval(() => {
        const orderList = this.data.orderList;
        let needUpdate = false;
        
        orderList.forEach(order => {
          if (order.payStatus === '1' && order.countdown > 0) {
            // 更新倒计时
            order.countdown -= 1000;
            if (order.countdown < 0) {
              order.countdown = 0;
            }
            // 更新倒计时文本
            order.countdownText = this.formatCountdown(order.countdown);
            needUpdate = true;
          }
          
          // 当订单支付状态为1且倒计时为0时，更新状态文本为订单关闭
          if (order.payStatus === '1' && order.countdown === 0 && order.statusText !== '订单关闭') {
            order.statusText = '订单关闭';
            needUpdate = true;
          }
        });
        
        // 如果有更新，重新设置数据
        if (needUpdate) {
          this.setData({
            orderList: orderList
          });
        }
      }, 1000)
    });
  },
  
  /**
   * 清除倒计时定时器
   */
  clearCountdownTimer() {
    const timer = this.data.countdownTimer;
    if (timer) {
      clearInterval(timer);
      this.setData({
        countdownTimer: null
      });
    }
  },
  
  /**
   * 格式化倒计时文本
   */
  formatCountdown(milliseconds) {
    const seconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  },

  /**
   * 加载订单列表
   */
  loadOrderList: function () {

    var that = this;
    if (this.data) {
      // 根据filterType映射到对应的state值
      let state = null;
      switch (this.data.filterType) {
        case 'pending':
          state = 0; // 待付款
          break;
        case 'paid':
          state = 1; // 待发货
          break;
        case 'shipped':
          state = 2; // 待收货
          break;
        case 'completed':
          state = 3; // 已完成
          break;
        default:
          state = null; // 全部订单
      }
      
      var requestData = {
        appid: config.appid,
        openId: wx.getStorageSync("openId"),
        pageSize: this.data.pageSize,
        pageNumber: this.data.pageNumber,
        state: state
      }
      // console.log("loadorderlisRequestData:", requestData)
      // console.log("wx.getStorageSyncOpenid：", wx.getStorageSync("openId"))
      // 模拟异步加载数据
      setTimeout(() => {
        wx.request({
          url: config.appletServer + '/appletOrderEndPoint/queryOrderInfoByOpenIdList',
          method: "POST",
          data: JSON.stringify(requestData),
          success: function (res) {
            var data = res.data;
            // console.log("orderlistresdata:", data)
            if (data.success) {
              //赋值
              if (data.data != null && data.data.length > 0) {
                // 直接使用API返回的数据，不再进行转换
                const orderList = data.data;
                
                // 添加状态文本和格式化日期
                orderList.forEach(order => {
                  // 订单支付状态映射
                  const getPayStatusText = (status) => {
                    switch (status) {
                      case 0: return '未支付';
                      case 1: return '支付中';
                      case 2: return '支付成功';
                      case 3: return '已退款';
                      case 4: return '支付失败';
                      case 5: return '订单关闭';
                      case 6: return '订单完成';
                      default: return '未知状态';
                    }
                  };
                  
                  // 订单物流状态映射
                  const getLogisticsStatusText = (status) => {
                    switch (status) {
                      case 0: return '未发货';
                      case 1: return '待收货';
                      case 2: return '收货成功';
                      case 3: return '已退货';
                      case 4: return '订单关闭';
                      default: return '';
                    }
                  };
                  
                  // 添加支付状态文本和状态字符串
                  order.payStatusText = getPayStatusText(order.orPayState);
                  order.payStatus = order.orPayState.toString();
                  
                  // 添加物流状态文本和状态字符串
                  order.logisticsStatusText = getLogisticsStatusText(order.orState || 0);
                  order.logisticsStatus = (order.orState || 0).toString();
                  
                  // 设置综合状态文本（显示主要状态）
                  if (order.orPayState === 2) {
                    // 支付成功的订单，显示物流状态
                    order.statusText = order.logisticsStatusText;
                  } else if (order.orPayState === 1 && order.countdown === 0) {
                    // 支付中且倒计时为0，显示订单关闭
                    order.statusText = '订单关闭';
                  } else {
                    // 其他状态，显示支付状态
                    order.statusText = order.payStatusText;
                  }
                  
                  // 设置商品列表的id和拼接图片服务器地址
                  if (order.appletOrderDetailsVOList) {
                    order.appletOrderDetailsVOList.forEach(item => {
                      item.id = item.goodsDetailsId || item.goodsId;
                      // 拼接商品图片服务器地址
                      if (item.goodsImage) {
                        item.goodsImage = config.pictureServer + item.goodsImage;
                      }
                    });
                  }
                  
                  // 为支付中的订单添加倒计时信息
                  if (order.payStatus === '1') {
                    // 假设订单创建时间为order.createTime，这里需要根据实际字段名调整
                    // 这里使用当前时间减去1天作为模拟的订单创建时间
                    const createTime = order.createTime ? new Date(order.createTime).getTime() : Date.now() - 24 * 60 * 60 * 1000;
                    const now = Date.now();
                    const timeElapsed = now - createTime;
                    const totalTime = 24 * 60 * 60 * 1000; // 1天支付超时
                    const remainingTime = Math.max(0, totalTime - timeElapsed);
                    
                    order.countdown = remainingTime;
                    order.countdownText = formatCountdown(remainingTime);
                  }
                });
                
                // 格式化倒计时文本
                function formatCountdown(milliseconds) {
                  const seconds = Math.floor(milliseconds / 1000);
                  const hours = Math.floor(seconds / 3600);
                  const minutes = Math.floor((seconds % 3600) / 60);
                  const remainingSeconds = seconds % 60;
                  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
                }

                let finalOrderList;
                if (that.data.pageNumber == 1) {
                  finalOrderList = orderList;
                  that.setData({
                    orderList: finalOrderList
                  })
                } else {
                  finalOrderList = [...that.data.orderList, ...orderList];
                  that.setData({
                    orderList: finalOrderList
                  })
                }
                
                // 将合并后的订单数据保存到本地存储
                wx.setStorageSync('orderList', finalOrderList);
                if (data.data.length == that.data.pageSize) {
                  that.setData({
                    pageNumber: that.data.pageNumber + 1,
                    hasMore: true,
                    showNoMore: false
                  })
                } else {
                  that.setData({
                    hasMore: false,
                    showNoMore: true
                  })
                  
                }
              } else {
                that.setData({
                  orderList: [],
                })
              }

            } else {
              wx.showModal({
                title: '提示',
                showCancel: false,
                content: data.message
              })
            }
          },
          fail: function (res) {
            wx.showModal({
              title: '提示',
              showCancel: false,
              content: '请求超时！'
            })
          }
        })
      }, 1000);
    }
 
  },

  /**
   * 查看订单详情
   */
  onOrderDetail: function(e) {
    const orderId = e.currentTarget.dataset.orderId;
    const orId = e.currentTarget.dataset.orId;
    const orderData = wx.getStorageSync("orderList").find(order => order.orId === orId);
    // console.log("orderData:", orderData);
    
    if (orderId && orderData) {
      // 将完整订单数据序列化后传递到订单详情页面
      const encodedOrderData = encodeURIComponent(JSON.stringify(orderData));
      // 跳转到订单详情页面，同时传递orderId和orId
      wx.navigateTo({
        url: `/pages/order/order-detail/order-detail?orderId=${orderId}&orId=${orId}&orderData=${encodedOrderData}`
      });
    }
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
    // 下拉刷新
    this.loadOrderList();
    wx.stopPullDownRefresh();
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {
    // 只有在还有更多数据时才加载更多
    if (this.data.hasMore) {
      this.loadOrderList();
    }
  },

  /**
   * 切换订单筛选条件
   */
  onFilterChange(e) {
    const filterType = e.currentTarget.dataset.type;
    let pageTitle = '我的订单';
    
    // 根据筛选类型设置页面标题
    switch(filterType) {
      case 'pending':
        pageTitle = '待付款';
        break;
      case 'paid':
        pageTitle = '待发货';
        break;
      case 'shipped':
        pageTitle = '待收货';
        break;
      case 'completed':
        pageTitle = '已完成';
        break;
      default:
        pageTitle = '我的订单';
    }
    
    this.setData({
      filterType: filterType,
      pageTitle: pageTitle,
      pageNumber: 1, // 重置页码
      hasMore: true, // 重置加载状态
      showNoMore: false
    });
    
    // 更新页面标题
    wx.setNavigationBarTitle({
      title: pageTitle
    });
    
    // 重新加载订单数据，使用新的state参数
    this.loadOrderList();
  },
  
  /**
   * 根据状态筛选订单
   */
  filterOrdersByStatus(filterType) {
    // 从本地存储获取完整订单列表
    const allOrders = wx.getStorageSync('orderList') || [];
    //console.log("allOrders:", allOrders);
    
    // 根据类型筛选订单
    let filteredOrders = allOrders;
    if (filterType !== 'all') {
      switch (filterType) {
        case 'pending':
          // 待付款：未支付、支付中、支付失败
          filteredOrders = allOrders.filter(order => ['0', '1', '4'].includes(order.payStatus));
          break;
        case 'paid':
          // 已付款：支付成功
          filteredOrders = allOrders.filter(order => order.payStatus === '2'&&order.logisticsStatus === '0');
          break;
        case 'shipped':
          // 待收货：支付成功且未发货或已收货但未确认
          filteredOrders = allOrders.filter(order => 
            order.payStatus === '2' && (order.logisticsStatus === '1')
          );
          break;
        case 'completed':
          // 已完成：已退款、订单关闭
          filteredOrders = allOrders.filter(order => ['3', '5'].includes(order.payStatus));
          break;
        default:
          filteredOrders = allOrders;
      }
    }
    
    // 更新显示的订单列表
    this.setData({
      orderList: filteredOrders
    });
  },
  
  /**
   * 去购物
   */
  onGoShopping() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  },
  
  
  /**
   * 去支付/重新支付
   */
  onPayOrder(e) {
    const orderId = e.currentTarget.dataset.orderId;
    
    // 保存当前订单ID并显示支付方式选择弹框
    this.setData({
      currentOrderId: orderId,
      showPaymentSelector: true
    });
  },
  
  /**
   * 确认收货
   */
  onConfirmReceipt(e) {
    const orderId = e.currentTarget.dataset.orderId;
    const merchId = e.currentTarget.dataset.merchId;
    const tranId = e.currentTarget.dataset.tranId;

    if (wx.openBusinessView) {
      wx.openBusinessView({
        businessType: 'weappOrderConfirm',
        extraData: {
          merchant_id: merchId,
          merchant_trade_no: orderId,
          transaction_id: tranId
        },
        success() {

          wx.showLoading({ title: '正在处理...', mask: true });
          // 调用确认收货API
          wx.request({
            url: config.appletServer + '/appletOrderEndPoint/confirmReceipt',
            method: 'POST',
            data: JSON.stringify({ appid: config.appid, orId: orderId }),
            success: (res) => {
              wx.hideLoading();
              if (res.data.success) {
                wx.showToast({ title: '确认收货成功', icon: 'success' });
                // 刷新订单列表
                this.loadOrderList();
              } else {
                wx.showModal({ title: '确认失败', content: res.data.message || '确认收货失败' });
              }
            },
            fail: () => {
              wx.hideLoading();
              wx.showModal({ title: '请求失败', content: '网络异常，请稍后重试' });
            }
          });

        },
        fail() {
          //dosomething
        },
        complete() {
          //dosomething
        }
      });
    } else {
      //引导用户升级微信版本
    }


    // wx.showModal({
    //   title: '确认收货',
    //   content: '确认已收到商品吗？',
    //   success: (res) => {
    //     if (res.confirm) {
    //       wx.showLoading({ title: '正在处理...', mask: true });
    //       // 调用确认收货API
    //       wx.request({
    //         url: config.appletServer + '/appletOrderEndPoint/confirmReceipt',
    //         method: 'POST',
    //         data: JSON.stringify({ appid: config.appid, orId: orderId }),
    //         success: (res) => {
    //           wx.hideLoading();
    //           if (res.data.success) {
    //             wx.showToast({ title: '确认收货成功', icon: 'success' });
    //             // 刷新订单列表
    //             this.loadOrderList();
    //           } else {
    //             wx.showModal({ title: '确认失败', content: res.data.message || '确认收货失败' });
    //           }
    //         },
    //         fail: () => {
    //           wx.hideLoading();
    //           wx.showModal({ title: '请求失败', content: '网络异常，请稍后重试' });
    //         }
    //       });

    //     }
    //   }
    // });

  },
  

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: '我的订单',
      path: '/pages/order/order'
    };
  },

  /**
   * 支付方式选择确认回调
   */
  onPaymentConfirm: function(e) {
    const { value: payStyle } = e.detail;
    const orderId = this.data.currentOrderId;
    
    // 保存选择的支付方式
    this.setData({
      selectedPaymentMethod: payStyle,
      showPaymentSelector: false
    });
    
    // 调用立即付款接口，传递支付方式
    wx.showLoading({
      title: '正在处理...',
      mask: true
    });
    
    var requestData = {
      appid: config.appid,
      outTradeNo: orderId,
      payStyle: payStyle // 传递支付方式
    };
    // console.log("重新支付requestData：", requestData);
    
    wx.request({
      url: config.appletServer + '/appletOrderEndPoint/duplicateUserOrder',
      method: "POST",
      data: JSON.stringify(requestData),
      success: (res) => {
        wx.hideLoading();
        
         const data = res.data;
         //console.log("支付结果:", res.data);
        
         if (data.success) {

           // 微信支付
            wx.requestPayment({
              'timeStamp': data.data.timeStamp,
              'nonceStr': data.data.nonceStr,
              'package': data.data.package,
              'signType': data.data.signType,
              'paySign': data.data.paySign,
              'success': (res) => {
               // console.log('支付成功:', res);
                 
                this.loadOrderList();

              },
              'fail': function (res) {
               // console.log('支付失败:', res);
                wx.showToast({
                  icon: "none",
                  title: "微信支付失败", //提示文字
                  duration: 2000, //显示时长
                  mask: true //是否显示透明蒙层，防止触摸穿透，默认：false 
                });
                

              },
              'complete': function (res) {
               // console.log('支付完成:', res);
              }
            });

        } else {
          // 支付失败
          wx.showModal({
            title: '支付失败',
            showCancel: false,
            content: data.message || '支付处理失败，请稍后重试'
          });
        }

      },
      fail: (res) => {
        wx.hideLoading();
        wx.showModal({
          title: '请求失败',
          showCancel: false,
          content: '网络异常，请稍后重试'
        });
      }
    });
  },

  /**
   * 支付方式选择取消回调
   */
  onPaymentCancel: function() {
    // 隐藏支付方式选择弹框
    this.setData({
      showPaymentSelector: false,
      currentOrderId: ''
    });
  },
  
  /**
   * 再次购买
   */
  onRebuy: function(e) {
   // console.log('再次购买参数:', e.currentTarget.dataset);
    const orId = e.currentTarget.dataset.orderId;
   // console.log('再次购买订单ID:', orId);
    
    // 从订单列表中找到对应的订单
    const order = this.data.orderList.find(order => order.orId === orId);
    if (!order) {
      wx.showToast({
        title: '未找到订单信息',
        icon: 'none'
      });
      return;
    }
    
    // 将商品添加到购物车
    const goodsList = order.appletOrderDetailsVOList;
    if (!goodsList || goodsList.length === 0) {
      wx.showToast({
        title: '没有可购买的商品',
        icon: 'none'
      });
      return;
    }
    
    let cart = wx.getStorageSync('cartItems') || [];
    
    goodsList.forEach(goods => {
      // 确保商品有必要的字段
      if (!goods.goodsId && !goods.goodsDetailsId) return;
      
      const goodsId = goods.goodsDetailsId || goods.goodsId;
      const goodsName = goods.goodsName || '未知商品';
      const goodsSpec = goods.goodsDetailName || '';
      const goodsPrice = goods.displayPrice || goods.goodsDetailPrice || goods.goodsPrice || 0;
      const goodsQuantity = Number(goods.goodsNumber) || 1;
      
      const existingItem = cart.find(item => 
        item.id === goodsId && item.spec === goodsSpec
      );
      
      if (existingItem) {
        // 如果商品已存在，增加数量
        existingItem.quantity += goodsQuantity;
      } else {
        // 如果商品不存在，添加到购物车
        cart.push({
          id: goodsId,
          name: goodsName,
          spec: goodsSpec,
          price: goodsPrice,
          quantity: goodsQuantity,
          image: goods.goodsImage || '',
          selected: true
        });
      }
    });
    
    wx.setStorageSync('cartItems', cart);
    
    // 跳转到购物车页面
    wx.switchTab({
      url: '/pages/cart/cart'
    });
    
    wx.showToast({
      title: '商品已加入购物车',
      icon: 'success'
    });
  },
  

  /**
   * 取消订单
   */
  onCancelOrder(e) {
    const orderId = e.currentTarget.dataset.orderId;
    wx.showModal({
      title: '取消订单',
      content: '确定要取消订单吗？',
      success: (res) => {
        if (res.confirm) {
          // 第二步：输入退款原因
          wx.showModal({
            title: '取消原因',
            editable: true,
            placeholderText: '请输入取消原因',
            success: (reasonRes) => {
              if (reasonRes.confirm) {
                const refundReason = reasonRes.content || '用户申请取消';
                
                // 显示加载提示
                wx.showLoading({ title: '正在处理...', mask: true });

                var requestData = {
                  appid: config.appid,
                  outTradeNo: orderId,
                  refundReason: refundReason
                };
               // console.log("申请取消requestData:", requestData);

                // 调用退款API
                wx.request({
                  url: config.appletServer + '/appletOrderEndPoint/appletRefundWxOrder',
                  method: 'POST',
                  data: JSON.stringify(requestData),
                  success: (apiRes) => {
                    wx.hideLoading();
                    if (apiRes.data.success) {
                      wx.showToast({ title: '申请取消成功', icon: 'success' });
                      // 重置页码为1，确保获取最新的订单数据
                      this.setData({
                        pageNumber: 1
                      });
                      // 刷新订单列表
                      this.loadOrderList();
                    } else {
                      wx.showModal({ title: '申请失败', content: apiRes.data.message || '申请取消失败' });
                    }
                  },
                  fail: () => {
                    wx.hideLoading();
                    wx.showModal({ title: '请求失败', content: '网络异常，请稍后重试' });
                  }
                });
              }
            }
          });
        }
      }
    });
  },

  /**
   * 申请退款
   */
  onRefundOrder: function(e) {
    const orderId = e.currentTarget.dataset.orderId;
    // console.log('申请退款订单ID:', orderId);
    
    // 第一步：确认是否退款
    wx.showModal({
      title: '申请退款',
      content: '确定要申请退款吗？',
      success: (res) => {
        if (res.confirm) {
          // 第二步：输入退款原因
          wx.showModal({
            title: '退款原因',
            editable: true,
            placeholderText: '请输入退款原因',
            success: (reasonRes) => {
              if (reasonRes.confirm) {
                const refundReason = reasonRes.content || '用户申请退款';
                
                // 显示加载提示
                wx.showLoading({ title: '正在处理...', mask: true });

                var requestData = {
                  appid: config.appid,
                  outTradeNo: orderId,
                  refundReason: refundReason
                };
                // console.log("申请退款requestData:", requestData);

                // 调用退款API
                wx.request({
                  url: config.appletServer + '/appletOrderEndPoint/appletRefundWxOrder',
                  method: 'POST',
                  data: JSON.stringify(requestData),
                  success: (apiRes) => {
                    wx.hideLoading();
                    if (apiRes.data.success) {
                      wx.showToast({ title: '申请退款成功', icon: 'success' });
                      // 重置页码为1，确保获取最新的订单数据
                      this.setData({
                        pageNumber: 1
                      });
                      // 刷新订单列表
                      this.loadOrderList();
                    } else {
                      wx.showModal({ title: '申请失败', content: apiRes.data.message || '申请退款失败' });
                    }
                  },
                  fail: () => {
                    wx.hideLoading();
                    wx.showModal({ title: '请求失败', content: '网络异常，请稍后重试' });
                  }
                });
              }
            }
          });
        }
      }
    });
  }
})