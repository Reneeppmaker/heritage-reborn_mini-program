"use strict";
const common_vendor = require("../../../common/vendor.js");
const _sfc_main = {
  methods: {
    callUs() {
      common_vendor.index.makePhoneCall({
        phoneNumber: "4008886688"
      });
    },
    sendEmail() {
      common_vendor.index.setClipboardData({
        data: "contact@yimai.com",
        success: () => {
          common_vendor.index.showToast({
            title: "邮箱已复制",
            icon: "success"
          });
        }
      });
    },
    openOfficial() {
      common_vendor.index.showModal({
        title: "提示",
        content: "即将打开官方网站",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.showToast({
              title: "功能开发中",
              icon: "none"
            });
          }
        }
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.o((...args) => $options.callUs && $options.callUs(...args)),
    b: common_vendor.o((...args) => $options.sendEmail && $options.sendEmail(...args)),
    c: common_vendor.o((...args) => $options.openOfficial && $options.openOfficial(...args))
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-e4cb9ca2"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/service/about.js.map
