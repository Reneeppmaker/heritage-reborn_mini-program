"use strict";
const common_vendor = require("../../common/vendor.js");
const config = require("../../config.js");
const _sfc_main = {
  data() {
    return {
      goodsId: "",
      goodsName: "",
      loading: true,
      storyData: {
        name: "",
        image: "",
        artistStory: "",
        processSteps: [],
        culturalMeaning: "",
        blessing: null,
        artistName: "",
        artistAge: "",
        artistTitle: "",
        artistAvatar: ""
      }
    };
  },
  onLoad(options) {
    this.goodsId = options.id;
    this.goodsName = options.name;
    this.loadStoryData();
  },
  methods: {
    loadStoryData() {
      this.loading = true;
      common_vendor.index.request({
        url: config.API_BASE_URL + "/goods/detail/" + this.goodsId,
        method: "GET",
        timeout: 5e3,
        success: (res) => {
          if (res.data && res.data.code === 200 && res.data.data) {
            this.setStoryData(res.data.data);
            this.loading = false;
          } else {
            this.loadLocalStory();
          }
        },
        fail: () => {
          this.loadLocalStory();
        }
      });
    },
    setStoryData(goods) {
      let artistInfo = this.getArtistInfo(goods.category, goods.name, goods.artist);
      this.storyData = {
        name: goods.name,
        image: goods.image || "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png",
        artistStory: goods.artistStory || `${artistInfo.name}用心制作每一件作品，传承非遗文化。`,
        processSteps: goods.processSteps ? goods.processSteps.split(",") : ["选材备料", "精心制作", "细心打磨", "成品完成"],
        culturalMeaning: goods.culturalMeaning || goods.description || "每一件作品都承载着传统文化的魅力。",
        blessing: { text: goods.blessingText || "愿这件作品为您带来美好与祝福！", date: (/* @__PURE__ */ new Date()).getFullYear() + "年" },
        artistName: artistInfo.name,
        artistAge: artistInfo.age,
        artistTitle: artistInfo.title,
        artistAvatar: artistInfo.avatar
      };
    },
    getArtistInfo(category, goodsName, artistName) {
      if (goodsName && goodsName.includes("松鹤延年")) {
        return { name: "李慧珍", age: 72, title: "非遗剪纸传承人 · 50年剪纸经验", avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png" };
      }
      if (goodsName && goodsName.includes("盘王印")) {
        return { name: "盘秀英", age: 65, title: "瑶族刺绣省级传承人 · 60年刺绣经验", avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg" };
      }
      if (goodsName && goodsName.includes("花灯")) {
        return { name: "陈光明", age: 68, title: "传统花灯制作匠人 · 50年花灯经验", avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/chenguangming.jpg" };
      }
      if (category === "剪纸") {
        return { name: "李慧珍", age: 72, title: "非遗剪纸传承人", avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png" };
      }
      if (category === "刺绣") {
        return { name: "盘秀英", age: 65, title: "瑶族刺绣省级传承人", avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg" };
      }
      if (category === "花灯") {
        return { name: "陈光明", age: 68, title: "传统花灯制作匠人", avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/chenguangming.jpg" };
      }
      return { name: artistName || "非遗匠人", age: 60, title: "非遗手艺人", avatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png" };
    },
    loadLocalStory() {
      const storyMap = {
        1: {
          name: "松鹤延年",
          image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png",
          artistStory: "李阿姨自幼跟随母亲学习剪纸，从剪窗花到创作大幅作品，她用一把剪刀、一张红纸，记录下半个世纪的岁月变迁。",
          processSteps: ["起稿：构思设计，绘制草图", "刻剪：精心雕刻，千刻不落", "装裱：细心装裱，永久保存"],
          culturalMeaning: '"松鹤延年"是中国传统吉祥图案，松树象征长寿，仙鹤象征吉祥，两者结合寓意健康长寿。',
          blessing: { text: "愿这幅松鹤延年剪纸为您带来健康与吉祥！", date: "2026年春节" },
          artistName: "李慧珍",
          artistAge: 72,
          artistTitle: "非遗剪纸传承人",
          artistAvatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png"
        },
        2: {
          name: "瑶族盘王印",
          image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png",
          artistStory: '盘奶奶从5岁开始学习刺绣，60年来坚持用手工刺绣记录瑶族文化。她说："每一针每一线都是瑶族人的记忆。"',
          processSteps: ["设计纹样", "选线配色", "手工刺绣", "装裱完成"],
          culturalMeaning: "盘王印是瑶族最具代表性的刺绣纹样，象征着祖先的庇佑和民族的团结。",
          blessing: { text: "一针一线皆心意，愿瑶族文化永流传！", date: "2026年春节" },
          artistName: "盘秀英",
          artistAge: 65,
          artistTitle: "瑶族刺绣省级传承人",
          artistAvatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg"
        },
        3: {
          name: "双凤朝阳花灯",
          image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png",
          artistStory: '陈爷爷从15岁开始学习花灯制作，50余年坚守，只为点亮一盏盏传统花灯。他说："花灯是光明和希望的象征。"',
          processSteps: ["扎骨架", "糊裱彩纸", "绘制图案", "安装灯饰"],
          culturalMeaning: "双凤朝阳花灯寓意吉祥如意、光明前程，是传统节日中最受欢迎的灯彩之一。",
          blessing: { text: "愿这盏花灯照亮您的生活，带来光明与希望！", date: "2026年春节" },
          artistName: "陈光明",
          artistAge: 68,
          artistTitle: "传统花灯制作匠人",
          artistAvatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/chenguangming.jpg"
        }
      };
      const data = storyMap[this.goodsId];
      if (data) {
        this.storyData = data;
      } else {
        this.storyData = {
          name: this.goodsName || "非遗作品",
          image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png",
          artistStory: "用心制作每一件作品，传承非遗文化。",
          processSteps: ["选材备料", "精心制作", "细心打磨", "成品完成"],
          culturalMeaning: "每一件作品都承载着传统文化的魅力。",
          blessing: { text: "愿这件作品为您带来美好与祝福！", date: (/* @__PURE__ */ new Date()).getFullYear() + "年" },
          artistName: "非遗匠人",
          artistAge: 60,
          artistTitle: "非遗手艺人",
          artistAvatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png"
        };
      }
      this.loading = false;
    },
    goToDetail() {
      common_vendor.index.navigateTo({ url: `/pages/detail/detail?id=${this.goodsId}&name=${this.storyData.name}` });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.loading
  }, $data.loading ? {} : common_vendor.e({
    b: $data.storyData.image,
    c: common_vendor.t($data.storyData.name),
    d: common_vendor.t($data.storyData.artistStory),
    e: common_vendor.f($data.storyData.processSteps, (step, index, i0) => {
      return {
        a: common_vendor.t(index + 1),
        b: common_vendor.t(step),
        c: index
      };
    }),
    f: common_vendor.t($data.storyData.culturalMeaning),
    g: $data.storyData.blessing
  }, $data.storyData.blessing ? {
    h: common_vendor.t($data.storyData.blessing.text),
    i: common_vendor.t($data.storyData.blessing.date)
  } : {}, {
    j: $data.storyData.artistAvatar,
    k: common_vendor.t($data.storyData.artistName),
    l: common_vendor.t($data.storyData.artistAge),
    m: common_vendor.t($data.storyData.artistTitle),
    n: common_vendor.o((...args) => $options.goToDetail && $options.goToDetail(...args))
  }));
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-fd6d2232"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/story/story.js.map
