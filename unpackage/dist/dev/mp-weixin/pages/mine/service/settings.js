"use strict";
const common_vendor = require("../../../common/vendor.js");
const _sfc_main = {
  data() {
    return {
      userInfo: {
        nickname: "非遗爱好者",
        phone: "138****8000"
      },
      notificationEnabled: true,
      cacheSize: "128MB"
    };
  },
  onShow() {
    this.loadUserInfo();
  },
  methods: {
    loadUserInfo() {
      const storedInfo = common_vendor.index.getStorageSync("userInfo");
      if (storedInfo) {
        this.userInfo = { ...this.userInfo, ...storedInfo };
      }
    },
    goToPersonalInfo() {
      common_vendor.index.navigateTo({ url: "/pages/mine/info/info" });
    },
    goToChangePassword() {
      common_vendor.index.showModal({
        title: "修改密码",
        content: "请输入新密码",
        editable: true,
        placeholderText: "输入新密码",
        success: (res) => {
          if (res.confirm && res.content) {
            common_vendor.index.showToast({ title: "密码修改成功", icon: "success" });
          }
        }
      });
    },
    goToPhoneManage() {
      common_vendor.index.showToast({ title: "功能开发中", icon: "none" });
    },
    toggleNotification(e) {
      this.notificationEnabled = e.detail.value;
      common_vendor.index.showToast({
        title: this.notificationEnabled ? "已开启通知" : "已关闭通知",
        icon: "none"
      });
    },
    goToPrivacy() {
      common_vendor.index.showToast({ title: "功能开发中", icon: "none" });
    },
    goToBlacklist() {
      common_vendor.index.showToast({ title: "暂无黑名单", icon: "none" });
    },
    clearCache() {
      common_vendor.index.showModal({
        title: "清除缓存",
        content: "确定要清除缓存吗？",
        success: (res) => {
          if (res.confirm) {
            this.cacheSize = "0MB";
            common_vendor.index.showToast({ title: "缓存已清除", icon: "success" });
          }
        }
      });
    },
    goToLanguage() {
      common_vendor.index.showToast({ title: "功能开发中", icon: "none" });
    },
    goToUserAgreement() {
      common_vendor.index.showModal({
        title: "用户协议",
        content: "这是用户协议内容...",
        showCancel: false
      });
    },
    goToPrivacyPolicy() {
      common_vendor.index.showModal({
        title: "隐私政策",
        content: "这是隐私政策内容...",
        showCancel: false
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.t($data.userInfo.nickname),
    b: common_vendor.o((...args) => $options.goToPersonalInfo && $options.goToPersonalInfo(...args)),
    c: common_vendor.o((...args) => $options.goToChangePassword && $options.goToChangePassword(...args)),
    d: common_vendor.t($data.userInfo.phone),
    e: common_vendor.o((...args) => $options.goToPhoneManage && $options.goToPhoneManage(...args)),
    f: $data.notificationEnabled,
    g: common_vendor.o((...args) => $options.toggleNotification && $options.toggleNotification(...args)),
    h: common_vendor.o((...args) => $options.toggleNotification && $options.toggleNotification(...args)),
    i: common_vendor.o((...args) => $options.goToPrivacy && $options.goToPrivacy(...args)),
    j: common_vendor.o((...args) => $options.goToBlacklist && $options.goToBlacklist(...args)),
    k: common_vendor.t($data.cacheSize),
    l: common_vendor.o((...args) => $options.clearCache && $options.clearCache(...args)),
    m: common_vendor.o((...args) => $options.goToLanguage && $options.goToLanguage(...args)),
    n: common_vendor.o((...args) => $options.goToUserAgreement && $options.goToUserAgreement(...args)),
    o: common_vendor.o((...args) => $options.goToPrivacyPolicy && $options.goToPrivacyPolicy(...args))
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-35b04c8e"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/service/settings.js.map
