"use strict";
const common_vendor = require("../../../common/vendor.js");
const config = require("../../../config.js");
const _sfc_main = {
  data() {
    return {
      cartList: [
        {
          id: 1,
          name: "松鹤延年",
          artist: "李慧珍",
          price: "299",
          quantity: 1,
          selected: true,
          image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png"
        },
        {
          id: 3,
          name: "双凤朝阳花灯",
          artist: "陈光明",
          price: "159",
          quantity: 2,
          selected: true,
          image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png"
        }
      ]
    };
  },
  computed: {
    isAllSelected() {
      return this.cartList.length > 0 && this.cartList.every((item) => item.selected);
    },
    selectedCount() {
      return this.cartList.filter((item) => item.selected).reduce((sum, item) => sum + item.quantity, 0);
    },
    totalPrice() {
      return this.cartList.filter((item) => item.selected).reduce((sum, item) => sum + item.price * item.quantity, 0);
    },
    onShow() {
      this.loadCartList();
    }
  },
  methods: {
    // 加载购物车列表
    loadCartList() {
      const userId = common_vendor.index.getStorageSync("userId") || 1;
      common_vendor.index.showLoading({ title: "加载中..." });
      common_vendor.index.request({
        url: config.API_BASE_URL + "/cart/list",
        method: "GET",
        data: { userId },
        timeout: 5e3,
        success: (res) => {
          common_vendor.index.hideLoading();
          if (res.data && res.data.code === 200 && res.data.data) {
            this.cartList = res.data.data.map((item) => ({
              id: item.id,
              name: item.goodsName,
              artist: item.artist || "非遗匠人",
              price: item.price,
              quantity: item.quantity,
              selected: item.selected !== false,
              image: item.image || "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png"
            }));
          } else {
            this.loadLocalCart();
          }
        },
        fail: (err) => {
          common_vendor.index.hideLoading();
          common_vendor.index.__f__("log", "at pages/mine/trade/cart.vue:122", "请求后端失败，使用本地数据", err);
          this.loadLocalCart();
        }
      });
    },
    // 本地备用数据
    loadLocalCart() {
      const localCart = common_vendor.index.getStorageSync("cartList");
      if (localCart && localCart.length) {
        this.cartList = localCart;
      } else {
        this.cartList = [
          {
            id: 1,
            name: "松鹤延年",
            artist: "李慧珍",
            price: 299,
            quantity: 1,
            selected: true,
            image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png"
          },
          {
            id: 3,
            name: "双凤朝阳花灯",
            artist: "陈光明",
            price: 159,
            quantity: 2,
            selected: true,
            image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png"
          }
        ];
      }
    },
    // 保存到本地
    saveCartToLocal() {
      common_vendor.index.setStorageSync("cartList", this.cartList);
    },
    // 同步到后端
    syncCartToServer() {
      const userId = common_vendor.index.getStorageSync("userId") || 1;
      common_vendor.index.request({
        url: config.API_BASE_URL + "/cart/sync",
        method: "POST",
        data: {
          userId,
          cartList: this.cartList.map((item) => ({
            goodsId: item.id,
            quantity: item.quantity,
            selected: item.selected
          }))
        }
      });
    },
    toggleSelect(item) {
      item.selected = !item.selected;
      this.saveCartToLocal();
      this.syncCartToServer();
    },
    selectAll() {
      const newStatus = !this.isAllSelected;
      this.cartList.forEach((item) => item.selected = newStatus);
      this.saveCartToLocal();
      this.syncCartToServer();
    },
    increaseQuantity(item) {
      item.quantity++;
      this.saveCartToLocal();
      this.syncCartToServer();
    },
    decreaseQuantity(item) {
      if (item.quantity > 1) {
        item.quantity--;
        this.saveCartToLocal();
        this.syncCartToServer();
      } else {
        common_vendor.index.showModal({
          title: "提示",
          content: "确定要删除该商品吗？",
          success: (res) => {
            if (res.confirm) {
              const index = this.cartList.indexOf(item);
              this.cartList.splice(index, 1);
              this.saveCartToLocal();
              this.syncCartToServer();
            }
          }
        });
      }
    },
    checkout() {
      const selectedItems = this.cartList.filter((item) => item.selected);
      if (selectedItems.length === 0) {
        common_vendor.index.showToast({ title: "请选择商品", icon: "none" });
        return;
      }
      const goodsIds = selectedItems.map((item) => item.id).join(",");
      common_vendor.index.navigateTo({
        url: `/pages/mine/trade/orderDetail?goodsIds=${goodsIds}`
      });
    },
    goShopping() {
      common_vendor.index.switchTab({ url: "/pages/mall/mall" });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.cartList.length > 0
  }, $data.cartList.length > 0 ? {
    b: common_vendor.f($data.cartList, (item, k0, i0) => {
      return common_vendor.e({
        a: item.selected
      }, item.selected ? {} : {}, {
        b: item.selected ? 1 : "",
        c: common_vendor.o(($event) => $options.toggleSelect(item), item.id),
        d: item.image,
        e: common_vendor.t(item.name),
        f: common_vendor.t(item.artist),
        g: common_vendor.t(item.price),
        h: common_vendor.o(($event) => $options.decreaseQuantity(item), item.id),
        i: common_vendor.t(item.quantity),
        j: common_vendor.o(($event) => $options.increaseQuantity(item), item.id),
        k: item.id
      });
    })
  } : {
    c: common_vendor.o((...args) => $options.goShopping && $options.goShopping(...args))
  }, {
    d: $data.cartList.length > 0
  }, $data.cartList.length > 0 ? common_vendor.e({
    e: $options.isAllSelected
  }, $options.isAllSelected ? {} : {}, {
    f: $options.isAllSelected ? 1 : "",
    g: common_vendor.o((...args) => $options.selectAll && $options.selectAll(...args)),
    h: common_vendor.t($options.totalPrice),
    i: common_vendor.t($options.selectedCount),
    j: common_vendor.o((...args) => $options.checkout && $options.checkout(...args))
  }) : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-12e9da4b"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/trade/cart.js.map
