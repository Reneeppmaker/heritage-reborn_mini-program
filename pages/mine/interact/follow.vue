<template>
  <view class="container">
    <!-- 统计信息 -->
    <view class="stats-bar">
      <text class="stats-text">共关注 {{ followList.length }} 位匠人</text>
    </view>

    <!-- 匠人列表 -->
    <scroll-view class="follow-list" scroll-y>
      <view class="follow-item" v-for="item in followList" :key="item.id" @click="goToArtisanDetail(item.id)">
        <view class="artisan-avatar">
          <image :src="item.avatar" mode="aspectFill"></image>
          <view class="online-status" v-if="item.isOnline"></view>
        </view>
        <view class="artisan-info">
          <view class="artisan-name-row">
            <text class="artisan-name">{{ item.name }}</text>
            <text class="artisan-level">{{ item.level }}</text>
          </view>
          <text class="artisan-desc">{{ item.description }}</text>
          <view class="artisan-stats">
            <text class="stat">粉丝 {{ item.fansCount }}</text>
            <text class="stat">作品 {{ item.workCount }}</text>
          </view>
        </view>
        <view class="follow-action">
          <button class="unfollow-btn" @click.stop="handleUnfollow(item)">已关注</button>
        </view>
      </view>

      <!-- 空状态 -->
      <view class="empty-state" v-if="followList.length === 0 && !loading">
        <text class="empty-icon">👥</text>
        <text class="empty-text">暂无关注匠人</text>
        <button class="explore-btn" @click="goToExplore">去探索</button>
      </view>
      
      <!-- 加载更多 -->
      <view class="load-more" v-if="loading">
        <text class="load-more-text">加载中...</text>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { API_BASE_URL } from '@/config.js';

