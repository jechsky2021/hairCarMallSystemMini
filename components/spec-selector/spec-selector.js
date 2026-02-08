Component({
  /**
   * 组件的属性列表
   */
  properties: {
    goodsDetail: {
      type: Object,
      value: {},
      observer: function(newVal) {
        if (newVal && newVal.skus) {
          // 当商品数据变化时，重新初始化SKU数量选择数组，使用正确的最小值
          const selectedSkus = newVal.skus.map(sku => {
            // 优先使用规格的gdMultiple，其次使用商品的gsMultiple，最后默认1
            return sku.gdMultiple || newVal.gsMultiple || 1;
          });
          this.setData({
            selectedSkus: selectedSkus
          });
        }
      }
    },
    visible: {
      type: Boolean,
      value: false,
      observer: function(newVal) {
        if (newVal) {
          this.setData({
            showSpecModal: true
          })
        } else {
          this.setData({
            showSpecModal: false
          })
        }
      }
    },
    selectedSkuIndex: {
      type: Number,
      value: 0,
      observer: function(newVal) {
        // 当外部传入选中规格索引时，更新组件内部状态
        if (newVal >= 0 && this.data.selectedSkus.length > newVal) {
          this.setData({
            selectedSkuIndex: newVal
          });
        }
      }
    },
    selectedQuantity: {
      type: Number,
      value: 1,
      observer: function(newVal) {
        // 当外部传入初始数量时，更新选中规格的数量
        if (newVal && this.data.selectedSkuIndex >= 0 && this.data.selectedSkus.length > this.data.selectedSkuIndex) {
          const selectedSkus = [...this.data.selectedSkus];
          selectedSkus[this.data.selectedSkuIndex] = newVal;
          this.setData({
            selectedSkus: selectedSkus
          });
        }
      }
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    showSpecModal: false,
    selectedSkuIndex: -1,
    selectedSkus: []
  },

  /**
   * 组件生命周期函数-在组件实例进入页面节点树时执行
   */
  attached: function() {
    const { goodsDetail, selectedSkuIndex,selectedQuantity } = this.properties;
    if (goodsDetail && goodsDetail.skus) {
      // 初始化SKU数量选择数组，使用正确的最小值
      // console.log("goodsDetail:",goodsDetail)
      const selectedSkus = goodsDetail.skus.map(sku => {
        // 优先使用规格的gdMultiple，其次使用商品的gsMultiple，最后默认1
        return sku.gdMultiple || goodsDetail.gsMultiple || 1;
      });
      // console.log("selectedSkus:",selectedSkus)
        
      const initialSelectedIndex = selectedSkuIndex >= 0 && selectedSkuIndex < goodsDetail.skus.length 
        ? selectedSkuIndex 
        : (goodsDetail.skus.length > 0 ? 0 : -1);

      // 如果传入了初始数量，设置到选中的规格项中
      if (selectedQuantity && initialSelectedIndex >= 0 && selectedSkus.length > initialSelectedIndex) {
        selectedSkus[initialSelectedIndex] = selectedQuantity;
      }
      
      this.setData({
        selectedSkus: selectedSkus,
        selectedSkuIndex: initialSelectedIndex
      });
    }
  },

  /**
   * 组件的方法列表
   */
  methods: {
    /**
     * 阻止触摸移动穿透
     */
    preventTouchMove: function() {
      // 空函数，用于阻止事件冒泡
    },

    /**
     * 隐藏规格选择弹框
     */
    hideSpecModal: function () {
      this.setData({
        showSpecModal: false
      })
      this.triggerEvent('close')
    },

    /**
     * 选择SKU项
     */
    selectSkuItem: function (e) {
      const skuIndex = e.currentTarget.dataset.skuIndex
      this.setData({
        selectedSkuIndex: skuIndex
      })
    },

    /**
     * 处理SKU数量变化
     */
    onSkuQuantityChange: function (e) {
      const { skuIndex } = e.currentTarget.dataset
      const value = e.detail.value
      
      // 更新selectedSkus数组
      const selectedSkus = [...this.data.selectedSkus]
      selectedSkus[skuIndex] = value
      
      // 当用户修改数量时，自动选择对应的规格项
      this.setData({
        selectedSkus: selectedSkus,
        selectedSkuIndex: skuIndex
      })
    },

    /**
     * 确认选择规格
     */
    confirmSelect: function () {
      const { goodsDetail } = this.properties
      const { selectedSkuIndex, selectedSkus } = this.data
      
      if (selectedSkuIndex >= 0 && selectedSkus[selectedSkuIndex] > 0) {
        const sku = goodsDetail.skus[selectedSkuIndex]
        const quantity = selectedSkus[selectedSkuIndex]
        
        // 触发选择完成事件，传递选中的SKU信息
        this.triggerEvent('select', {
          sku: sku,
          quantity: quantity
        })
        // 移除自动关闭弹框的逻辑，由父组件决定是否关闭
      } else {
        wx.showToast({
          title: '请选择商品规格和数量',
          icon: 'none'
        })
      }
    }
  }
})