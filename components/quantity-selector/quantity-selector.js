Component({
  /**
   * 组件的属性列表
   */
  properties: {
    value: {
      type: [Number, String],
      value: 1
    },
    min: {
      type: Number,
      value: 1
    },
    max: {
      type: Number,
      value: 999
    },
    disabled: {
      type: Boolean,
      value: false
    },
    placeholder: {
      type: String,
      value: '1'
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    currentValue: ''
  },

  /**
   * 组件生命周期函数
   */
  lifetimes: {
    attached() {
      this.setData({
        currentValue: this.properties.value
      });
    }
  },

  /**
   * 组件属性监听器
   */
  observers: {
    'value': function(newVal) {
      this.setData({
        currentValue: newVal
      });
    }
  },

  /**
   * 组件的方法列表
   */
  methods: {
    /**
     * 减少数量
     */
    onDecrease() {
      let value = this.data.currentValue
      const min = this.properties.min
      
      // 如果当前数量是空字符串，默认设置为min
      if (value === '') {
        value = min
      } else if (value > min) {
        value -= 1
      }
      
      this.setData({
        currentValue: value
      })
      
      // 触发change事件
      this.triggerEvent('change', { value: value })
    },
    
    /**
     * 增加数量
     */
    onIncrease() {
      let value = this.data.currentValue
      const max = this.properties.max
      const min = this.properties.min
      
      // 如果当前数量是空字符串，默认设置为min-1，这样加1后就是min
      if (value === '') {
        value = min - 1
      }
      
      if (value < max) {
        value += 1
        this.setData({
          currentValue: value
        })
        
        // 触发change事件
        this.triggerEvent('change', { value: value })
      }
    },
    
    /**
     * 输入框变化处理
     */
    onInput(e) {
      const inputValue = e.detail.value
      const min = this.properties.min
      const max = this.properties.max
      let value
      
      // 支持用户清空输入框
      if (inputValue === '') {
        value = ''
      } else {
        value = parseInt(inputValue)
        
        if (isNaN(value) || value < min) {
          value = min
        } else if (value > max) {
          value = max
        }
      }
      
      this.setData({
        currentValue: value
      })
      
      // 触发change事件
      this.triggerEvent('change', { value: value })
    }
  }
})