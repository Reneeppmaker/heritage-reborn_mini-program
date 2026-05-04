<template>
  <view class="container">
    <!-- 统计信息 -->
    <view class="stats-bar">
      <text class="stats-text">共收到 {{ blessings.length }} 条祝福</text>
    </view>

    <!-- 祝福列表 -->
    <scroll-view class="blessings-list" scroll-y>
      <view class="blessing-item" v-for="item in blessings" :key="item.id" @click="goToBlessingDetail(item.id)">
        <view class="blessing-header">
          <image class="sender-avatar" :src="item.senderAvatar" mode="aspectFill"></image>
          <view class="sender-info">
            <text class="sender-name">{{ item.senderName }}</text>
            <text class="send-time">{{ item.sendTime }}</text>
          </view>
          <view class="blessing-type" :class="item.type">
            <text>{{ item.typeText }}</text>
          </view>
        </view>
        
        <view class="blessing-content">
          <text class="blessing-text">{{ item.content }}</text>
          <view class="blessing-images" v-if="item.images && item.images.length">
            <image 
              v-for="(img, idx) in item.images" 
              :key="idx" 
              :src="img" 
              mode="aspectFill"
              @click.stop="previewImage(item.images, idx)"
            ></image>
          </view>
        </view>
        
        <view class="blessing-actions" v-if="!item.isReplied">
          <button class="reply-btn" @click.stop="replyBlessing(item)">回复祝福</button>
        </view>
        <view class="blessing-actions" v-else>
          <text class="replied-text">已回复：{{ item.replyContent }}</text>
        </view>
      </view>

      <view class="empty-state" v-if="blessings.length === 0">
        <text class="empty-icon">🎁</text>
        <text class="empty-text">暂无祝福</text>
        <text class="empty-desc">发布动态后，会收到朋友们的祝福哦~</text>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { API_BASE_URL } from '@/config.js';

