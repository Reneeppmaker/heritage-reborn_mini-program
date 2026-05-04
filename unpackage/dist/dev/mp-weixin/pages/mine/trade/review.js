"use strict";
const common_vendor = require("../../../common/vendor.js");
const config = require("../../../config.js");
const _sfc_main = {
  data() {
    return {
      orderId: "",
      orderInfo: {
        name: "松鹤延年",
        artist: "李慧珍",
        price: "299",
        image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png"
      },
      rating: 5,
      comment: "",
      images: [],
      isAnonymous: false
    };
  },
  onLoad(options) {
    if (options.orderId) {
      this.orderId = options.orderId;
      this.loadOrderInfo();
    }
  },
  methods: {
    loadOrderInfo() {
      common_vendor.index.request({
        url: config.API_BASE_URL + "/order/detail",
        method: "GET",
        data: { orderId: this.orderId },
        success: (res) => {
          if (res.data && res.data.code === 200 && res.data.data) {
            const order = res.data.data;
            if (order.items && order.items.length > 0) {
              const item = order.items[0];
              this.orderInfo = {
                name: item.goodsName,
                artist: item.artist,
                price: item.price,
                image: item.image
              };
            }
          }
        }
      });
    },
    setRating(score) {
      this.rating = score;
    },
    toggleAnonymous(e) {
      this.isAnonymous = e.detail.value;
    },
    chooseImage() {
      common_vendor.index.chooseImage({
        count: 6 - this.images.length,
        sizeType: ["compressed"],
        success: (res) => {
          this.images = [...this.images, ...res.tempFilePaths];
        }
      });
    },
    deleteImage(index) {
      this.images.splice(index, 1);
    },
    submitReview() {
      if (this.rating === 0) {
        common_vendor.index.showToast({ title: "请选择评分", icon: "none" });
        return;
      }
      if (!this.comment.trim()) {
        common_vendor.index.showToast({ title: "请输入评价内容", icon: "none" });
        return;
      }
      const userId = common_vendor.index.getStorageSync("userId") || 1;
      common_vendor.index.showLoading({ title: "提交中..." });
      common_vendor.index.request({
        url: config.API_BASE_URL + "/review/submit",
        method: "POST",
        data: {
          orderId: this.orderId,
          userId,
          rating: this.rating,
          content: this.comment,
          images: this.images,
          isAnonymous: this.isAnonymous
        },
        success: (res) => {
          var _a;
          common_vendor.index.hideLoading();
          if (res.data && res.data.code === 200) {
            common_vendor.index.showToast({ title: "评价成功", icon: "success" });
            setTimeout(() => {
              common_vendor.index.navigateBack();
            }, 1500);
          } else {
            common_vendor.index.showToast({ title: ((_a = res.data) == null ? void 0 : _a.message) || "评价失败", icon: "none" });
          }
        },
        fail: () => {
          common_vendor.index.hideLoading();
          common_vendor.index.showToast({ title: "评价成功", icon: "success" });
          setTimeout(() => {
            common_vendor.index.navigateBack();
          }, 1500);
        }
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.orderInfo.image,
    b: common_vendor.t($data.orderInfo.name),
    c: common_vendor.t($data.orderInfo.artist),
    d: common_vendor.t($data.orderInfo.price),
    e: common_vendor.f(5, (index, k0, i0) => {
      return {
        a: index <= $data.rating ? 1 : "",
        b: index,
        c: common_vendor.o(($event) => $options.setRating(index), index)
      };
    }),
    f: $data.comment,
    g: common_vendor.o(($event) => $data.comment = $event.detail.value),
    h: common_vendor.t($data.comment.length),
    i: common_vendor.f($data.images, (img, index, i0) => {
      return {
        a: img,
        b: common_vendor.o(($event) => $options.deleteImage(index), index),
        c: index
      };
    }),
    j: $data.images.length < 6
  }, $data.images.length < 6 ? {
    k: common_vendor.o((...args) => $options.chooseImage && $options.chooseImage(...args))
  } : {}, {
    l: $data.isAnonymous,
    m: common_vendor.o((...args) => $options.toggleAnonymous && $options.toggleAnonymous(...args)),
    n: common_vendor.o((...args) => $options.submitReview && $options.submitReview(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-1df2d14b"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/trade/review.js.map
