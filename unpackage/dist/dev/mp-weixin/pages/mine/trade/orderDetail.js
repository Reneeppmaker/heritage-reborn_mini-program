"use strict";
const common_vendor = require("../../../common/vendor.js");
const config = require("../../../config.js");
const _sfc_main = {
  data() {
    return {
      orderId: "",
      order: {
        id: "",
        status: "pending",
        statusText: "待付款",
        totalPrice: "0",
        createTime: "",
        payTime: "",
        shipTime: "",
        goodsList: [],
        address: {},
        logistics: {}
      }
    };
  },
  onLoad(options) {
    if (options.id) {
      this.orderId = options.id;
      this.loadOrderDetail();
    }
  },
  methods: {
    loadOrderDetail() {
      common_vendor.index.showLoading({ title: "加载中..." });
      common_vendor.index.request({
        url: config.API_BASE_URL + "/order/detail",
        method: "GET",
        data: { orderId: this.orderId },
        timeout: 5e3,
        success: (res) => {
          common_vendor.index.hideLoading();
          if (res.data && res.data.code === 200 && res.data.data) {
            const order = res.data.data;
            this.order = {
              id: order.orderNo,
              status: order.status,
              statusText: this.getStatusText(order.status),
              totalPrice: order.totalAmount,
              createTime: order.createTime,
              payTime: order.payTime,
              shipTime: order.shipTime,
              goodsList: order.items.map((item) => ({
                id: item.goodsId,
                name: item.goodsName,
                artist: item.artist,
                price: item.price,
                count: item.quantity,
                image: item.image
              })),
              address: order.address,
              logistics: order.logistics
            };
          } else {
            this.loadMockOrder();
          }
        },
        fail: (err) => {
          common_vendor.index.hideLoading();
          common_vendor.index.__f__("log", "at pages/mine/trade/orderDetail.vue:148", "请求后端失败，使用模拟数据", err);
          this.loadMockOrder();
        }
      });
    },
    loadMockOrder() {
      const ordersList = this.getMockOrders();
      const order = ordersList.find((item) => item.id === this.orderId);
      if (order) {
        this.order = order;
      } else {
        common_vendor.index.showToast({ title: "订单不存在", icon: "none" });
        setTimeout(() => {
          common_vendor.index.navigateBack();
        }, 1500);
      }
    },
    getStatusText(status) {
      const map = {
        pending: "待付款",
        shipping: "待发货",
        receiving: "待收货",
        completed: "已完成",
        cancelled: "已取消"
      };
      return map[status] || status;
    },
    // 模拟订单数据（实际应该从全局状态或接口获取）
    getMockOrders() {
      return [
        {
          id: "202603150001",
          status: "pending",
          statusText: "待付款",
          totalPrice: "299",
          totalCount: 1,
          createTime: "2026-03-15 14:30",
          payTime: "",
          shipTime: "",
          goodsList: [
            {
              id: 1,
              name: "松鹤延年",
              artist: "李慧珍",
              price: "299",
              count: 1,
              image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png"
            }
          ],
          address: {
            name: "张三",
            phone: "13800138000",
            fullAddress: "广东省广州市天河区珠江新城XX路XX号"
          },
          logistics: {
            company: "顺丰速运",
            trackingNo: "SF1234567890"
          }
        },
        {
          id: "202603100002",
          status: "completed",
          statusText: "已完成",
          totalPrice: "558",
          totalCount: 2,
          createTime: "2026-03-10 10:15",
          payTime: "2026-03-10 10:20",
          shipTime: "2026-03-11 09:00",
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
          ],
          address: {
            name: "李四",
            phone: "13900139000",
            fullAddress: "北京市朝阳区XX路XX号"
          },
          logistics: {
            company: "中通快递",
            trackingNo: "ZT1234567890"
          }
        },
        {
          id: "202603050003",
          status: "shipping",
          statusText: "待发货",
          totalPrice: "159",
          totalCount: 1,
          createTime: "2026-03-05 16:20",
          payTime: "2026-03-05 16:25",
          shipTime: "",
          goodsList: [
            {
              id: 3,
              name: "双凤朝阳花灯",
              artist: "陈光明",
              price: "159",
              count: 1,
              image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png"
            }
          ],
          address: {
            name: "王五",
            phone: "13700137000",
            fullAddress: "上海市浦东新区XX路XX号"
          },
          logistics: {}
        },
        {
          id: "202602280004",
          status: "receiving",
          statusText: "待收货",
          totalPrice: "259",
          totalCount: 1,
          createTime: "2026-02-28 09:45",
          payTime: "2026-02-28 09:50",
          shipTime: "2026-03-01 14:30",
          goodsList: [
            {
              id: 5,
              name: "瑶族长鼓舞",
              artist: "盘秀英",
              price: "259",
              count: 1,
              image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/changguwu.png"
            }
          ],
          address: {
            name: "赵六",
            phone: "13600136000",
            fullAddress: "深圳市南山区XX路XX号"
          },
          logistics: {
            company: "圆通速递",
            trackingNo: "YT1234567890"
          }
        }
      ];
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
    getStatusIcon(status) {
      const map = {
        pending: "⏰",
        shipping: "📦",
        receiving: "🚚",
        completed: "✅",
        cancelled: "❌"
      };
      return map[status] || "📝";
    },
    getStatusDesc(status) {
      const map = {
        pending: "请尽快完成支付，超时订单将自动取消",
        shipping: "商家正在准备您的商品，请耐心等待",
        receiving: "商品已发出，请留意物流信息",
        completed: "订单已完成，感谢您的购买",
        cancelled: "订单已取消"
      };
      return map[status] || "";
    },
    cancelOrder() {
      common_vendor.index.showModal({
        title: "提示",
        content: "确定要取消该订单吗？",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.showLoading({ title: "取消中..." });
            const ordersList = common_vendor.index.getStorageSync("ordersList") || [];
            const orderIndex = ordersList.findIndex((o) => o.id === this.orderId);
            if (orderIndex !== -1) {
              ordersList.splice(orderIndex, 1);
              common_vendor.index.setStorageSync("ordersList", ordersList);
              common_vendor.index.$emit("refreshUserStats");
              common_vendor.index.$emit("updateOrderCount", { count: ordersList.length });
            }
            common_vendor.index.request({
              url: config.API_BASE_URL + "/order/cancel",
              method: "POST",
              data: { orderId: this.orderId },
              complete: () => {
                common_vendor.index.hideLoading();
                common_vendor.index.showToast({ title: "已取消订单", icon: "success" });
                setTimeout(() => {
                  common_vendor.index.navigateBack();
                }, 1500);
              }
            });
          }
        }
      });
    },
    payOrder() {
      common_vendor.index.request({
        url: config.API_BASE_URL + "/order/pay",
        method: "POST",
        data: { orderId: this.orderId },
        success: (res) => {
          if (res.data && res.data.code === 200) {
            common_vendor.index.showToast({ title: "支付成功", icon: "success" });
            setTimeout(() => {
              common_vendor.index.navigateBack();
            }, 1500);
          } else {
            common_vendor.index.showToast({ title: "模拟支付成功", icon: "success" });
            setTimeout(() => {
              common_vendor.index.navigateBack();
            }, 1500);
          }
        },
        fail: () => {
          common_vendor.index.showToast({ title: "模拟支付成功", icon: "success" });
          setTimeout(() => {
            common_vendor.index.navigateBack();
          }, 1500);
        }
      });
    },
    confirmReceive() {
      common_vendor.index.showModal({
        title: "提示",
        content: "确认已收到商品？",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.request({
              url: config.API_BASE_URL + "/order/confirm",
              method: "POST",
              data: { orderId: this.orderId },
              success: () => {
                common_vendor.index.showToast({ title: "确认收货成功", icon: "success" });
                setTimeout(() => {
                  common_vendor.index.navigateBack();
                }, 1500);
              },
              fail: () => {
                common_vendor.index.showToast({ title: "确认收货成功", icon: "success" });
                setTimeout(() => {
                  common_vendor.index.navigateBack();
                }, 1500);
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
    a: common_vendor.t($options.getStatusIcon($data.order.status)),
    b: common_vendor.t($data.order.statusText),
    c: common_vendor.t($options.getStatusDesc($data.order.status)),
    d: common_vendor.n($options.getStatusClass($data.order.status)),
    e: $data.order.address
  }, $data.order.address ? {
    f: common_vendor.t($data.order.address.name),
    g: common_vendor.t($data.order.address.phone),
    h: common_vendor.t($data.order.address.province),
    i: common_vendor.t($data.order.address.city),
    j: common_vendor.t($data.order.address.district),
    k: common_vendor.t($data.order.address.detail)
  } : {}, {
    l: common_vendor.f($data.order.goodsList, (goods, k0, i0) => {
      return {
        a: goods.image,
        b: common_vendor.t(goods.name),
        c: common_vendor.t(goods.artist),
        d: common_vendor.t(goods.price),
        e: common_vendor.t(goods.count),
        f: goods.id
      };
    }),
    m: common_vendor.t($data.order.id),
    n: common_vendor.t($data.order.createTime),
    o: $data.order.payTime
  }, $data.order.payTime ? {
    p: common_vendor.t($data.order.payTime)
  } : {}, {
    q: common_vendor.t($data.order.totalPrice),
    r: $data.order.status === "pending"
  }, $data.order.status === "pending" ? {
    s: common_vendor.o((...args) => $options.cancelOrder && $options.cancelOrder(...args)),
    t: common_vendor.o((...args) => $options.payOrder && $options.payOrder(...args))
  } : $data.order.status === "receiving" ? {
    w: common_vendor.o((...args) => $options.confirmReceive && $options.confirmReceive(...args))
  } : {}, {
    v: $data.order.status === "receiving"
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-f356c757"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/trade/orderDetail.js.map
