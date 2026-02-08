// components/payment-selector/payment-selector.js
Component({
  /**
   * 组件的属性列表
   */
  properties: {
    show: {
      type: Boolean,
      value: false
    },
    selectedValue: {
      type: Number,
      value: 1 // 默认微信支付
    },
    auBookkeeping: {
      type: Boolean,
      value: false // 默认未开通赊账功能
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    paymentOptions: []
  },

  /**
   * 组件生命周期函数
   */
  lifetimes: {
    attached() {
      this.updatePaymentOptions();
    }
  },

  /**
   * 组件属性监听器
   */
  observers: {
    'auBookkeeping': function() {
      this.updatePaymentOptions();
    }
  },

  /**
   * 组件的方法列表
   */
  methods: {
    /**
     * 更新支付选项
     */
    updatePaymentOptions() {
      const auBookkeeping = this.data.auBookkeeping;
      
      const baseOptions = [
        {
          value: 1,
          name: '微信支付',
          icon: '/images/icons/Credit.png',
          desc: '安全快捷，推荐使用'
        }
      ];
      
      if (auBookkeeping) {
        baseOptions.push({
          value: 2,
          name: '额度支付',
          icon: '/images/icons/Credit1.png',
          desc: '先消费后付款'
        });
      }
      
      this.setData({
        paymentOptions: baseOptions
      });
    },

    /**
     * 阻止触摸移动穿透
     */
    preventTouchMove: function() {
      // 空函数，用于阻止事件冒泡
    },

    /**
     * 点击遮罩层
     */
    onMaskTap: function() {
      this.hide();
    },

    /**
     * 选择支付方式
     */
    onPaymentSelect: function(e) {
      const value = e.currentTarget.dataset.value;
      const name = e.currentTarget.dataset.name;
      
      this.setData({
        selectedValue: value,
        selectedName: name
      });
    },

    /**
     * 取消选择
     */
    onCancel: function() {
      this.hide();
      this.triggerEvent('cancel');
    },

    /**
     * 确认选择
     */
    onConfirm: function() {
      const { selectedValue, selectedName } = this.data;
      
      this.hide();
      this.triggerEvent('confirm', {
        value: selectedValue,
        name: selectedName
      });
    },

    /**
     * 显示组件
     */
    show: function() {
      this.setData({
        show: true
      });
    },

    /**
     * 隐藏组件
     */
    hide: function() {
      this.setData({
        show: false
      });
    }
  }
})