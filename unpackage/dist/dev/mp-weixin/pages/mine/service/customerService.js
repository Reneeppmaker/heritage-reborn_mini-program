"use strict";
const common_vendor = require("../../../common/vendor.js");
const _sfc_main = {
  methods: {
    callHotline() {
      common_vendor.index.makePhoneCall({
        phoneNumber: "4008886688"
      });
    },
    startChat() {
      common_vendor.index.showModal({
        title: "在线客服",
        content: "客服小遗正在为您服务，请描述您的问题",
        confirmText: "开始咨询",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.showToast({
              title: "客服接入中",
              icon: "none"
            });
          }
        }
      });
    },
    goToFaq(type) {
      let title = "";
      switch (type) {
        case "order":
          title = "订单状态说明";
          break;
        case "refund":
          title = "退换货政策";
          break;
        case "shipping":
          title = "物流查询指南";
          break;
        case "payment":
          title = "支付方式说明";
          break;
      }
      common_vendor.index.showModal({
        title,
        content: "更多帮助请咨询在线客服",
        confirmText: "联系客服",
        success: (res) => {
          if (res.confirm) {
            this.startChat();
          }
        }
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.o((...args) => $options.callHotline && $options.callHotline(...args)),
    b: common_vendor.o((...args) => $options.startChat && $options.startChat(...args)),
    c: common_vendor.o(($event) => $options.goToFaq("order")),
    d: common_vendor.o(($event) => $options.goToFaq("refund")),
    e: common_vendor.o(($event) => $options.goToFaq("shipping")),
    f: common_vendor.o(($event) => $options.goToFaq("payment"))
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-6d026cef"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/service/customerService.js.map
