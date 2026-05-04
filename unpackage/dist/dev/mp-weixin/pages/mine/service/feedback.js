"use strict";
const common_vendor = require("../../../common/vendor.js");
const _sfc_main = {
  data() {
    return {
      feedbackType: "bug",
      feedbackContent: "",
      contact: "",
      images: []
    };
  },
  methods: {
    chooseImage() {
      common_vendor.index.chooseImage({
        count: 3 - this.images.length,
        success: (res) => {
          this.images = [...this.images, ...res.tempFilePaths];
        }
      });
    },
    deleteImage(index) {
      this.images.splice(index, 1);
    },
    previewImage(index) {
      common_vendor.index.previewImage({
        urls: this.images,
        current: this.images[index]
      });
    },
    submitFeedback() {
      if (!this.feedbackContent.trim()) {
        common_vendor.index.showToast({
          title: "请填写反馈内容",
          icon: "none"
        });
        return;
      }
      common_vendor.index.showLoading({ title: "提交中..." });
      setTimeout(() => {
        common_vendor.index.hideLoading();
        common_vendor.index.showModal({
          title: "提交成功",
          content: "感谢您的反馈，我们会认真处理！",
          showCancel: false,
          success: () => {
            common_vendor.index.navigateBack();
          }
        });
      }, 1e3);
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.feedbackType === "bug" ? 1 : "",
    b: common_vendor.o(($event) => $data.feedbackType = "bug"),
    c: $data.feedbackType === "suggest" ? 1 : "",
    d: common_vendor.o(($event) => $data.feedbackType = "suggest"),
    e: $data.feedbackType === "content" ? 1 : "",
    f: common_vendor.o(($event) => $data.feedbackType = "content"),
    g: $data.feedbackType === "other" ? 1 : "",
    h: common_vendor.o(($event) => $data.feedbackType = "other"),
    i: $data.feedbackContent,
    j: common_vendor.o(($event) => $data.feedbackContent = $event.detail.value),
    k: common_vendor.t($data.feedbackContent.length),
    l: $data.contact,
    m: common_vendor.o(($event) => $data.contact = $event.detail.value),
    n: common_vendor.f($data.images, (img, idx, i0) => {
      return {
        a: img,
        b: common_vendor.o(($event) => $options.deleteImage(idx), idx),
        c: idx,
        d: common_vendor.o(($event) => $options.previewImage(idx), idx)
      };
    }),
    o: $data.images.length < 3
  }, $data.images.length < 3 ? {
    p: common_vendor.o((...args) => $options.chooseImage && $options.chooseImage(...args))
  } : {}, {
    q: common_vendor.o((...args) => $options.submitFeedback && $options.submitFeedback(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-b83d688a"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/service/feedback.js.map