export default {
  data() {
    return {
      blessings: [],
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
    this.loadBlessings();
    this.markAsRead();
  },
  onPullDownRefresh() {
    this.page = 1;
    this.hasMore = true;
    this.loadBlessings();
    setTimeout(() => {
      uni.stopPullDownRefresh();
    }, 1000);
  },
  methods: {
     // 加载祝福列表
    loadBlessings() {
      if (this.loading) return;
      this.loading = true;
      uni.showLoading({ title: '加载中...' });
      
      uni.request({
        url: API_BASE_URL + '/blessing/list',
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
            const newList = this.formatBlessings(res.data.data.list || res.data.data);
            if (this.page === 1) {
              this.blessings = newList;
            } else {
              this.blessings = [...this.blessings, ...newList];
            }
            this.hasMore = (res.data.data.list || res.data.data).length === this.pageSize;
            uni.setStorageSync('blessings', this.blessings);
          } else {
            this.loadLocalBlessings();
          }
        },
        fail: () => {
          uni.hideLoading();
          this.loading = false;
          this.loadLocalBlessings();
        }
      });
    },
	
	// 格式化祝福数据
    formatBlessings(list) {
      return list.map(item => ({
        id: item.id,
        senderName: item.senderName,
        senderAvatar: item.senderAvatar || 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/avatar.png',
        sendTime: item.createTime,
        type: item.type || 'artisan',
        typeText: item.type === 'artisan' ? '匠人祝福' : (item.type === 'system' ? '系统通知' : '用户祝福'),
        content: item.content,
        images: item.images || [],
        isReplied: !!item.replyContent,
        replyContent: item.replyContent
      }));
    },
    
    // 本地备用数据
    loadLocalBlessings() {
      const localBlessings = uni.getStorageSync('blessings');
      if (localBlessings && localBlessings.length) {
        this.blessings = localBlessings;
      } else {
        this.blessings = [
          {
            id: 1,
            senderName: '李慧珍',
            senderAvatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/lihuizhen.png',
            sendTime: '2026-03-25 10:30',
            type: 'artisan',
            typeText: '匠人祝福',
            content: '感谢您对非遗剪纸的关注与支持！愿这幅松鹤延年剪纸为您带来健康与吉祥！',
            images: [],
            isReplied: false,
            replyContent: ''
          },
          {
            id: 2,
            senderName: '盘秀英',
            senderAvatar: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/study/panxiuying.jpg',
            sendTime: '2026-03-22 15:20',
            type: 'artisan',
            typeText: '匠人祝福',
            content: '一针一线皆心意，愿瑶族文化永流传，祝福您吉祥如意！',
            images: [],
            isReplied: true,
            replyContent: '谢谢盘奶奶，刺绣太精美了！'
          }
        ];
      }
    },
    
    // 加载更多
    loadMore() {
      if (this.hasMore && !this.loading) {
        this.page++;
        this.loadBlessings();
      }
    },
	// 标记为已读
    markAsRead() {
      uni.request({
        url: API_BASE_URL + '/blessing/markRead',
        method: 'POST',
        data: { userId: this.userId },
        header: {
          'Authorization': uni.getStorageSync('token') || ''
        }
      });
      
      uni.setStorageSync('blessingRead', true);
      uni.$emit('updateBlessingCount', { count: 0 });
    },
	
    goToBlessingDetail(id) {
      uni.navigateTo({
        url: `/pages/mine/interact/blessings/detail?id=${id}`
      });
    },
    replyBlessing(item) {
      uni.showModal({
        title: '回复祝福',
        content: '请输入回复内容',
        editable: true,
        placeholderText: '输入回复内容...',
        success: (res) => {
          if (res.confirm && res.content) {
            uni.showLoading({ title: '发送中...' });
            
            uni.request({
              url: API_BASE_URL + '/blessing/reply',
              method: 'POST',
              data: {
                userId: this.userId,
                blessingId: item.id,
                replyContent: res.content
              },
              header: {
                'Authorization': uni.getStorageSync('token') || ''
              },
              success: (res) => {
                uni.hideLoading();
                if (res.data && res.data.code === 200) {
                  item.isReplied = true;
                  item.replyContent = res.content;
                  uni.setStorageSync('blessings', this.blessings);
                  uni.showToast({ title: '回复成功', icon: 'success' });
                } else {
                  item.isReplied = true;
                  item.replyContent = res.content;
                  uni.showToast({ title: '回复成功', icon: 'success' });
                }
              },
              fail: () => {
                uni.hideLoading();
                item.isReplied = true;
                item.replyContent = res.content;
                uni.showToast({ title: '回复成功', icon: 'success' });
              }
            });
          }
        }
      });
    },
	
    previewImage(images, current) {
      if (images && images.length) {
        uni.previewImage({
          urls: images,
          current: images[current]
        });
      }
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
  width: calc(100% - 60rpx);
  box-sizing: border-box;
}

.stats-text {
  font-size: 26rpx;
  color: #8B7A66;
}

.blessings-list {
  padding: 0 30rpx;
  height: calc(100vh - 100rpx);
  width: 100%;
  box-sizing: border-box;
}

.blessing-item {
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.04);
  width: 100%;
  box-sizing: border-box;
}

.blessing-header {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 16rpx;
}

.sender-avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: #F0E5D8;
}

.sender-info {
  flex: 1;
  min-width: 0; 
  overflow: hidden;  
}

.sender-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #2C1A12;
  display: block;
  margin-bottom: 6rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.send-time {
  font-size: 22rpx;
  color: #B8A98C;
}

.blessing-type {
  padding: 6rpx 16rpx;
  border-radius: 20rpx;
  font-size: 22rpx;
}

.blessing-type.artisan {
  background: #FEF5E6;
  color: #d4af37;
}

.blessing-type.system {
  background: #E8F4FD;
  color: #1890ff;
}

.blessing-content {
  margin-bottom: 16rpx;
  padding: 16rpx;
  background: #F8F5F0;
  border-radius: 12rpx;
}

.blessing-text {
  font-size: 28rpx;
  color: #4A3A28;
  line-height: 1.5;
  word-break: break-all;
}

.blessing-images {
  display: flex;
  gap: 12rpx;
  margin-top: 12rpx;
}

.blessing-images image {
  width: 120rpx;
  height: 120rpx;
  border-radius: 8rpx;
}

.blessing-actions {
  display: flex;
  justify-content: flex-end;
  border-top: 2rpx solid #F5F0E6;
  padding-top: 16rpx;
}

.reply-btn {
  background: linear-gradient(135deg, #d4af37 0%, #b88d2e 100%);
  color: #FFFFFF;
  font-size: 24rpx;
  padding: 12rpx 32rpx;
  border-radius: 40rpx;
  border: none;
  margin: 0;
}

.replied-text {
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
  margin-bottom: 16rpx;
}

.empty-desc {
  font-size: 24rpx;
  color: #CBBFAB;
}
</style>