export default {
  data() {
    return {
      followList: [],
      userId: null,
      loading: false,
      page: 1,
      pageSize: 20,
      hasMore: true
    };
  },
  
  onLoad() {
    this.userId = uni.getStorageSync('userId') || 1;
    this.loadFollowList();
    
    // 监听刷新事件（只添加一次）
    uni.$on('refreshFollowList', () => {
      console.log('收到刷新关注列表事件');
      this.page = 1;
      this.hasMore = true;
      this.loadFollowList();
    });
  },
  
  onShow() {
    // 每次显示时刷新列表（但不清空，避免闪烁）
    if (this.followList.length > 0) {
      // 静默刷新，不显示loading
      this.refreshList();
    } else {
      this.loadFollowList();
    }
	uni.$emit('refreshUserStats');
  },
  
  onUnload() {
    uni.$off('refreshFollowList');
  },
  
  onPullDownRefresh() {
    this.page = 1;
    this.hasMore = true;
    this.loadFollowList(true);
    setTimeout(() => {
      uni.stopPullDownRefresh();
    }, 1000);
  },
  
  methods: {
    // 静默刷新
    refreshList() {
      uni.request({
        url: API_BASE_URL + '/follow/list',
        method: 'GET',
        data: { 
          userId: this.userId,
          page: 1,
          pageSize: this.pageSize
        },
        timeout: 5000,
        success: (res) => {
          if (res.data && res.data.code === 200 && res.data.data) {
            const newList = this.formatFollowList(res.data.data);
            this.followList = newList;
            uni.setStorageSync('followArtisansList', this.followList);
            this.updateFollowCount();
          }
        }
      });
    },
    
    // 加载关注列表
    loadFollowList(isRefresh = false) {
      if (this.loading) return;
      if (!isRefresh && this.page > 1 && !this.hasMore) return;
      
      this.loading = true;
      
      if (!isRefresh) {
        uni.showLoading({ title: '加载中...' });
      }
      
      uni.request({
        url: API_BASE_URL + '/follow/list',
        method: 'GET',
        data: { 
          userId: this.userId,
          page: this.page,
          pageSize: this.pageSize
        },
        timeout: 5000,
        success: (res) => {
          uni.hideLoading();
          this.loading = false;
          
          if (res.data && res.data.code === 200) {
            // 防御性处理：确保 data 是数组
            let dataList = [];
            if (res.data.data) {
              // 处理不同的返回格式
              if (Array.isArray(res.data.data)) {
                dataList = res.data.data;
              } else if (res.data.data.list && Array.isArray(res.data.data.list)) {
                dataList = res.data.data.list;
              }
            }
            
            const newList = this.formatFollowList(dataList);
            
            if (this.page === 1 || isRefresh) {
              this.followList = newList;
            } else {
              this.followList = [...this.followList, ...newList];
            }
            
            this.hasMore = dataList.length === this.pageSize;
            
            // 保存到本地存储
            uni.setStorageSync('followArtisansList', this.followList);
            
            // 更新关注数量统计
            this.updateFollowCount();
          } else {
            this.loadLocalFollowList();
          }
        },
        fail: (err) => {
          uni.hideLoading();
          this.loading = false;
          console.log('请求后端失败，使用本地数据', err);
          this.loadLocalFollowList();
        }
      });
    },
    
    // 格式化关注列表数据（修复：添加防御性判断）
    formatFollowList(list) {
      // 关键修复：确保 list 是数组
      const safeList = Array.isArray(list) ? list : [];
      
      return safeList.map(item => ({
        id: item.artisanId || item.id,
        name: item.name || '非遗匠人',
        level: item.level || item.skill || '非遗传承人',
        skill: item.skill,
        avatar: item.avatar || 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png',
        description: item.description || item.desc || '传承非遗技艺',
        fansCount: item.fansCount || 0,
        workCount: item.workCount || 0,
        isOnline: item.isOnline || false,
        followId: item.followId
      }));
    },
    
    // 从本地加载（备用）
    loadLocalFollowList() {
      const localFollow = uni.getStorageSync('followArtisansList');
      if (localFollow && localFollow.length) {
        this.followList = localFollow;
        console.log('使用本地关注列表，长度:', this.followList.length);
      } else {
        // 模拟数据
        const defaultList = [
          {
            id: 1,
            name: '李慧珍',
            level: '非遗剪纸传承人',
            skill: '剪纸技艺传承人',
            avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png',
            description: '72岁 · 50年剪纸经验，用一把剪刀记录岁月变迁',
            fansCount: 23000,
            workCount: 24,
            isOnline: true
          },
          {
            id: 2,
            name: '盘秀英',
            level: '瑶族刺绣省级传承人',
            skill: '瑶族刺绣传承人',
            avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg',
            description: '65岁 · 60年刺绣经验，一针一线绣出瑶族文化',
            fansCount: 18000,
            workCount: 18,
            isOnline: false
          },
          {
            id: 3,
            name: '陈光明',
            level: '传统花灯制作匠人',
            skill: '花灯匠人',
            avatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/chenguangming.jpg',
            description: '68岁 · 50年花灯经验，点亮传统之光',
            fansCount: 9200,
            workCount: 12,
            isOnline: true
          }
        ];
        
        this.followList = defaultList;
        uni.setStorageSync('followArtisansList', this.followList);
        
        const idArray = this.followList.map(f => f.id);
        uni.setStorageSync('followArtisans', idArray);
      }
      
      this.updateFollowCount();
    },
    
    // 更新关注数量统计
    updateFollowCount() {
      const newCount = this.followList.length;
      console.log('更新关注数量:', newCount);
      
      // 更新本地统计
      const stats = uni.getStorageSync('userStats') || {};
      stats.followArtisans = newCount;
      uni.setStorageSync('userStats', stats);
      
      // 发送事件通知 mine 页面更新
      uni.$emit('updateFollowCount', { count: newCount });
      
      // 同步到后端（可选）
      uni.request({
        url: API_BASE_URL + '/follow/count/update',
        method: 'POST',
        data: { userId: this.userId, count: newCount }
      });
    },
    
    // 取消关注
    handleUnfollow(item) {
      uni.showModal({
        title: '取消关注',
        content: `确定要取消关注「${item.name}」吗？`,
        confirmColor: '#d4af37',
        success: (res) => {
          if (res.confirm) {
            uni.showLoading({ title: '取消中...' });
            
            // 从列表中移除
            const index = this.followList.findIndex(f => f.id === item.id);
            if (index !== -1) {
              this.followList.splice(index, 1);
            }
            
            // 更新本地存储
            uni.setStorageSync('followArtisansList', this.followList);
            
            // 更新关注数量统计
            this.updateFollowCount();
            
            // 发送事件通知 mine 页面更新
            uni.$emit('updateFollowCount', { count: this.followList.length });
            uni.$emit('refreshUserStats');
            
            // 调用后端接口
            uni.request({
              url: API_BASE_URL + '/follow/remove',
              method: 'DELETE',
              data: {
                userId: this.userId,
                artisanId: item.id
              },
              complete: () => {
                uni.hideLoading();
                uni.showToast({ title: '已取消关注', icon: 'success' });
              }
            });
          }
        }
      });
    },
    
    // 跳转匠人详情
    goToArtisanDetail(id) {
      uni.navigateTo({
        url: `/pages/artisan/detail/detail?id=${id}`
      });
    },
    
    // 去探索
    goToExplore() {
      uni.switchTab({
        url: '/pages/mall/mall'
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

.stats-bar {
  background: #FFFFFF;
  padding: 20rpx 32rpx;
  margin: 20rpx 30rpx;
  border-radius: 16rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
}

.stats-text {
  font-size: 26rpx;
  color: #8B7A66;
}

.follow-list {
  padding: 0 30rpx;
  height: calc(100vh - 140rpx);
  width: 100%;
  box-sizing: border-box;
}

.follow-item {
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  display: flex;
  align-items: center;
  gap: 20rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.04);
  width: 100%;
  box-sizing: border-box;
}

.artisan-avatar {
  position: relative;
  width: 100rpx;
  height: 100rpx;
  flex-shrink: 0;
}

.artisan-avatar image {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: #F0E5D8;
}

.online-status {
  position: absolute;
  bottom: 4rpx;
  right: 4rpx;
  width: 20rpx;
  height: 20rpx;
  background: #52c41a;
  border-radius: 50%;
  border: 2rpx solid #FFFFFF;
}

.artisan-info {
  flex: 1;
  min-width: 0;
}

.artisan-name-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 8rpx;
  flex-wrap: wrap;
}

.artisan-name {
  font-size: 32rpx;
  font-weight: 600;
  color: #2C1A12;
}

.artisan-level {
  font-size: 20rpx;
  background: #FEF5E6;
  color: #d4af37;
  padding: 4rpx 12rpx;
  border-radius: 20rpx;
}

.artisan-desc {
  font-size: 24rpx;
  color: #8B7A66;
  display: block;
  margin-bottom: 12rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.artisan-stats {
  display: flex;
  gap: 24rpx;
}

.stat {
  font-size: 22rpx;
  color: #B8A98C;
}

.follow-action {
  flex-shrink: 0;
}

.unfollow-btn {
  background: #F5F0E6;
  border: none;
  font-size: 24rpx;
  color: #8B5A2B;
  padding: 12rpx 24rpx;
  border-radius: 40rpx;
  line-height: 1;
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

.explore-btn {
  background: linear-gradient(135deg, #d4af37 0%, #b88d2e 100%);
  color: #FFFFFF;
  font-size: 28rpx;
  padding: 20rpx 60rpx;
  border-radius: 48rpx;
  border: none;
}

.load-more {
  text-align: center;
  padding: 30rpx;
}

.load-more-text {
  font-size: 24rpx;
  color: #B8A98C;
}
</style>