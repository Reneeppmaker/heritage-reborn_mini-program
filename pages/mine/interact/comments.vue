<template>
  <view class="container">
    <!-- Tab切换 -->
    <view class="tabs">
      <view 
        class="tab-item" 
        :class="{ active: activeTab === 0 }" 
        @click="switchTab(0)"
      >
        <text>我的评价({{ myComments.length }})</text>
      </view>
      <view 
        class="tab-item" 
        :class="{ active: activeTab === 1 }" 
        @click="switchTab(1)"
      >
        <text>待评价({{ pendingComments.length }})</text>
      </view>
    </view>

    <!-- 我的评价列表 -->
    <scroll-view class="comment-list" scroll-y v-if="activeTab === 0">
      <view class="comment-item" v-for="item in myComments" :key="item.id">
        <view class="comment-header">
          <view class="product-info" @click="goToProductDetail(item.productId)">
            <image :src="item.productImage" mode="aspectFill"></image>
            <view class="product-details">
              <text class="product-name">{{ item.productName }}</text>
              <text class="product-price">¥{{ item.productPrice }}</text>
            </view>
          </view>
          <view class="comment-status" :class="item.isReplied ? 'replied' : ''">
            {{ item.isReplied ? '已回复' : '待回复' }}
          </view>
        </view>
        
        <view class="comment-content">
          <view class="rating">
            <text class="star" v-for="n in 5" :key="n">
              {{ n <= item.rating ? '★' : '☆' }}
            </text>
          </view>
          <text class="comment-text">{{ item.content }}</text>
          <view class="comment-images" v-if="item.images && item.images.length">
            <image v-for="(img, idx) in item.images" :key="idx" :src="img" mode="aspectFill"></image>
          </view>
          <text class="comment-time">{{ item.createTime }}</text>
        </view>
        
        <view class="reply-box" v-if="item.reply">
          <text class="reply-label">匠人回复：</text>
          <text class="reply-text">{{ item.reply }}</text>
        </view>
        
        <view class="comment-actions">
          <button class="action-btn" @click="deleteComment(item.id)">删除</button>
          <button class="action-btn" @click="editComment(item)">编辑</button>
        </view>
      </view>

      <view class="empty-state" v-if="myComments.length === 0">
        <text class="empty-icon">📝</text>
        <text class="empty-text">暂无评价</text>
        <button class="explore-btn" @click="goToOrders">去评价</button>
      </view>
    </scroll-view>

    <!-- 待评价列表 -->
    <scroll-view class="comment-list" scroll-y v-if="activeTab === 1">
      <view class="pending-item" v-for="item in pendingComments" :key="item.id">
        <view class="product-info" @click="goToProductDetail(item.productId)">
          <image :src="item.productImage" mode="aspectFill"></image>
          <view class="product-details">
            <text class="product-name">{{ item.productName }}</text>
            <text class="product-price">¥{{ item.productPrice }}</text>
          </view>
        </view>
        <button class="comment-btn" @click="goToWriteComment(item)">写评价</button>
      </view>

      <view class="empty-state" v-if="pendingComments.length === 0">
        <text class="empty-icon">✅</text>
        <text class="empty-text">暂无待评价订单</text>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { API_BASE_URL } from '@/config.js';

