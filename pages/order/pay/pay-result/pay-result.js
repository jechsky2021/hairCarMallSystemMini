// pages/order/pay/pay-result/pay-result.js
Page({
  /**
   * 页面的初始数据
   */
  data: {
    isSuccess: true, // 默认支付成功
    orderInfo: null, // 订单信息
    orderData: null // 完整的订单数据
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    // 从页面参数获取支付结果和订单信息
    if (options.isSuccess !== undefined) {
      this.setData({
        isSuccess: options.isSuccess === 'true' || options.isSuccess === true
      });
    }

    // 解析完整的订单数据
    if (options.orderData) {
      try {
        const orderData = JSON.parse(decodeURIComponent(options.orderData));
        this.setData({
          orderData: orderData
        });
      } catch (error) {
        console.error('解析完整订单数据失败:', error);
      }
    }

    // 解析订单信息
    if (options.orderInfo) {
      try {
        const orderInfo = JSON.parse(decodeURIComponent(options.orderInfo));
        this.setData({
          orderInfo: {
            ...orderInfo
          }
        });
      } catch (error) {
        console.error('解析订单信息失败:', error);
        // 如果解析失败，尝试从单独的参数获取
        this.setOrderInfoFromParams(options);
      }
    } else {
      // 从单独的参数获取订单信息
      this.setOrderInfoFromParams(options);
    }
  },

  /**
   * 从单独的参数获取订单信息
   */
  setOrderInfoFromParams: function (params) {
    const orderInfo = {
      orderId: params.orderId || '',
      amount: params.amount ? parseFloat(params.amount) : 0,
      paymentType: params.paymentType || 'wechat'
    };

    this.setData({
      orderInfo: orderInfo
    });
  },

  /**
   * 查看订单
   */
  onViewOrder: function () {
    const { orderId } = this.data.orderInfo || {};
    const { orderData } = this.data;
    orderData.status = 'paid';
    
    // console.log('orderId:', orderId);
    // console.log('查看订单orderData:', orderData);
    
    // 更新本地存储中的订单列表
    if (orderId && orderData) {
      const orderList = wx.getStorageSync('orderList') || [];
      const updatedOrderList = orderList.map(order => {
        if (order.orderId === orderId) {
          // 更新订单状态为已支付
          return {
            ...order,
            status: 'paid'
          };
        }
        return order;
      });
      
      // 保存更新后的订单列表
      wx.setStorageSync('orderList', updatedOrderList);
      // console.log('本地存储的订单列表已更新');
    }

    if (orderId) {
      let url = `/pages/order/order-detail/order-detail?orderId=${orderId}`;
      
      if (orderData) {
        // 如果有完整的orderData，作为URL参数传递到订单详情页面
        url += `&orderData=${encodeURIComponent(JSON.stringify(orderData))}`;
      }
      
      // 跳转到订单详情页面
      wx.navigateTo({
        url: url
      });
    } else {
      // 跳转到订单列表页面
      wx.navigateTo({
        url: '/pages/order/order?type=paid'
      });
    }
  },

  /**
   * 重新支付
   */
  onRetryPayment: function () {
    const { orderInfo } = this.data;
    
    if (orderInfo) {
      // 跳转到支付页面，重新发起支付
      wx.navigateTo({
        url: `/pages/order/pay/pay?orderId=${orderInfo.orderId}&orderAmount=${orderInfo.amount}`
      });
    } else {
      // 跳转到首页
      wx.switchTab({
        url: '/pages/index/index'
      });
    }
  },

  /**
   * 返回首页
   */
  onBackHome: function () {
    wx.switchTab({
      url: '/pages/index/index'
    });
  }
});
