"use strict";
const common_vendor = require("../../../common/vendor.js");
const config = require("../../../config.js");
const _sfc_main = {
  data() {
    return {
      posts: [],
      totalLikes: 0,
      totalComments: 0,
      userId: null,
      loading: false,
      page: 1,
      pageSize: 20,
      hasMore: true
    };
  },
  onLoad() {
    this.userId = common_vendor.index.getStorageSync("userId") || 1;
  },
  onShow() {
    this.page = 1;
    this.hasMore = true;
    this.loadPosts();
  },
  onPullDownRefresh() {
    this.page = 1;
    this.hasMore = true;
    this.loadPosts();
    setTimeout(() => {
      common_vendor.index.stopPullDownRefresh();
    }, 1e3);
  },
  methods: {
    // 加载动态列表
    loadPosts() {
      if (this.loading)
        return;
      this.loading = true;
      common_vendor.index.showLoading({ title: "加载中..." });
      common_vendor.index.request({
        url: config.API_BASE_URL + "/post/myList",
        method: "GET",
        data: {
          userId: this.userId,
          page: this.page,
          pageSize: this.pageSize
        },
        header: {
          "Authorization": common_vendor.index.getStorageSync("token") || ""
        },
        timeout: 5e3,
        success: (res) => {
          common_vendor.index.hideLoading();
          this.loading = false;
          if (res.data && res.data.code === 200 && res.data.data) {
            const newList = this.formatPosts(res.data.data.list || res.data.data);
            if (this.page === 1) {
              this.posts = newList;
            } else {
              this.posts = [...this.posts, ...newList];
            }
            this.hasMore = (res.data.data.list || res.data.data).length === this.pageSize;
            this.calculateTotals();
            common_vendor.index.setStorageSync("myPosts", this.posts);
          } else {
            this.loadLocalPosts();
          }
        },
        fail: () => {
          common_vendor.index.hideLoading();
          this.loading = false;
          this.loadLocalPosts();
        }
      });
    },
    // 格式化动态数据
    formatPosts(list) {
      return list.map((item) => ({
        id: item.id,
        userId: item.userId,
        userName: item.userName || "非遗爱好者",
        userAvatar: item.userAvatar || "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png",
        content: item.content,
        images: item.images || [],
        createTime: item.createTime,
        likeCount: item.likeCount || 0,
        commentCount: item.commentCount || 0,
        isLiked: item.isLiked || false
      }));
    },
    // 本地备用数据
    loadLocalPosts() {
      const localPosts = common_vendor.index.getStorageSync("myPosts");
      if (localPosts && localPosts.length) {
        this.posts = localPosts;
        this.calculateTotals();
      } else {
        this.posts = [
          {
            id: 1,
            userId: 1001,
            userName: "非遗爱好者",
            userAvatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png",
            content: "今天在非遗商城入手了李慧珍奶奶的「松鹤延年」剪纸，太精美了！",
            images: ["https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png"],
            createTime: "2026-03-25 14:30",
            likeCount: 45,
            commentCount: 12,
            isLiked: false
          },
          {
            id: 2,
            userId: 1001,
            userName: "非遗爱好者",
            userAvatar: "https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png",
            content: "盘秀英奶奶的瑶族刺绣太震撼了！每一针一线都是故事！",
            images: ["https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png"],
            createTime: "2026-03-20 09:15",
            likeCount: 28,
            commentCount: 5,
            isLiked: true
          }
        ];
        this.calculateTotals();
      }
    },
    calculateTotals() {
      this.totalLikes = this.posts.reduce((sum, item) => sum + item.likeCount, 0);
      this.totalComments = this.posts.reduce((sum, item) => sum + item.commentCount, 0);
    },
    // 加载更多
    loadMore() {
      if (this.hasMore && !this.loading) {
        this.page++;
        this.loadPosts();
      }
    },
    createPost() {
      common_vendor.index.navigateTo({
        url: "/pages/mine/interact/posts/create"
      });
    },
    goToPostDetail(id) {
      common_vendor.index.navigateTo({
        url: `/pages/mine/interact/posts/detail?id=${id}`
      });
    },
    // 点赞/取消点赞
    handleLike(item) {
      common_vendor.index.request({
        url: config.API_BASE_URL + "/post/like",
        method: "POST",
        data: {
          userId: this.userId,
          postId: item.id,
          isLike: !item.isLiked
        },
        header: {
          "Authorization": common_vendor.index.getStorageSync("token") || ""
        },
        success: (res) => {
          if (res.data && res.data.code === 200) {
            item.isLiked = !item.isLiked;
            if (item.isLiked) {
              item.likeCount++;
              this.totalLikes++;
            } else {
              item.likeCount--;
              this.totalLikes--;
            }
            common_vendor.index.setStorageSync("myPosts", this.posts);
            common_vendor.index.showToast({
              title: item.isLiked ? "点赞成功" : "取消点赞",
              icon: "success"
            });
          } else {
            this.localLike(item);
          }
        },
        fail: () => {
          this.localLike(item);
        }
      });
    },
    localLike(item) {
      item.isLiked = !item.isLiked;
      if (item.isLiked) {
        item.likeCount++;
        this.totalLikes++;
      } else {
        item.likeCount--;
        this.totalLikes--;
      }
      common_vendor.index.setStorageSync("myPosts", this.posts);
      common_vendor.index.showToast({
        title: item.isLiked ? "点赞成功" : "取消点赞",
        icon: "success"
      });
    },
    handleShare(item) {
      common_vendor.index.share({
        title: item.content,
        success: () => {
          common_vendor.index.showToast({
            title: "分享成功",
            icon: "success"
          });
        }
      });
    },
    previewImage(images, current) {
      common_vendor.index.previewImage({
        urls: images,
        current: images[current]
      });
    },
    showPostOptions(item) {
      common_vendor.index.showActionSheet({
        itemList: ["编辑", "删除"],
        success: (res) => {
          if (res.tapIndex === 0) {
            this.editPost(item);
          } else if (res.tapIndex === 1) {
            this.deletePost(item.id);
          }
        }
      });
    },
    editPost(item) {
      common_vendor.index.navigateTo({
        url: `/pages/mine/interact/posts/edit?id=${item.id}`
      });
    },
    deletePost(id) {
      common_vendor.index.showModal({
        title: "提示",
        content: "确定要删除这条动态吗？",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.showLoading({ title: "删除中..." });
            common_vendor.index.request({
              url: config.API_BASE_URL + "/post/delete",
              method: "POST",
              data: { userId: this.userId, postId: id },
              header: {
                "Authorization": common_vendor.index.getStorageSync("token") || ""
              },
              success: (res2) => {
                common_vendor.index.hideLoading();
                if (res2.data && res2.data.code === 200) {
                  this.posts = this.posts.filter((item) => item.id !== id);
                  this.calculateTotals();
                  common_vendor.index.setStorageSync("myPosts", this.posts);
                  common_vendor.index.showToast({ title: "删除成功", icon: "success" });
                } else {
                  this.posts = this.posts.filter((item) => item.id !== id);
                  this.calculateTotals();
                  common_vendor.index.showToast({ title: "删除成功", icon: "success" });
                }
              },
              fail: () => {
                common_vendor.index.hideLoading();
                this.posts = this.posts.filter((item) => item.id !== id);
                this.calculateTotals();
                common_vendor.index.showToast({ title: "删除成功", icon: "success" });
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
    a: common_vendor.t($data.posts.length),
    b: common_vendor.t($data.totalLikes),
    c: common_vendor.t($data.totalComments),
    d: common_vendor.f($data.posts, (item, k0, i0) => {
      return common_vendor.e({
        a: item.userAvatar,
        b: common_vendor.t(item.userName),
        c: common_vendor.t(item.createTime),
        d: common_vendor.o(($event) => $options.showPostOptions(item), item.id),
        e: common_vendor.t(item.content),
        f: item.images && item.images.length
      }, item.images && item.images.length ? {
        g: common_vendor.f(item.images, (img, idx, i1) => {
          return {
            a: idx,
            b: img,
            c: common_vendor.o(($event) => $options.previewImage(item.images, idx), idx)
          };
        })
      } : {}, {
        h: common_vendor.o(($event) => $options.goToPostDetail(item.id), item.id),
        i: common_vendor.t(item.isLiked ? "❤️" : "🤍"),
        j: common_vendor.t(item.likeCount),
        k: common_vendor.o(($event) => $options.handleLike(item), item.id),
        l: common_vendor.t(item.commentCount),
        m: common_vendor.o(($event) => $options.goToPostDetail(item.id), item.id),
        n: common_vendor.o(($event) => $options.handleShare(item), item.id),
        o: item.id
      });
    }),
    e: $data.posts.length === 0
  }, $data.posts.length === 0 ? {
    f: common_vendor.o((...args) => $options.createPost && $options.createPost(...args))
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-9e3d3bec"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/interact/posts.js.map
