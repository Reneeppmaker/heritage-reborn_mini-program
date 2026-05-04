"use strict";
const common_vendor = require("../../../common/vendor.js");
const config = require("../../../config.js");
const _sfc_main = {
  data() {
    return {
      currentTab: "all",
      tabs: [
        { name: "全部", value: "all" },
        { name: "待付款", value: "pending" },
        { name: "待发货", value: "shipping" },
        { name: "待收货", value: "receiving" },
        { name: "已完成", value: "completed" },
        { name: "已取消", value: "cancelled" }
      ],
      orders: [
        {
          id: "202603150001",
          status: "pending",
          statusText: "待付款",
          totalPrice: "299",
          totalCount: 1,
          createTime: "2026-03-15 14:30",
          goodsList: [
            {
              id: 1,
              name: "松鹤延年",
              artist: "李慧珍",
              price: "299",
              count: 1,
              image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png"
            }
          ]
        },
        {
          id: "202603100002",
          status: "completed",
          statusText: "已完成",
          totalPrice: "558",
          totalCount: 2,
          createTime: "2026-03-10 10:15",
          goodsList: [
            {
              id: 2,
              name: "瑶族盘王印",
              artist: "盘秀英",
              price: "399",
              count: 1,
              image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png"
            },
            {
              id: 4,
              name: "福字剪纸",
              artist: "李慧珍",
              price: "99",
              count: 1,
              image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/fuzijianzhi.png"
            }
          ]
        },
        {
          id: "202603050003",
          status: "shipping",
          statusText: "待发货",
          totalPrice: "159",
          totalCount: 1,
          createTime: "2026-03-05 16:20",
          goodsList: [
            {
              id: 3,
              name: "双凤朝阳花灯",
              artist: "陈光明",
              price: "159",
              count: 1,
              image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png"
            }
          ]
        },
        {
          id: "202602280004",
          status: "receiving",
          statusText: "待收货",
          totalPrice: "259",
          totalCount: 1,
          createTime: "2026-02-28 09:45",
          goodsList: [
            {
              id: 5,
              name: "瑶族长鼓舞",
              artist: "盘秀英",
              price: "259",
              count: 1,
              image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/changguwu.png"
            }
          ]
        }
      ],
      userId: null,
      loading: false
    };
  },
  computed: {
    filteredOrders() {
      if (this.currentTab === "all")
        return this.orders;
      return this.orders.filter((order) => order.status === this.currentTab);
    }
  },
  onLoad() {
    this.userId = common_vendor.index.getStorageSync("userId") || 1;
    this.loadOrders();
  },
  onPullDownRefresh() {
    this.loadOrders(false, () => {
      common_vendor.index.stopPullDownRefresh();
    });
  },
  methods: {
    loadOrders(append = false, callback) {
      this.loading = true;
      const status = this.currentTab === "all" ? "" : this.currentTab;
      common_vendor.index.request({
        url: config.API_BASE_URL + "/order/list",
        method: "GET",
        data: { userId: this.userId, status },
        timeout: 5e3,
        success: (res) => {
          this.loading = false;
          if (res.data && res.data.code === 200 && res.data.data) {
            const newOrders = res.data.data.map((order) => ({
              id: order.orderNo,
              status: order.status,
              statusText: this.getStatusText(order.status),
              totalPrice: order.totalAmount,
              totalCount: order.totalCount,
              createTime: order.createTime,
              goodsList: order.items.map((item) => ({
                id: item.goodsId,
                name: item.goodsName,
                artist: item.artist,
                price: item.price,
                count: item.quantity,
                image: item.image
              }))
            }));
            this.orders = newOrders;
            common_vendor.index.setStorageSync("ordersList", this.orders);
            this.updateOrderCount();
          } else {
            this.loadLocalOrders();
          }
        },
        fail: (err) => {
          this.loading = false;
          common_vendor.index.__f__("log", "at pages/mine/trade/orders.vue:211", "请求后端失败，使用本地数据", err);
          const savedOrders = common_vendor.index.getStorageSync("ordersList");
          if (savedOrders && savedOrders.length > 0) {
            this.orders = savedOrders;
            this.updateOrderCount();
            common_vendor.index.__f__("log", "at pages/mine/trade/orders.vue:218", "使用本地订单数据，数量:", this.orders.length);
          } else {
            this.loadLocalOrders();
          }
        },
        complete: () => {
          callback && callback();
        }
      });
    },
    // 新增：更新订单数量统计的方法
    updateOrderCount() {
      const orderCount = this.orders.length;
      const stats = common_vendor.index.getStorageSync("userStats") || {};
      stats.orders = orderCount;
      common_vendor.index.setStorageSync("userStats", stats);
      common_vendor.index.$emit("updateOrderCount", { count: orderCount });
    },
    loadLocalOrders() {
      const savedOrders = common_vendor.index.getStorageSync("ordersList");
      if (savedOrders && savedOrders.length > 0) {
        this.orders = savedOrders;
        common_vendor.index.__f__("log", "at pages/mine/trade/orders.vue:248", "从本地加载订单列表，数量:", this.orders.length);
      } else {
        const mockOrders = [
          {
            id: "202603150001",
            status: "pending",
            statusText: "待付款",
            totalPrice: 299,
            totalCount: 1,
            createTime: "2026-03-15 14:30",
            goodsList: [{ id: 1, name: "松鹤延年", artist: "李慧珍", price: 299, count: 1, image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png" }]
          },
          {
            id: "202603100002",
            status: "completed",
            statusText: "已完成",
            totalPrice: 558,
            totalCount: 2,
            createTime: "2026-03-10 10:15",
            goodsList: [
              { id: 2, name: "瑶族盘王印", artist: "盘秀英", price: 399, count: 1, image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png" },
              { id: 4, name: "福字剪纸", artist: "李慧珍", price: 99, count: 1, image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/fuzijianzhi.png" }
            ]
          },
          {
            id: "202603050003",
            status: "shipping",
            statusText: "待发货",
            totalPrice: 159,
            totalCount: 1,
            createTime: "2026-03-05 16:20",
            goodsList: [{ id: 3, name: "双凤朝阳花灯", artist: "陈光明", price: 159, count: 1, image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png" }]
          },
          {
            id: "202602280004",
            status: "receiving",
            statusText: "待收货",
            totalPrice: 259,
            totalCount: 1,
            createTime: "2026-02-28 09:45",
            goodsList: [{ id: 5, name: "瑶族长鼓舞", artist: "盘秀英", price: 259, count: 1, image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/changguwu.png" }]
          }
        ];
        this.orders = mockOrders;
        common_vendor.index.setStorageSync("ordersList", this.orders);
      }
      this.updateOrderCount();
    },
    getStatusText(status) {
      const map = { pending: "待付款", shipping: "待发货", receiving: "待收货", completed: "已完成", cancelled: "已取消" };
      return map[status] || status;
    },
    getStatusClass(status) {
      const map = {
        pending: "status-pending",
        shipping: "status-shipping",
        receiving: "status-receiving",
        completed: "status-completed",
        cancelled: "status-cancelled"
      };
      return map[status] || "";
    },
    switchTab(tab) {
      this.currentTab = tab;
      this.loadOrders();
    },
    goOrderDetail(order) {
      common_vendor.index.navigateTo({ url: `/pages/mine/trade/orderDetail?id=${order.id}` });
    },
    // 取消订单
    cancelOrder(order) {
      common_vendor.index.showModal({
        title: "提示",
        content: "确定要取消该订单吗？",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.showLoading({ title: "取消中..." });
            const index = this.orders.findIndex((o) => o.id === order.id);
            if (index !== -1) {
              this.orders.splice(index, 1);
            }
            common_vendor.index.setStorageSync("ordersList", this.orders);
            this.updateOrderCount();
            common_vendor.index.$emit("refreshUserStats");
            common_vendor.index.request({
              url: config.API_BASE_URL + "/order/cancel",
              method: "POST",
              data: { orderId: order.id },
              complete: () => {
                common_vendor.index.hideLoading();
                common_vendor.index.showToast({ title: "已取消订单", icon: "success" });
              }
            });
          }
        }
      });
    },
    payOrder(order) {
      common_vendor.index.showToast({ title: "模拟支付成功", icon: "success" });
    },
    reviewOrder(order) {
      common_vendor.index.navigateTo({ url: `/pages/mine/trade/review?orderId=${order.id}` });
    },
    buyAgain(order) {
      common_vendor.index.showToast({ title: "已加入购物车", icon: "success" });
    },
    goShopping() {
      common_vendor.index.switchTab({ url: "/pages/mall/mall" });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.f($data.tabs, (item, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(item.name),
        b: $data.currentTab === item.value
      }, $data.currentTab === item.value ? {} : {}, {
        c: $data.currentTab === item.value ? 1 : "",
        d: item.value,
        e: common_vendor.o(($event) => $options.switchTab(item.value), item.value)
      });
    }),
    b: $options.filteredOrders.length > 0
  }, $options.filteredOrders.length > 0 ? {
    c: common_vendor.f($options.filteredOrders, (order, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(order.statusText),
        b: common_vendor.n($options.getStatusClass(order.status)),
        c: common_vendor.f(order.goodsList, (goods, k1, i1) => {
          return {
            a: goods.image,
            b: common_vendor.t(goods.name),
            c: common_vendor.t(goods.artist),
            d: common_vendor.t(goods.price),
            e: common_vendor.t(goods.count),
            f: goods.id
          };
        }),
        d: common_vendor.t(order.totalCount),
        e: common_vendor.t(order.totalPrice),
        f: order.status === "pending"
      }, order.status === "pending" ? {
        g: common_vendor.o(($event) => $options.cancelOrder(order), order.id)
      } : {}, {
        h: order.status === "pending"
      }, order.status === "pending" ? {
        i: common_vendor.o(($event) => $options.payOrder(order), order.id)
      } : {}, {
        j: order.status === "completed"
      }, order.status === "completed" ? {
        k: common_vendor.o(($event) => $options.reviewOrder(order), order.id)
      } : {}, {
        l: order.status === "completed"
      }, order.status === "completed" ? {
        m: common_vendor.o(($event) => $options.buyAgain(order), order.id)
      } : {}, {
        n: order.id,
        o: common_vendor.o(($event) => $options.goOrderDetail(order), order.id)
      });
    })
  } : {
    d: common_vendor.o((...args) => $options.goShopping && $options.goShopping(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-fc4053ec"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/trade/orders.js.map