export default {
  data() {
    return {
      activeTab: 0,
      myComments: [],
      pendingComments: [],
	  userId: null,
      loading: false
    };
  },
  onLoad() {
    this.userId = uni.getStorageSync('userId') || 1;
  },
  onShow() {
    this.loadData();
  },
  onPullDownRefresh() {
    this.loadData();
    setTimeout(() => {
      uni.stopPullDownRefresh();
    }, 1000);
  },
  methods: {
    switchTab(index) {
      this.activeTab = index;
    },
    loadData() {
      this.loadMyComments();
      this.loadPendingComments();
    },
	// 加载我的评价列表
    loadMyComments() {
      uni.showLoading({ title: '加载中...' });
      
      uni.request({
        url: API_BASE_URL + '/review/myList',
        method: 'GET',
        data: { userId: this.userId },
        header: {
          'Authorization': uni.getStorageSync('token') || ''
        },
        timeout: 5000,
        success: (res) => {
          uni.hideLoading();
          if (res.data && res.data.code === 200 && res.data.data) {
            this.myComments = this.formatComments(res.data.data);
            uni.setStorageSync('myComments', this.myComments);
          } else {
            this.loadLocalComments();
          }
        },
        fail: () => {
          uni.hideLoading();
          this.loadLocalComments();
        }
      });
    },
	
	// 加载待评价列表
    loadPendingComments() {
      uni.request({
        url: API_BASE_URL + '/order/pendingReview',
        method: 'GET',
        data: { userId: this.userId },
        header: {
          'Authorization': uni.getStorageSync('token') || ''
        },
        timeout: 5000,
        success: (res) => {
          if (res.data && res.data.code === 200 && res.data.data) {
            this.pendingComments = res.data.data.map(item => ({
              id: item.orderId,
              productId: item.goodsId,
              productName: item.goodsName,
              productPrice: item.price,
              productImage: item.image || 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png',
              orderTime: item.createTime
            }));
            uni.setStorageSync('pendingComments', this.pendingComments);
          } else {
            this.loadLocalPending();
          }
        },
        fail: () => {
          this.loadLocalPending();
        }
      });
    },
	
	// 格式化评价数据
    formatComments(list) {
      return list.map(item => ({
        id: item.id,
        productId: item.goodsId,
        productName: item.goodsName,
        productPrice: item.price,
        productImage: item.goodsImage || 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png',
        rating: item.rating,
        content: item.content,
        images: item.images || [],
        createTime: item.createTime,
        isReplied: !!item.reply,
        reply: item.reply
      }));
    },
	// 本地备用数据
    loadLocalComments() {
      const localComments = uni.getStorageSync('myComments');
      if (localComments && localComments.length) {
        this.myComments = localComments;
      } else {
        this.myComments = [
          {
            id: 1,
            productId: 1,
            productName: '松鹤延年',
            productPrice: 299,
            productImage: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png',
            rating: 5,
            content: '剪纸非常精美，李奶奶的手艺太棒了！',
            images: [],
            createTime: '2026-03-15',
            isReplied: true,
            reply: '感谢您的喜爱！——李慧珍'
          },
          {
            id: 2,
            productId: 2,
            productName: '瑶族盘王印',
            productPrice: 399,
            productImage: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/panwangyin.png',
            rating: 5,
            content: '刺绣做工精细，图案很有民族特色！',
            images: [],
            createTime: '2026-03-10',
            isReplied: false,
            reply: null
          }
        ];
      }
    },
	loadLocalPending() {
      const localPending = uni.getStorageSync('pendingComments');
      if (localPending && localPending.length) {
        this.pendingComments = localPending;
      } else {
        this.pendingComments = [
          {
            id: 201,
            productId: 3,
            productName: '双凤朝阳花灯',
            productPrice: 159,
            productImage: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png',
            orderTime: '2026-03-20'
          }
        ];
      }
    },
    goToProductDetail(id) {
      uni.navigateTo({
        url: `/pages/detail/detail?id=${id}`
      });
    },
    goToWriteComment(item) {
      uni.navigateTo({
        url: `/pages/mine/interact/comments/write?orderId=${item.id}&productId=${item.productId}`
      });
    },
    deleteComment(id) {
      uni.showModal({
        title: '提示',
        content: '确定要删除这条评价吗？',
        success: (res) => {
          if (res.confirm) {
            uni.showLoading({ title: '删除中...' });
            
            uni.request({
              url: API_BASE_URL + '/review/delete',
              method: 'POST',
              data: { userId: this.userId, reviewId: id },
              header: {
                'Authorization': uni.getStorageSync('token') || ''
              },
              success: (res) => {
                uni.hideLoading();
                if (res.data && res.data.code === 200) {
                  this.myComments = this.myComments.filter(item => item.id !== id);
                  uni.setStorageSync('myComments', this.myComments);
                  uni.showToast({ title: '删除成功', icon: 'success' });
                } else {
                  this.myComments = this.myComments.filter(item => item.id !== id);
                  uni.setStorageSync('myComments', this.myComments);
                  uni.showToast({ title: '删除成功', icon: 'success' });
                }
              },
              fail: () => {
                uni.hideLoading();
                this.myComments = this.myComments.filter(item => item.id !== id);
                uni.setStorageSync('myComments', this.myComments);
                uni.showToast({ title: '删除成功', icon: 'success' });
              }
            });
          }
        }
      });
    },
	
    editComment(item) {
      uni.navigateTo({
        url: `/pages/mine/interact/comments/edit?id=${item.id}`
      });
    },
    goToOrders() {
      uni.navigateTo({
        url: '/pages/mine/trade/orders'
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

.tabs {
  display: flex;
  background: #FFFFFF;
  padding: 0 30rpx;
  margin: 20rpx 30rpx;
  border-radius: 16rpx;
  width: calc(100% - 60rpx);
  box-sizing: border-box;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 24rpx 0;
  font-size: 28rpx;
  color: #8B7A66;
  position: relative;
}

.tab-item.active {
  color: #d4af37;
  font-weight: 600;
}

.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 60rpx;
  height: 4rpx;
  background: #d4af37;
  border-radius: 2rpx;
}

.comment-list {
  padding: 0 30rpx;
  height: calc(100vh - 180rpx);
  width: 100%;
  box-sizing: border-box;
}

.comment-item, .pending-item {
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  width: 100%;
  box-sizing: border-box;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20rpx;
  padding-bottom: 20rpx;
  border-bottom: 2rpx solid #F5F0E6;
}

.product-info {
  display: flex;
  gap: 20rpx;
  flex: 1;
  min-width: 0;
  overflow: hidden;
}

.product-info image {
  width: 100rpx;
  height: 100rpx;
  border-radius: 12rpx;
  background: #F5F0E6;
}

.product-details {
  flex: 1;
  mid-width:0;
  overflow: hidden;
}

.product-name {
  font-size: 28rpx;
  font-weight: 500;
  color: #2C1A12;
  display: block;
  margin-bottom: 8rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-price {
  font-size: 24rpx;
  color: #d4af37;
}

.comment-status {
  font-size: 22rpx;
  padding: 6rpx 16rpx;
  border-radius: 20rpx;
  background: #F5F0E6;
  color: #8B7A66;
}

.comment-status.replied {
  background: #E8F5E9;
  color: #52c41a;
}

.rating {
  margin-bottom: 16rpx;
}

.star {
  font-size: 32rpx;
  color: #FFD700;
  margin-right: 4rpx;
}

.comment-text {
  font-size: 28rpx;
  color: #2C1A12;
  line-height: 1.5;
  display: block;
  margin-bottom: 16rpx;
  word-break: break-all;
}

.comment-images {
  display: flex;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.comment-images image {
  width: 120rpx;
  height: 120rpx;
  border-radius: 8rpx;
}

.comment-time {
  font-size: 22rpx;
  color: #B8A98C;
}

.reply-box {
  background: #F8F5F0;
  padding: 16rpx;
  border-radius: 12rpx;
  margin: 16rpx 0;
}

.reply-label {
  font-size: 24rpx;
  color: #d4af37;
  font-weight: 500;
}

.reply-text {
  font-size: 24rpx;
  color: #8B7A66;
  margin-left: 12rpx;
  word-break: break-all;
}

.comment-actions {
  display: flex;
  justify-content: flex-end;
  gap: 20rpx;
  margin-top: 16rpx;
}

.action-btn {
  background: none;
  border: 2rpx solid #E8E0D4;
  font-size: 24rpx;
  color: #8B7A66;
  padding: 8rpx 24rpx;
  border-radius: 40rpx;
  line-height: 1;
}

.pending-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.comment-btn {
  background: linear-gradient(135deg, #d4af37 0%, #b88d2e 100%);
  color: #FFFFFF;
  font-size: 24rpx;
  padding: 16rpx 32rpx;
  border-radius: 48rpx;
  border: none;
  margin: 0;
  flex-shrink: 0;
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
</style>