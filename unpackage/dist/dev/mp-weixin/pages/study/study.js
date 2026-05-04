"use strict";
const common_vendor = require("../../common/vendor.js");
const config = require("../../config.js");
const _sfc_main = {
  data() {
    return {
      searchKeyword: "",
      currentCategory: "all",
      loading: false,
      categories: [
        { name: "全部", value: "all" },
        { name: "剪纸", value: "papercut" },
        { name: "瑶族刺绣", value: "embroidery" },
        { name: "花灯", value: "lantern" },
        { name: "免费", value: "free" }
      ],
      artisanCourses: [],
      hotCourses: [],
      stories: [],
      lives: [],
      recentCourses: [
        { id: 1, name: "剪纸艺术入门", progress: 45, image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png" },
        { id: 2, name: "瑶族刺绣基础技法", progress: 20, image: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png" }
      ]
    };
  },
  onLoad() {
    this.loadCourses();
    this.loadStories();
    this.loadLives();
  },
  onPullDownRefresh() {
    this.loadCourses();
    this.loadStories();
    this.loadLives();
    setTimeout(() => {
      common_vendor.index.stopPullDownRefresh();
      common_vendor.index.showToast({ title: "刷新成功", icon: "success" });
    }, 1e3);
  },
  methods: {
    // 获取课程图标（根据名称自动匹配）
    getCourseEmoji(name) {
      if (!name)
        return "📖";
      if (name.includes("剪纸"))
        return "✂️";
      if (name.includes("刺绣"))
        return "🪡";
      if (name.includes("花灯"))
        return "🏮";
      if (name.includes("鉴赏"))
        return "🎨";
      if (name.includes("讲座"))
        return "📖";
      return "📖";
    },
    // 获取课程封面图片路径（优先使用study目录下的新图片）
    getCourseCover(courseName) {
      if (courseName.includes("花灯进阶") || courseName.includes("花灯制作进阶")) {
        return "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/huadengjinjie.jpg";
      }
      if (courseName.includes("剪纸鉴赏") || courseName.includes("剪纸艺术鉴赏")) {
        return "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/jianzhijianshang.jpg";
      }
      if (courseName.includes("瑶族讲座") || courseName.includes("瑶族文化讲座")) {
        return "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/yaozujiangzuo.jpg";
      }
      if (courseName.includes("剪纸艺术入门")) {
        return "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png";
      }
      if (courseName.includes("瑶族刺绣基础")) {
        return "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png";
      }
      if (courseName.includes("传统花灯制作") && !courseName.includes("进阶")) {
        return "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png";
      }
      if (courseName.includes("剪纸进阶")) {
        return "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/long.png";
      }
      if (courseName.includes("瑶族刺绣进阶")) {
        return "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/shaonv.png";
      }
      return "";
    },
    // 加载课程列表
    loadCourses() {
      this.loading = true;
      common_vendor.index.showLoading({ title: "加载中..." });
      common_vendor.index.request({
        url: config.API_BASE_URL + "/course/list",
        method: "GET",
        timeout: 8e3,
        success: (res) => {
          common_vendor.index.hideLoading();
          this.loading = false;
          if (res.data && res.data.code === 200 && res.data.data && res.data.data.length > 0) {
            const courses = res.data.data;
            this.artisanCourses = courses.slice(0, 6).map((item) => ({
              id: item.id,
              name: item.name,
              artist: item.artist || "非遗匠人",
              age: 60,
              cover: this.getCourseCover(item.name) || item.cover,
              emoji: this.getCourseEmoji(item.name),
              price: item.price,
              students: item.students || Math.floor(Math.random() * 2e3) + 500,
              isLive: false,
              desc: item.description,
              category: item.category,
              lessons: item.episodes || 10
            }));
            this.hotCourses = [...courses].sort((a, b) => (b.students || 0) - (a.students || 0)).slice(0, 4).map((item) => ({
              id: item.id,
              name: item.name,
              artist: (item.artist || "非遗匠人") + " · 60岁",
              desc: item.description || item.name,
              cover: this.getCourseCover(item.name) || item.cover,
              emoji: this.getCourseEmoji(item.name),
              price: item.price,
              lessons: item.episodes || 10,
              students: item.students,
              category: item.category
            }));
          } else {
            this.loadLocalCourses();
          }
        },
        fail: (err) => {
          common_vendor.index.hideLoading();
          this.loading = false;
          common_vendor.index.__f__("log", "at pages/study/study.vue:297", "请求后端失败，使用本地数据", err);
          this.loadLocalCourses();
          common_vendor.index.showToast({ title: "使用本地数据", icon: "none" });
        }
      });
    },
    // 本地备用课程数据（使用新增的图片）
    loadLocalCourses() {
      const allCourses = [
        { id: 1, name: "剪纸艺术入门", artist: "李慧珍", age: 72, cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png", price: 99, students: 1240, desc: "零基础学习传统剪纸技艺", category: "剪纸", lessons: 12, emoji: "✂️" },
        { id: 2, name: "瑶族刺绣基础技法", artist: "盘秀英", age: 65, cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png", price: 199, students: 856, desc: "瑶族非遗刺绣入门课程", category: "刺绣", lessons: 15, emoji: "🪡" },
        { id: 3, name: "传统花灯制作", artist: "陈光明", age: 68, cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png", price: 129, students: 532, desc: "传统手工花灯制作工艺", category: "花灯", lessons: 10, emoji: "🏮" },
        { id: 4, name: "剪纸进阶课程", artist: "李慧珍", age: 72, cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/long.png", price: 159, students: 678, desc: "深入学习剪纸技巧", category: "剪纸", lessons: 20, emoji: "✂️" },
        { id: 5, name: "瑶族刺绣进阶", artist: "盘秀英", age: 65, cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/shaonv.png", price: 299, students: 423, desc: "瑶族刺绣高级技法", category: "刺绣", lessons: 18, emoji: "🪡" },
        { id: 6, name: "花灯制作进阶", artist: "陈光明", age: 68, cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/huadengjinjie.jpg", price: 199, students: 356, desc: "复杂花灯制作技艺", category: "花灯", lessons: 12, emoji: "🏮" },
        { id: 7, name: "剪纸艺术鉴赏", artist: "李慧珍", age: 72, cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/jianzhijianshang.jpg", price: 0, students: 2340, desc: "了解剪纸艺术的文化内涵", category: "剪纸", lessons: 8, emoji: "🎨" },
        { id: 8, name: "瑶族文化讲座", artist: "盘秀英", age: 65, cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/yaozujiangzuo.jpg", price: 0, students: 1890, desc: "瑶族文化与刺绣艺术讲座", category: "刺绣", lessons: 6, emoji: "📖" }
      ];
      this.artisanCourses = allCourses.slice(0, 6);
      this.hotCourses = allCourses.slice(0, 4);
    },
    // 加载匠人故事
    loadStories() {
      this.stories = [
        { id: 1, name: "李慧珍", age: 72, title: "剪纸传承人 · 50年手艺人生", brief: "从剪窗花到创作大幅作品，她用一把剪刀记录下半个世纪的岁月变迁...", tags: ["剪纸", "非遗传承", "银发匠人"], image: "/static/study/lihuizhen.png" },
        { id: 2, name: "盘秀英", age: 65, title: "瑶族刺绣省级传承人", brief: "60年来坚持用手工刺绣记录瑶族文化，每一针每一线都是瑶族人的记忆...", tags: ["瑶族刺绣", "非遗", "手工艺"], image: "/static/study/panxiuying.jpg" },
        { id: 3, name: "陈光明", age: 68, title: "传统花灯制作匠人", brief: "50余年坚守，只为点亮一盏盏传统花灯，让更多人看到花灯的美...", tags: ["花灯", "传统工艺", "手艺人"], image: "/static/study/chenguangming.jpg" }
      ];
    },
    // 加载直播预告
    loadLives() {
      this.lives = [
        { id: 1, title: "剪纸大师现场教学", artist: "李慧珍 · 72岁", time: "明天 19:30", cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/zhijiangongkaike.jpg" },
        { id: 2, title: "瑶族刺绣纹样讲解", artist: "盘秀英 · 65岁", time: "周五 20:00", cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/cixiujiangjie.jpg" },
        { id: 3, title: "花灯制作工艺展示", artist: "陈光明 · 68岁", time: "周六 15:00", cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/huadengzhizuo.jpg" }
      ];
    },
    // 搜索功能
    onSearch() {
      if (!this.searchKeyword.trim()) {
        common_vendor.index.showToast({ title: "请输入搜索内容", icon: "none" });
        return;
      }
      const keyword = this.searchKeyword.toLowerCase();
      const allCourses = [
        { id: 1, name: "剪纸艺术入门", artist: "李慧珍", cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png", price: 99, students: 1240, desc: "零基础学习传统剪纸技艺", lessons: 12, emoji: "✂️" },
        { id: 2, name: "瑶族刺绣基础技法", artist: "盘秀英", cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png", price: 199, students: 856, desc: "学习瑶族传统刺绣纹样", lessons: 15, emoji: "🪡" },
        { id: 3, name: "传统花灯制作", artist: "陈光明", cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png", price: 129, students: 532, desc: "亲手制作一盏传统花灯", lessons: 10, emoji: "🏮" },
        { id: 4, name: "剪纸进阶课程", artist: "李慧珍", cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/long.png", price: 159, students: 678, desc: "深入学习剪纸技巧", lessons: 20, emoji: "✂️" },
        { id: 5, name: "瑶族刺绣进阶", artist: "盘秀英", cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/shaonv.png", price: 299, students: 423, desc: "瑶族刺绣高级技法", lessons: 18, emoji: "🪡" },
        { id: 6, name: "花灯制作进阶", artist: "陈光明", cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/huadengjinjie.jpg", price: 199, students: 356, desc: "复杂花灯制作技艺", lessons: 12, emoji: "🏮" },
        { id: 7, name: "剪纸艺术鉴赏", artist: "李慧珍", cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/jianzhijianshang.jpg", price: 0, students: 2340, desc: "了解剪纸艺术的文化内涵", lessons: 8, emoji: "🎨" },
        { id: 8, name: "瑶族文化讲座", artist: "盘秀英", cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/yaozujiangzuo.jpg", price: 0, students: 1890, desc: "瑶族文化与刺绣艺术讲座", lessons: 6, emoji: "📖" }
      ];
      const filtered = allCourses.filter(
        (item) => item.name.toLowerCase().includes(keyword) || item.artist.toLowerCase().includes(keyword)
      );
      this.artisanCourses = filtered.slice(0, 4);
      this.hotCourses = filtered;
      if (filtered.length === 0) {
        common_vendor.index.showToast({ title: "未找到相关课程", icon: "none" });
      } else {
        common_vendor.index.showToast({ title: `找到${filtered.length}门课程`, icon: "success" });
      }
    },
    // 分类切换
    switchCategory(category) {
      var _a;
      this.currentCategory = category;
      const allCourses = [
        { id: 1, name: "剪纸艺术入门", artist: "李慧珍", cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png", category: "剪纸", price: 99, students: 1240, desc: "零基础学习传统剪纸技艺", lessons: 12, emoji: "✂️" },
        { id: 2, name: "瑶族刺绣基础技法", artist: "盘秀英", cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png", category: "刺绣", price: 199, students: 856, desc: "学习瑶族传统刺绣纹样", lessons: 15, emoji: "🪡" },
        { id: 3, name: "传统花灯制作", artist: "陈光明", cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png", category: "花灯", price: 129, students: 532, desc: "亲手制作一盏传统花灯", lessons: 10, emoji: "🏮" },
        { id: 4, name: "剪纸进阶课程", artist: "李慧珍", cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/long.png", category: "剪纸", price: 159, students: 678, desc: "深入学习剪纸技巧", lessons: 20, emoji: "✂️" },
        { id: 5, name: "瑶族刺绣进阶", artist: "盘秀英", cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/shaonv.png", category: "刺绣", price: 299, students: 423, desc: "瑶族刺绣高级技法", lessons: 18, emoji: "🪡" },
        { id: 6, name: "花灯制作进阶", artist: "陈光明", cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/huadengjinjie.jpg", category: "花灯", price: 199, students: 356, desc: "复杂花灯制作技艺", lessons: 12, emoji: "🏮" },
        { id: 7, name: "剪纸艺术鉴赏", artist: "李慧珍", cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/jianzhijianshang.jpg", category: "剪纸", price: 0, students: 2340, desc: "了解剪纸艺术的文化内涵", lessons: 8, emoji: "🎨" },
        { id: 8, name: "瑶族文化讲座", artist: "盘秀英", cover: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/yaozujiangzuo.jpg", category: "刺绣", price: 0, students: 1890, desc: "瑶族文化与刺绣艺术讲座", lessons: 6, emoji: "📖" }
      ];
      let filtered = [];
      if (category === "all") {
        filtered = allCourses;
      } else if (category === "free") {
        filtered = allCourses.filter((c) => c.price === 0);
      } else if (category === "papercut") {
        filtered = allCourses.filter((c) => c.category === "剪纸");
      } else if (category === "embroidery") {
        filtered = allCourses.filter((c) => c.category === "刺绣");
      } else if (category === "lantern") {
        filtered = allCourses.filter((c) => c.category === "花灯");
      } else {
        filtered = allCourses;
      }
      this.artisanCourses = filtered.slice(0, 4).map((item) => ({
        id: item.id,
        name: item.name,
        artist: item.artist,
        age: 60,
        cover: item.cover,
        emoji: item.emoji,
        price: item.price,
        students: item.students,
        isLive: false,
        desc: item.desc,
        lessons: item.lessons
      }));
      this.hotCourses = filtered.map((item) => ({
        id: item.id,
        name: item.name,
        artist: item.artist + " · 60岁",
        desc: item.desc,
        cover: item.cover,
        emoji: item.emoji,
        price: item.price,
        lessons: item.lessons,
        students: item.students
      }));
      common_vendor.index.showToast({ title: ((_a = this.categories.find((c) => c.value === category)) == null ? void 0 : _a.name) || "切换分类", icon: "none" });
    },
    // 跳转课程详情
    goToCourse(courseId) {
      common_vendor.index.__f__("log", "at pages/study/study.vue:430", "跳转课程详情，ID:", courseId);
      common_vendor.index.navigateTo({ url: `/pages/mine/trade/courseDetail?id=${courseId}` });
    },
    goToStory(storyId) {
      common_vendor.index.showToast({ title: "匠人故事详情开发中", icon: "none" });
    },
    goToLive(liveId) {
      common_vendor.index.showModal({
        title: "直播预约",
        content: "开播前将提醒您",
        confirmText: "预约",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.showToast({ title: "预约成功", icon: "success" });
          }
        }
      });
    },
    goToMoreCourses() {
      common_vendor.index.showToast({ title: "更多课程", icon: "none" });
    },
    goToHotCourses() {
      common_vendor.index.showToast({ title: "热门课程", icon: "none" });
    },
    goToStories() {
      common_vendor.index.showToast({ title: "更多匠人故事", icon: "none" });
    },
    goToLives() {
      common_vendor.index.showToast({ title: "全部直播", icon: "none" });
    },
    goToMyLearning() {
      common_vendor.index.navigateTo({ url: "/pages/mine/trade/courses" });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o((...args) => $options.onSearch && $options.onSearch(...args)),
    b: $data.searchKeyword,
    c: common_vendor.o(($event) => $data.searchKeyword = $event.detail.value),
    d: common_vendor.f($data.categories, (item, k0, i0) => {
      return {
        a: common_vendor.t(item.name),
        b: $data.currentCategory === item.value ? 1 : "",
        c: item.value,
        d: common_vendor.o(($event) => $options.switchCategory(item.value), item.value)
      };
    }),
    e: common_vendor.o((...args) => $options.goToMoreCourses && $options.goToMoreCourses(...args)),
    f: $data.artisanCourses.length > 0
  }, $data.artisanCourses.length > 0 ? {
    g: common_vendor.f($data.artisanCourses, (item, k0, i0) => {
      return common_vendor.e({
        a: item.cover && item.cover !== ""
      }, item.cover && item.cover !== "" ? {
        b: item.cover
      } : {
        c: common_vendor.t(item.emoji || "📖")
      }, {
        d: item.isLive
      }, item.isLive ? {} : {}, {
        e: common_vendor.t(item.name),
        f: common_vendor.t(item.artist),
        g: common_vendor.t(item.age),
        h: item.price > 0
      }, item.price > 0 ? {
        i: common_vendor.t(item.price)
      } : {}, {
        j: common_vendor.t(item.students),
        k: item.id,
        l: common_vendor.o(($event) => $options.goToCourse(item.id), item.id)
      });
    })
  } : {}, {
    h: common_vendor.o((...args) => $options.goToHotCourses && $options.goToHotCourses(...args)),
    i: $data.hotCourses.length > 0
  }, $data.hotCourses.length > 0 ? {
    j: common_vendor.f($data.hotCourses, (item, k0, i0) => {
      return common_vendor.e({
        a: item.cover && item.cover !== ""
      }, item.cover && item.cover !== "" ? {
        b: item.cover
      } : {
        c: common_vendor.t(item.emoji || "📖")
      }, {
        d: common_vendor.t(item.name),
        e: common_vendor.t(item.desc),
        f: common_vendor.t(item.artist),
        g: common_vendor.t(item.lessons),
        h: item.price > 0
      }, item.price > 0 ? {
        i: common_vendor.t(item.price)
      } : {}, {
        j: item.id,
        k: common_vendor.o(($event) => $options.goToCourse(item.id), item.id)
      });
    })
  } : {}, {
    k: common_vendor.o((...args) => $options.goToStories && $options.goToStories(...args)),
    l: $data.stories.length > 0
  }, $data.stories.length > 0 ? {
    m: common_vendor.f($data.stories, (item, k0, i0) => {
      return {
        a: item.image,
        b: common_vendor.t(item.name),
        c: common_vendor.t(item.age),
        d: common_vendor.t(item.title),
        e: common_vendor.t(item.brief),
        f: common_vendor.f(item.tags, (tag, k1, i1) => {
          return {
            a: common_vendor.t(tag),
            b: tag
          };
        }),
        g: item.id,
        h: common_vendor.o(($event) => $options.goToStory(item.id), item.id)
      };
    })
  } : {}, {
    n: common_vendor.o((...args) => $options.goToLives && $options.goToLives(...args)),
    o: $data.lives.length > 0
  }, $data.lives.length > 0 ? {
    p: common_vendor.f($data.lives, (item, k0, i0) => {
      return {
        a: item.cover,
        b: common_vendor.t(item.title),
        c: common_vendor.t(item.artist),
        d: common_vendor.t(item.time),
        e: item.id,
        f: common_vendor.o(($event) => $options.goToLive(item.id), item.id)
      };
    })
  } : {}, {
    q: $data.recentCourses.length > 0
  }, $data.recentCourses.length > 0 ? {
    r: common_vendor.o((...args) => $options.goToMyLearning && $options.goToMyLearning(...args)),
    s: common_vendor.f($data.recentCourses, (item, k0, i0) => {
      return {
        a: item.image,
        b: common_vendor.t(item.name),
        c: common_vendor.t(item.progress),
        d: item.id,
        e: common_vendor.o(($event) => $options.goToCourse(item.id), item.id)
      };
    })
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-3f273c1e"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/study/study.js.map
