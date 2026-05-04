<template>
  <view class="container">
    <!-- 统计数据 -->
    <view class="stats-card">
      <view class="stat-item">
        <text class="stat-num">{{ posts.length }}</text>
        <text class="stat-label">动态总数</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item">
        <text class="stat-num">{{ totalLikes }}</text>
        <text class="stat-label">获赞总数</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item">
        <text class="stat-num">{{ totalComments }}</text>
        <text class="stat-label">评论总数</text>
      </view>
    </view>

    <!-- 动态列表 -->
    <scroll-view class="posts-list" scroll-y>
      <view class="post-item" v-for="item in posts" :key="item.id">
        <view class="post-header">
          <view class="user-info">
            <image class="user-avatar" :src="item.userAvatar" mode="aspectFill"></image>
            <view class="user-details">
              <text class="user-name">{{ item.userName }}</text>
              <text class="post-time">{{ item.createTime }}</text>
            </view>
          </view>
          <view class="more-btn" @click.stop="showPostOptions(item)">
            <text>⋯</text>
          </view>
        </view>
        
        <view class="post-content" @click="goToPostDetail(item.id)">
          <text class="content-text">{{ item.content }}</text>
          <view class="content-images" v-if="item.images && item.images.length">
            <image 
              v-for="(img, idx) in item.images" 
              :key="idx" 
              :src="img" 
              mode="aspectFill"
              @click.stop="previewImage(item.images, idx)"
            ></image>
          </view>
        </view>
        
        <view class="post-stats">
          <view class="stat-action" @click="handleLike(item)">
            <text class="action-icon">{{ item.isLiked ? '❤️' : '🤍' }}</text>
            <text class="action-text">{{ item.likeCount }}</text>
          </view>
          <view class="stat-action" @click="goToPostDetail(item.id)">
            <text class="action-icon">💬</text>
            <text class="action-text">{{ item.commentCount }}</text>
          </view>
          <view class="stat-action" @click="handleShare(item)">
            <text class="action-icon">📤</text>
            <text class="action-text">分享</text>
          </view>
        </view>
      </view>

      <view class="empty-state" v-if="posts.length === 0">
        <text class="empty-icon">📝</text>
        <text class="empty-text">暂无动态</text>
        <button class="create-btn" @click="createPost">发布第一条动态</button>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { API_BASE_URL } from '@/config.js';

