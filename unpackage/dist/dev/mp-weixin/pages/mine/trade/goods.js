"use strict";
const common_vendor = require("../../../common/vendor.js");
const config = require("../../../config.js");
const _sfc_main = {
  data() {
    return {
      myGoods: []
    };
  },
  onShow() {
    this.loadGoods();
  },
  methods: {
    loadGoods() {
      const userId = common_vendor.index.getStorageSync("userId") || 1;
      common_vendor.index.showLoading({ title: "加载中..." });
      common_vendor.index.request({
        url: config.API_BASE_URL + "/goods/myList",
        method: "GET",
        data: { userId },
        timeout: 5e3,
        success: (res) => {
          common_vendor.index.hideLoading();
          if (res.data && res.data.code === 200 && res.data.data) {
            this.myGoods = res.data.data;
          } else {
            this.myGoods = common_vendor.index.getStorageSync("myGoods") || [];
          }
        },
        fail: (err) => {
          common_vendor.index.hideLoading();
          common_vendor.index.__f__("log", "at pages/mine/trade/goods.vue:69", "请求后端失败，使用本地数据", err);
          this.myGoods = common_vendor.index.getStorageSync("myGoods") || [];
        }
      });
    },
    goPublish() {
      common_vendor.index.navigateTo({
        url: "/pages/mine/trade/publishGoods"
      });
    },
    goEdit(id) {
      common_vendor.index.navigateTo({
        url: `/pages/mine/trade/editGoods?id=${id}`
      });
    },
    deleteGoods(id) {
      common_vendor.index.showModal({
        title: "提示",
        content: "确定要删除该商品吗？删除后不可恢复",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.showLoading({ title: "删除中..." });
            common_vendor.index.request({
              url: config.API_BASE_URL + "/goods/delete",
              method: "POST",
              data: { id },
              success: (res2) => {
                common_vendor.index.hideLoading();
                if (res2.data && res2.data.code === 200) {
                  let myGoods = common_vendor.index.getStorageSync("myGoods") || [];
                  myGoods = myGoods.filter((item) => item.id != id);
                  common_vendor.index.setStorageSync("myGoods", myGoods);
                  this.loadGoods();
                  common_vendor.index.showToast({ title: "删除成功", icon: "success" });
                } else {
                  common_vendor.index.showToast({ title: "删除失败", icon: "none" });
                }
              },
              fail: () => {
                common_vendor.index.hideLoading();
                let myGoods = common_vendor.index.getStorageSync("myGoods") || [];
                myGoods = myGoods.filter((item) => item.id != id);
                common_vendor.index.setStorageSync("myGoods", myGoods);
                this.loadGoods();
                common_vendor.index.showToast({ title: "删除成功", icon: "success" });
              }
            });
          }
        }
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: !$data.myGoods.length
  }, !$data.myGoods.length ? {
    b: common_vendor.o((...args) => $options.goPublish && $options.goPublish(...args))
  } : {
    c: common_vendor.f($data.myGoods, (item, k0, i0) => {
      return {
        a: item.image,
        b: common_vendor.t(item.name),
        c: common_vendor.t(item.category),
        d: common_vendor.t(item.statusText),
        e: common_vendor.t(item.price),
        f: common_vendor.o(($event) => $options.goEdit(item.id), item.id),
        g: common_vendor.o(($event) => $options.deleteGoods(item.id), item.id),
        h: item.id
      };
    })
  }, {
    d: common_vendor.o((...args) => $options.goPublish && $options.goPublish(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-25342264"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/trade/goods.js.map
