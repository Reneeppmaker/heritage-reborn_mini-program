"use strict";
const common_vendor = require("../../../common/vendor.js");
const config = require("../../../config.js");
const _sfc_main = {
  data() {
    return {
      activeTab: 0,
      myComments: [],
      pendingComments: [],
      userId: null,
      loading: false
    };
  },
  onLoad() {
    this.userId = common_vendor.index.getStorageSync("userId") || 1;
  },
  onShow() {
    this.loadData();
  },
  onPullDownRefresh() {
    this.loadData();
    setTimeout(() => {
      common_vendor.index.stopPullDownRefresh();
    }, 1e3);
  },
  methods: {
    switchTab(index) {
      this.activeTab = index;
    },
    loadData() {
      this.loadMyComments();
      this.loadPendingComments();
    },
    // 加载我的评价列表
    loadMyComments() {
      common_vendor.index.showLoading({ title: "加载中..." });
      common_vendor.index.request({
        url: config.API_BASE_URL + "/review/myList",
        method: "GET",
        data: { userId: this.userId },
        header: {
          "Authorization": common_vendor.index.getStorageSync("token") || ""
        },
        timeout: 5e3,
        success: (res) => {
          common_vendor.index.hideLoading();
          if (res.data && res.data.code === 200 && res.data.data) {
            this.myComments = this.formatComments(res.data.data);
            common_vendor.index.setStorageSync("myComments", this.myComments);
          } else {
            this.loadLocalComments();
          }
        },
        fail: () => {
          common_vendor.index.hideLoading();
          this.loadLocalComments();
        }
      });
    },
    // 加载待评价列表
    loadPendingComments() {
      common_vendor.index.request({
        url: config.API_BASE_URL + "/order/pendingReview",
        method: "GET",
        data: { userId: this.userId },
        header: {
          "Authorization": common_vendor.index.getStorageSync("token") || ""
        },
        timeout: 5e3,
        success: (res) => {
          if (res.data && res.data.code === 200 && res.data.data) {
            this.pendingComments = res.data.data.map((item) => ({
              id: item.orderId,
              productId: item.goodsId,
              productName: item.goodsName,
              productPrice: item.price,
              productImage: item.image || "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png",
              orderTime: item.createTime
            }));
            common_vendor.index.setStorageSync("pendingComments", this.pendingComments);
          } else {
            this.loadLocalPending();
          }
        },
        fail: () => {
          this.loadLocalPending();
        }
      });
    },
    // 格式化评价数据
    formatComments(list) {
      return list.map((item) => ({
        id: item.id,
        productId: item.goodsId,
        productName: item.goodsName,
        productPrice: item.price,
        productImage: item.goodsImage || "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png",
        rating: item.rating,
        content: item.content,
        images: item.images || [],
        createTime: item.createTime,
        isReplied: !!item.reply,
        reply: item.reply
      }));
    },
    // 本地备用数据
    loadLocalComments() {
      const localComments = common_vendor.index.getStorageSync("myComments");
      if (localComments && localComments.length) {
        this.myComments = localComments;
      } else {
        this.myComments = [
          {
            id: 1,
            productId: 1,
            productName: "松鹤延年",
            productPrice: 299,
            productImage: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png",
            rating: 5,
            content: "剪纸非常精美，李奶奶的手艺太棒了！",
            images: [],
            createTime: "2026-03-15",
            isReplied: true,
            reply: "感谢您的喜爱！——李慧珍"
          },
          {
            id: 2,
            productId: 2,
            productName: "瑶族盘王印",
            productPrice: 399,
            productImage: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png",
            rating: 5,
            content: "刺绣做工精细，图案很有民族特色！",
            images: [],
            createTime: "2026-03-10",
            isReplied: false,
            reply: null
          }
        ];
      }
    },
    loadLocalPending() {
      const localPending = common_vendor.index.getStorageSync("pendingComments");
      if (localPending && localPending.length) {
        this.pendingComments = localPending;
      } else {
        this.pendingComments = [
          {
            id: 201,
            productId: 3,
            productName: "双凤朝阳花灯",
            productPrice: 159,
            productImage: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png",
            orderTime: "2026-03-20"
          }
        ];
      }
    },
    goToProductDetail(id) {
      common_vendor.index.navigateTo({
        url: `/pages/detail/detail?id=${id}`
      });
    },
    goToWriteComment(item) {
      common_vendor.index.navigateTo({
        url: `/pages/mine/interact/comments/write?orderId=${item.id}&productId=${item.productId}`
      });
    },
    deleteComment(id) {
      common_vendor.index.showModal({
        title: "提示",
        content: "确定要删除这条评价吗？",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.showLoading({ title: "删除中..." });
            common_vendor.index.request({
              url: config.API_BASE_URL + "/review/delete",
              method: "POST",
              data: { userId: this.userId, reviewId: id },
              header: {
                "Authorization": common_vendor.index.getStorageSync("token") || ""
              },
              success: (res2) => {
                common_vendor.index.hideLoading();
                if (res2.data && res2.data.code === 200) {
                  this.myComments = this.myComments.filter((item) => item.id !== id);
                  common_vendor.index.setStorageSync("myComments", this.myComments);
                  common_vendor.index.showToast({ title: "删除成功", icon: "success" });
                } else {
                  this.myComments = this.myComments.filter((item) => item.id !== id);
                  common_vendor.index.setStorageSync("myComments", this.myComments);
                  common_vendor.index.showToast({ title: "删除成功", icon: "success" });
                }
              },
              fail: () => {
                common_vendor.index.hideLoading();
                this.myComments = this.myComments.filter((item) => item.id !== id);
                common_vendor.index.setStorageSync("myComments", this.myComments);
                common_vendor.index.showToast({ title: "删除成功", icon: "success" });
              }
            });
          }
        }
      });
    },
    editComment(item) {
      common_vendor.index.navigateTo({
        url: `/pages/mine/interact/comments/edit?id=${item.id}`
      });
    },
    goToOrders() {
      common_vendor.index.navigateTo({
        url: "/pages/mine/trade/orders"
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.t($data.myComments.length),
    b: $data.activeTab === 0 ? 1 : "",
    c: common_vendor.o(($event) => $options.switchTab(0)),
    d: common_vendor.t($data.pendingComments.length),
    e: $data.activeTab === 1 ? 1 : "",
    f: common_vendor.o(($event) => $options.switchTab(1)),
    g: $data.activeTab === 0
  }, $data.activeTab === 0 ? common_vendor.e({
    h: common_vendor.f($data.myComments, (item, k0, i0) => {
      return common_vendor.e({
        a: item.productImage,
        b: common_vendor.t(item.productName),
        c: common_vendor.t(item.productPrice),
        d: common_vendor.o(($event) => $options.goToProductDetail(item.productId), item.id),
        e: common_vendor.t(item.isReplied ? "已回复" : "待回复"),
        f: common_vendor.n(item.isReplied ? "replied" : ""),
        g: common_vendor.f(5, (n, k1, i1) => {
          return {
            a: common_vendor.t(n <= item.rating ? "★" : "☆"),
            b: n
          };
        }),
        h: common_vendor.t(item.content),
        i: item.images && item.images.length
      }, item.images && item.images.length ? {
        j: common_vendor.f(item.images, (img, idx, i1) => {
          return {
            a: idx,
            b: img
          };
        })
      } : {}, {
        k: common_vendor.t(item.createTime),
        l: item.reply
      }, item.reply ? {
        m: common_vendor.t(item.reply)
      } : {}, {
        n: common_vendor.o(($event) => $options.deleteComment(item.id), item.id),
        o: common_vendor.o(($event) => $options.editComment(item), item.id),
        p: item.id
      });
    }),
    i: $data.myComments.length === 0
  }, $data.myComments.length === 0 ? {
    j: common_vendor.o((...args) => $options.goToOrders && $options.goToOrders(...args))
  } : {}) : {}, {
    k: $data.activeTab === 1
  }, $data.activeTab === 1 ? common_vendor.e({
    l: common_vendor.f($data.pendingComments, (item, k0, i0) => {
      return {
        a: item.productImage,
        b: common_vendor.t(item.productName),
        c: common_vendor.t(item.productPrice),
        d: common_vendor.o(($event) => $options.goToProductDetail(item.productId), item.id),
        e: common_vendor.o(($event) => $options.goToWriteComment(item), item.id),
        f: item.id
      };
    }),
    m: $data.pendingComments.length === 0
  }, $data.pendingComments.length === 0 ? {} : {}) : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-2f026663"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/interact/comments.js.map