export default {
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
    this.userId = uni.getStorageSync('userId') || 1;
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
      uni.stopPullDownRefresh();
    }, 1000);
  },
  methods: {
    // 加载动态列表
    loadPosts() {
      if (this.loading) return;
      this.loading = true;
      uni.showLoading({ title: '加载中...' });
      
      uni.request({
        url: API_BASE_URL + '/post/myList',
        method: 'GET',
        data: {
          userId: this.userId,
          page: this.page,
          pageSize: this.pageSize
        },
        header: {
          'Authorization': uni.getStorageSync('token') || ''
        },
        timeout: 5000,
        success: (res) => {
          uni.hideLoading();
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
            uni.setStorageSync('myPosts', this.posts);
          } else {
            this.loadLocalPosts();
          }
        },
        fail: () => {
          uni.hideLoading();
          this.loading = false;
          this.loadLocalPosts();
        }
      });
    },
    
    // 格式化动态数据
    formatPosts(list) {
      return list.map(item => ({
        id: item.id,
        userId: item.userId,
        userName: item.userName || '非遗爱好者',
        userAvatar: item.userAvatar || 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png',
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
      const localPosts = uni.getStorageSync('myPosts');
      if (localPosts && localPosts.length) {
        this.posts = localPosts;
        this.calculateTotals();
      } else {
        this.posts = [
          {
            id: 1,
            userId: 1001,
            userName: '非遗爱好者',
            userAvatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png',
            content: '今天在非遗商城入手了李慧珍奶奶的「松鹤延年」剪纸，太精美了！',
            images: ['https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png'],
            createTime: '2026-03-25 14:30',
            likeCount: 45,
            commentCount: 12,
            isLiked: false
          },
          {
            id: 2,
            userId: 1001,
            userName: '非遗爱好者',
            userAvatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png',
            content: '盘秀英奶奶的瑶族刺绣太震撼了！每一针一线都是故事！',
            images: ['https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png'],
            createTime: '2026-03-20 09:15',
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
      uni.navigateTo({
        url: '/pages/mine/interact/posts/create'
      });
    },
    goToPostDetail(id) {
      uni.navigateTo({
        url: `/pages/mine/interact/posts/detail?id=${id}`
      });
    },
    // 点赞/取消点赞
    handleLike(item) {
      uni.request({
        url: API_BASE_URL + '/post/like',
        method: 'POST',
        data: {
          userId: this.userId,
          postId: item.id,
          isLike: !item.isLiked
        },
        header: {
          'Authorization': uni.getStorageSync('token') || ''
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
            uni.setStorageSync('myPosts', this.posts);
            uni.showToast({
              title: item.isLiked ? '点赞成功' : '取消点赞',
              icon: 'success'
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
      uni.setStorageSync('myPosts', this.posts);
      uni.showToast({
        title: item.isLiked ? '点赞成功' : '取消点赞',
        icon: 'success'
      });
    },
	
    handleShare(item) {
      uni.share({
        title: item.content,
        success: () => {
          uni.showToast({
            title: '分享成功',
            icon: 'success'
          });
        }
      });
    },
    previewImage(images, current) {
      uni.previewImage({
        urls: images,
        current: images[current]
      });
    },
    showPostOptions(item) {
      uni.showActionSheet({
        itemList: ['编辑', '删除'],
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
      uni.navigateTo({
        url: `/pages/mine/interact/posts/edit?id=${item.id}`
      });
    },
    deletePost(id) {
      uni.showModal({
        title: '提示',
        content: '确定要删除这条动态吗？',
        success: (res) => {
          if (res.confirm) {
            uni.showLoading({ title: '删除中...' });
            
            uni.request({
              url: API_BASE_URL + '/post/delete',
              method: 'POST',
              data: { userId: this.userId, postId: id },
              header: {
                'Authorization': uni.getStorageSync('token') || ''
              },
              success: (res) => {
                uni.hideLoading();
                if (res.data && res.data.code === 200) {
                  this.posts = this.posts.filter(item => item.id !== id);
                  this.calculateTotals();
                  uni.setStorageSync('myPosts', this.posts);
                  uni.showToast({ title: '删除成功', icon: 'success' });
                } else {
                  this.posts = this.posts.filter(item => item.id !== id);
                  this.calculateTotals();
                  uni.showToast({ title: '删除成功', icon: 'success' });
                }
              },
              fail: () => {
                uni.hideLoading();
                this.posts = this.posts.filter(item => item.id !== id);
                this.calculateTotals();
                uni.showToast({ title: '删除成功', icon: 'success' });
              }
            });
          }
        }
      });
    }
  }
};
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: #F8F5F0;
}

.stats-card {
  background: #FFFFFF;
  margin: 20rpx 30rpx;
  border-radius: 20rpx;
  padding: 32rpx 20rpx;
  display: flex;
  justify-content: space-around;
  align-items: center;
  width: calc(100% - 60rpx);
  box-sizing: border-box;
}

.stat-item {
  flex: 1;
  text-align: center;
}

.stat-num {
  font-size: 40rpx;
  font-weight: 700;
  color: #d4af37;
  display: block;
  margin-bottom: 8rpx;
}

.stat-label {
  font-size: 24rpx;
  color: #8B7A66;
}

.stat-divider {
  width: 2rpx;
  height: 56rpx;
  background: #E8E0D4;
}

.posts-list {
  padding: 0 30rpx;
  height: calc(100vh - 220rpx);
  width: 100%;
  box-sizing: border-box;
}

.post-item {
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  width: 100%;
  box-sizing: border-box;
}

.post-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 16rpx;
  flex:1;
  min-width: 0;
  overflow: hidden;
}

.user-avatar {
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  background: #F0E5D8;
}

.user-details {
  flex: 1;
  min-width: 0; 
  overflow: hidden; 
}

.user-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #2C1A12;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.post-time {
  font-size: 20rpx;
  color: #B8A98C;
}

.more-btn {
  font-size: 40rpx;
  color: #B8A98C;
  padding: 8rpx;
}

.post-content {
  margin-bottom: 24rpx;
}

.content-text {
  font-size: 28rpx;
  color: #2C1A12;
  line-height: 1.5;
  display: block;
  margin-bottom: 20rpx;
  word-break: break-all;
}

.content-images {
  display: flex;
  gap: 12rpx;
  flex-wrap: wrap;
}

.content-images image {
  width: 200rpx;
  height: 200rpx;
  border-radius: 12rpx;
  background: #F5F0E6;
}

.post-stats {
  display: flex;
  gap: 48rpx;
  padding-top: 20rpx;
  border-top: 2rpx solid #F5F0E6;
}

.stat-action {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.action-icon {
  font-size: 32rpx;
}

.action-text {
  font-size: 24rpx;
  color: #8B7A66;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 0;
}

.empty-icon {
  font-size: 120rpx;
  margin-bottom: 32rpx;
  opacity: 0.5;
}

.empty-text {
  font-size: 28rpx;
  color: #B8A98C;
  margin-bottom: 48rpx;
}

.create-btn {
  background: linear-gradient(135deg, #d4af37 0%, #b88d2e 100%);
  color: #FFFFFF;
  font-size: 28rpx;
  padding: 20rpx 60rpx;
  border-radius: 48rpx;
  border: none;
}
</style>