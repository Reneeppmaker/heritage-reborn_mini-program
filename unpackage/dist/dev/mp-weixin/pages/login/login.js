"use strict";
const common_vendor = require("../../common/vendor.js");
const config = require("../../config.js");
const _sfc_main = {
  data() {
    return {
      agreeChecked: true
    };
  },
  methods: {
    toggleAgree() {
      this.agreeChecked = !this.agreeChecked;
    },
    handleGetUserInfo(e) {
      if (!this.agreeChecked) {
        common_vendor.index.showToast({ title: "请先同意用户协议", icon: "none" });
        return;
      }
      if (e.detail.userInfo) {
        const userInfo = e.detail.userInfo;
        this.doLogin(userInfo);
      } else {
        common_vendor.index.showToast({ title: "授权失败", icon: "none" });
      }
    },
    doLogin(userInfo) {
      common_vendor.index.showLoading({ title: "登录中..." });
      common_vendor.index.login({
        provider: "weixin",
        success: (loginRes) => {
          common_vendor.index.request({
            url: config.API_BASE_URL + "/user/login",
            method: "POST",
            data: {
              code: loginRes.code,
              nickname: userInfo.nickName,
              avatar: userInfo.avatarUrl
            },
            success: (res) => {
              var _a, _b, _c, _d, _e;
              common_vendor.index.hideLoading();
              if (res.data && res.data.code === 200) {
                common_vendor.index.setStorageSync("token", res.data.token);
                common_vendor.index.setStorageSync("userId", res.data.userId);
                common_vendor.index.setStorageSync("userInfo", {
                  nickname: ((_a = res.data.userInfo) == null ? void 0 : _a.nickname) || userInfo.nickName,
                  avatarUrl: ((_b = res.data.userInfo) == null ? void 0 : _b.avatar) || userInfo.avatarUrl,
                  phone: ((_c = res.data.userInfo) == null ? void 0 : _c.phone) || "",
                  registerTime: ((_d = res.data.userInfo) == null ? void 0 : _d.registerTime) || (/* @__PURE__ */ new Date()).toISOString(),
                  level: ((_e = res.data.userInfo) == null ? void 0 : _e.level) || "Lv.1 · 非遗爱好者"
                });
                common_vendor.index.showToast({ title: "登录成功", icon: "success" });
                setTimeout(() => {
                  common_vendor.index.switchTab({ url: "/pages/index/index" });
                }, 1e3);
              } else {
                this.mockLogin(userInfo);
              }
            },
            fail: () => {
              common_vendor.index.hideLoading();
              this.mockLogin(userInfo);
            }
          });
        },
        fail: () => {
          common_vendor.index.hideLoading();
          this.mockLogin(userInfo);
        }
      });
    },
    mockLogin(userInfo) {
      const userId = Date.now();
      const token = "mock_token_" + userId;
      const now = (/* @__PURE__ */ new Date()).toISOString();
      common_vendor.index.setStorageSync("token", token);
      common_vendor.index.setStorageSync("userId", userId);
      common_vendor.index.setStorageSync("userInfo", {
        id: userId,
        nickname: userInfo.nickName,
        avatarUrl: userInfo.avatarUrl,
        phone: "",
        level: "Lv.1 · 非遗爱好者",
        registerTime: now
      });
      common_vendor.index.showToast({ title: "登录成功", icon: "success" });
      setTimeout(() => {
        common_vendor.index.switchTab({ url: "/pages/index/index" });
      }, 1e3);
    },
    guestLogin() {
      common_vendor.index.switchTab({ url: "/pages/index/index" });
    },
    goToAgreement() {
      common_vendor.index.showToast({ title: "用户协议", icon: "none" });
    },
    goToPrivacy() {
      common_vendor.index.showToast({ title: "隐私政策", icon: "none" });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.o((...args) => $options.handleGetUserInfo && $options.handleGetUserInfo(...args)),
    b: $data.agreeChecked,
    c: common_vendor.o((...args) => $options.toggleAgree && $options.toggleAgree(...args)),
    d: common_vendor.o((...args) => $options.goToAgreement && $options.goToAgreement(...args)),
    e: common_vendor.o((...args) => $options.goToPrivacy && $options.goToPrivacy(...args)),
    f: common_vendor.o((...args) => $options.guestLogin && $options.guestLogin(...args))
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-e4e4508d"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/login/login.js.map
