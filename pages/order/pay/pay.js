// pages/order/pay/pay.js
Page({
  /**
   * 页面的初始数据
   */
  data: {
    orderAmount: 0, // 订单金额
    availableCredit: 0, // 可用额度
    selectedPayment: 'wechat', // 默认选择微信支付
    orderId: '', // 订单ID
    orderData: null, // 完整的订单数据
    isLoading: false // 支付加载状态
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    // console.log("options:", options)
    // 从页面参数获取完整的订单数据
    if (options.orderData) {
      try {
        const orderData = JSON.parse(decodeURIComponent(options.orderData));
        this.setData({
          orderAmount: parseFloat(orderData.goodsTotal),
          orderId: orderData.orderId,
          orderData: orderData // 保存完整的订单数据
        });
      } catch (error) {
        console.error('解析订单数据失败:', error);
        // 如果解析失败，尝试从单独的参数获取
        if (options.orderAmount) {
          this.setData({
            orderAmount: parseFloat(options.orderAmount)
          });
        }
        if (options.orderId) {
          this.setData({
            orderId: options.orderId
          });
        }
      }
    }

    // 加载用户可用额度
    this.loadAvailableCredit();
  },

  /**
   * 加载用户可用额度
   */
  loadAvailableCredit: function () {
    // 模拟从本地存储获取可用额度
    const availableCredit = wx.getStorageSync('userCredit') || 1000.00;
    
    this.setData({
      availableCredit: availableCredit
    });
  },

  /**
   * 选择支付方式
   */
  onSelectPayment: function (e) {
    const paymentType = e.currentTarget.dataset.type;
    
    this.setData({
      selectedPayment: paymentType
    });
  },

  /**
   * 确认支付
   */
  onConfirmPayment: function () {
    const { selectedPayment, orderAmount, availableCredit, orderId } = this.data;

    // 检查是否选择了支付方式
    if (!selectedPayment) {
      wx.showToast({
        title: '请选择支付方式',
        icon: 'none'
      });
      return;
    }

    // 检查额度是否足够
    if (selectedPayment === 'credit' && orderAmount > availableCredit) {
      wx.showToast({
        title: '额度不足，请选择其他支付方式',
        icon: 'none'
      });
      return;
    }

    // 显示加载状态
    this.setData({
      isLoading: true
    });

    // 模拟支付流程
    setTimeout(() => {
      if (selectedPayment === 'wechat') {
        // 模拟微信支付
        this.simulateWechatPayment();
      } else if (selectedPayment === 'credit') {
        // 模拟额度支付
        this.simulateCreditPayment();
      }
    }, 1500);
  },

  /**
   * 模拟微信支付
   */
  simulateWechatPayment: function () {
    // 模拟微信支付API调用
    // 实际项目中，这里应该调用微信支付的API
    wx.showModal({
      title: '微信支付',
      content: '即将跳转到微信支付',
      showCancel: false,
      success: (res) => {
        // 模拟支付成功
        this.paymentSuccess();
      },
      fail: (err) => {
        this.paymentFailed('支付失败');
      }
    });
  },

  /**
   * 模拟额度支付
   */
  simulateCreditPayment: function () {
    const { orderAmount, availableCredit } = this.data;
    
    // 扣除额度
    const newCredit = availableCredit - orderAmount;
    
    // 保存新的额度到本地存储
    wx.setStorageSync('userCredit', newCredit);
    
    // 模拟支付成功
    this.paymentSuccess();
  },

  /**
   * 支付成功
   */
  paymentSuccess: function () {
    this.setData({
      isLoading: false
    });
    
    // 准备订单信息
    const { orderAmount, orderId, selectedPayment, orderData } = this.data;
    
    // 跳转到支付结果页面，传递完整的orderData
    wx.navigateTo({
      url: `/pages/order/pay/pay-result/pay-result?` +
           `isSuccess=true&` +
           `orderId=${orderId}&` +
           `amount=${orderAmount}&` +
           `paymentType=${selectedPayment}&` +
           `orderData=${encodeURIComponent(JSON.stringify(orderData))}`
    });
  },

  /**
   * 支付失败
   */
  paymentFailed: function (message) {
    this.setData({
      isLoading: false
    });
    
    // 准备订单信息
    const { orderAmount, orderId, selectedPayment, orderData } = this.data;
    const orderInfo = {
      orderId: orderId,
      amount: orderAmount,
      paymentType: selectedPayment
    };
    
    // 跳转到支付结果页面，传递完整的orderData
    wx.navigateTo({
      url: `/pages/order/pay/pay-result/pay-result?` +
           `isSuccess=false&` +
           `orderInfo=${encodeURIComponent(JSON.stringify(orderInfo))}&` +
           `orderData=${encodeURIComponent(JSON.stringify(orderData))}`
    });
  }
});
