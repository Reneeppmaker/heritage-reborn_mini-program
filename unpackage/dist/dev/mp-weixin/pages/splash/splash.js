"use strict";
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  data() {
    return {
      showContent: false,
      titleChars: ["遗", "脉", "新", "生"]
    };
  },
  onLoad() {
    setTimeout(() => {
      this.showContent = true;
    }, 200);
    setTimeout(() => {
      this.autoJump();
    }, 3500);
  },
  methods: {
    getParticleStyle(index) {
      return {
        left: Math.random() * 100 + "%",
        top: Math.random() * 100 + "%",
        width: Math.random() * 8 + 4 + "rpx",
        height: Math.random() * 8 + 4 + "rpx",
        animationDuration: Math.random() * 8 + 6 + "s",
        animationDelay: Math.random() * 5 + "s"
      };
    },
    // 检查登录状态并跳转
    autoJump() {
      const token = common_vendor.index.getStorageSync("token");
      const userId = common_vendor.index.getStorageSync("userId");
      if (token && userId) {
        common_vendor.index.switchTab({ url: "/pages/index/index" });
      } else {
        common_vendor.index.navigateTo({ url: "/pages/login/login" });
      }
    },
    goToHome() {
      const token = common_vendor.index.getStorageSync("token");
      const userId = common_vendor.index.getStorageSync("userId");
      if (token && userId) {
        common_vendor.index.switchTab({ url: "/pages/index/index" });
      } else {
        common_vendor.index.navigateTo({ url: "/pages/login/login" });
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.f(12, (i, k0, i0) => {
      return {
        a: i,
        b: common_vendor.s($options.getParticleStyle(i))
      };
    }),
    b: common_vendor.f($data.titleChars, (char, idx, i0) => {
      return {
        a: common_vendor.t(char),
        b: idx,
        c: idx * 0.1 + "s"
      };
    }),
    c: common_vendor.o((...args) => $options.goToHome && $options.goToHome(...args)),
    d: $data.showContent ? 1 : ""
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/splash/splash.js.map
