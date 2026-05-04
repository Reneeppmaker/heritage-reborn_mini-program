<template>
  <view class="container">
    <!-- 顶部渐变背景 -->
    <view class="header-bg"></view>

    <!-- 用户信息卡片 -->
    <view class="user-card">
      <view class="user-info" @click="goToPersonalInfo">
        <view class="avatar-wrapper">
          <view class="avatar">
            <image v-if="userInfo.avatarUrl" :src="userInfo.avatarUrl" mode="aspectFill" style="width: 100%; height: 100%; border-radius: 50%;"></image>
            <text v-else class="avatar-text">{{ userInfo.avatarText || (userInfo.nickname ? userInfo.nickname.charAt(0) : '遗') }}</text>
          </view>
          <view class="avatar-edit" @click.stop="editAvatar">
            <text>✎</text>
          </view>
        </view>
        <view class="user-details">
          <view class="nickname-row">
            <text class="nickname">{{ userInfo.nickname }}</text>
          </view>
          <view class="level-badge">{{ userInfo.level }}</view>
          <text class="phone">{{ userInfo.phone }}</text>
          <text class="register-time">注册时间：{{ formatTime(userInfo.registerTime) }}</text>
        </view>
      </view>
      <view class="qr-code-btn" @click="showMyQRCode">
        <text>📱 我的名片</text>
      </view>
    </view>

    <!-- 黄色背景延伸区域 -->
    <view class="yellow-bg-extend"></view>

    <!-- 数据统计卡片 -->
    <view class="stats-card">
      <view class="stat-item" @click="goToFavorites">
        <text class="stat-num">{{ stats.favorites || 0 }}</text>
        <text class="stat-label">收藏作品</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item" @click="goToFollowArtisans">
        <text class="stat-num">{{ stats.followArtisans || 0 }}</text>
        <text class="stat-label">关注的匠人</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item" @click="goToMyOrders">
        <text class="stat-num">{{ stats.orders || 0 }}</text>
        <text class="stat-label">订单数量</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item">
        <text class="stat-num">{{ stats.learningDays || 36 }}</text>
        <text class="stat-label">学习天数</text>
      </view>
    </view>

    <!-- 功能菜单组1：交易相关 -->
    <view class="menu-group">
      <view class="menu-group-title">我的交易</view>
      <view class="menu-list">
        <view class="menu-item" @click="goToMyOrders">
          <view class="menu-left">
            <view class="menu-icon icon-orders"></view>
            <text class="menu-text">我的订单</text>
          </view>
          <view class="menu-right">
            <text class="order-status" v-if="pendingOrders > 0">{{ pendingOrders }}笔待付款</text>
            <text class="arrow">›</text>
          </view>
        </view>
        <view class="menu-item" @click="goToMyCart">
          <view class="menu-left">
            <view class="menu-icon icon-cart"></view>
            <text class="menu-text">我的购物车</text>
          </view>
          <text class="arrow">›</text>
        </view>
        <view class="menu-item" @click="goToMyGoods">
          <view class="menu-left">
            <view class="menu-icon icon-goods"></view>
            <text class="menu-text">我的商品</text>
          </view>
          <text class="arrow">›</text>
        </view>
        <view class="menu-item" @click="goToMyCourses">
          <view class="menu-left">
            <view class="menu-icon icon-course"></view>
            <text class="menu-text">我的课程</text>
          </view>
          <view class="menu-right">
            <text class="course-progress" v-if="learningProgress > 0">学习进度 {{ learningProgress }}%</text>
            <text class="arrow">›</text>
          </view>
        </view>
        <view class="menu-item" @click="goToAddress">
          <view class="menu-left">
            <view class="menu-icon icon-address"></view>
            <text class="menu-text">收货地址</text>
          </view>
          <text class="arrow">›</text>
        </view>
      </view>
    </view>

    <!-- 功能菜单组2：互动与社区（已删除重复的关注的匠人） -->
    <view class="menu-group">
      <view class="menu-group-title">我的互动</view>
      <view class="menu-list">
        <view class="menu-item" @click="goToMyComments">
          <view class="menu-left">
            <view class="menu-icon icon-comment"></view>
            <text class="menu-text">我的评价</text>
          </view>
          <text class="arrow">›</text>
        </view>
        <view class="menu-item" @click="goToMyPosts">
          <view class="menu-left">
            <view class="menu-icon icon-post"></view>
            <text class="menu-text">我的动态</text>
          </view>
          <text class="arrow">›</text>
        </view>
        <view class="menu-item" @click="goToReceivedBlessings">
          <view class="menu-left">
            <view class="menu-icon icon-blessing"></view>
            <text class="menu-text">收到的祝福</text>
          </view>
          <view class="menu-right">
            <text class="blessing-count" v-if="blessingCount > 0">{{ blessingCount }}</text>
            <text class="arrow">›</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 功能菜单组3：服务与帮助 -->
    <view class="menu-group">
      <view class="menu-group-title">服务与帮助</view>
      <view class="menu-list">
        <view class="menu-item" @click="goToCustomerService">
          <view class="menu-left">
            <view class="menu-icon icon-service"></view>
            <text class="menu-text">客服中心</text>
          </view>
          <text class="arrow">›</text>
        </view>
        <view class="menu-item" @click="goToAbout">
          <view class="menu-left">
            <view class="menu-icon icon-about"></view>
            <text class="menu-text">关于我们</text>
          </view>
          <text class="arrow">›</text>
        </view>
        <view class="menu-item" @click="goToFeedback">
          <view class="menu-left">
            <view class="menu-icon icon-feedback"></view>
            <text class="menu-text">意见反馈</text>
          </view>
          <text class="arrow">›</text>
        </view>
      </view>
    </view>

    <!-- 退出登录按钮 -->
    <view class="logout-btn" @click="handleLogout">
      <text>退出登录</text>
    </view>

    <!-- 版本信息 -->
    <view class="version">
      <text>遗脉新生 v1.0.0</text>
      <text class="copyright">让非遗技艺 · 焕发新生</text>
    </view>
  </view>
</template>

<script>
import { API_BASE_URL } from '@/config.js';

export default {
  data() {
    return {
      userId: null,
      userInfo: {
        nickname: '非遗爱好者',
        phone: '138****8000',
        registerTime: '',
        avatarText: '遗',
        avatarUrl: '',
        level: 'Lv.3 · 非遗传承人'
      },
      stats: {
        favorites: 0,
        followArtisans: 0,
        orders: 0,
        learningDays: 36
      },
      pendingOrders: 0,
      learningProgress: 0,
      blessingCount: 0
    };
  },
  
  onLoad() {
    this.userId = uni.getStorageSync('userId') || 1;
    //this.initData();
    this.addEventListeners();
  },
  
  onShow() {
    // 每次页面显示时强制刷新所有统计数据
    console.log('个人中心页面显示，刷新数据');
    this.refreshAllStats();
    this.loadUserInfo();
	
	// 添加一个延迟刷新，确保子页面操作完成
	  setTimeout(() => {
	    this.refreshAllStats();
	  }, 500);
  },
  
  onUnload() {
    this.removeEventListeners();
  },
  
  methods: {
    formatTime(time) {
      if (!time) return '--';
      try {
        const date = new Date(time);
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      } catch (e) {
        return time;
      }
    },
    
    // 核心方法：强制从本地存储刷新所有统计数据
    refreshAllStats() {
      console.log('========== 开始刷新统计数据 ==========');
      
      // 1. 刷新收藏数量（从 favoritesList 计算）
      let favoritesCount = 0;
      const favoritesList = uni.getStorageSync('favoritesList');
      if (favoritesList && typeof favoritesList === 'object') {
        favoritesCount = (favoritesList.goods?.length || 0) + 
                          (favoritesList.artisan?.length || 0) + 
                          (favoritesList.course?.length || 0);
      } else {
        const oldFavorites = uni.getStorageSync('favorites') || [];
        favoritesCount = oldFavorites.length;
      }
      this.stats.favorites = favoritesCount;
      console.log('收藏数量:', favoritesCount);
      
      // 2. 刷新关注数量（从 followArtisansList 计算）
      const followList = uni.getStorageSync('followArtisansList') || [];
      this.stats.followArtisans = followList.length;
      console.log('关注数量:', followList.length);
      
      // 3. 刷新订单数量（从 ordersList 计算）
      const ordersList = uni.getStorageSync('ordersList') || [];
      this.stats.orders = ordersList.length;
      
      // 4. 计算待付款订单数量
      this.pendingOrders = ordersList.filter(order => 
        order.status === 'pending' || order.status === '待付款'
      ).length;
      console.log('订单数量:', ordersList.length, '待付款:', this.pendingOrders);
      
      // 5. 刷新学习进度和天数
      const myCourses = uni.getStorageSync('myCourses') || [];
      if (myCourses.length > 0) {
        const totalProgress = myCourses.reduce((sum, c) => sum + (c.progress || 0), 0);
        this.learningProgress = Math.round(totalProgress / myCourses.length);
        this.stats.learningDays = myCourses.length * 5 + 30;
      } else {
        this.learningProgress = 45;
        this.stats.learningDays = 36;
      }
      console.log('学习进度:', this.learningProgress, '%');
      
      // 6. 刷新未读祝福数量
      const blessings = uni.getStorageSync('blessings') || [];
      this.blessingCount = blessings.filter(b => !b.isRead).length;
      
      // 保存到本地统计对象
      const stats = uni.getStorageSync('userStats') || {};
      stats.favorites = this.stats.favorites;
      stats.followArtisans = this.stats.followArtisans;
      stats.orders = this.stats.orders;
      stats.learningDays = this.stats.learningDays;
      uni.setStorageSync('userStats', stats);
      
      console.log('========== 刷新完成 ==========');
      this.$forceUpdate();
    },
    
    // 加载用户信息
    loadUserInfo() {
      const storedInfo = uni.getStorageSync('userInfo');
      if (storedInfo) {
        this.userInfo = {
          nickname: storedInfo.nickname || '非遗爱好者',
          phone: storedInfo.phone || '',
          registerTime: storedInfo.registerTime || '',
          avatarText: storedInfo.avatarText || (storedInfo.nickname ? storedInfo.nickname.charAt(0) : '遗'),
          avatarUrl: storedInfo.avatarUrl || '',
          level: storedInfo.level || 'Lv.1 · 非遗爱好者'
        };
      }
      
      uni.request({
        url: API_BASE_URL + '/user/info',
        method: 'GET',
        data: { userId: this.userId },
        timeout: 5000,
        success: (res) => {
          if (res.data && res.data.code === 200 && res.data.data) {
            const data = res.data.data;
            this.userInfo.nickname = data.nickname || this.userInfo.nickname;
            this.userInfo.phone = data.phone || this.userInfo.phone;
            this.userInfo.registerTime = data.registerTime || this.userInfo.registerTime;
            this.userInfo.level = data.level || 'Lv.1 · 非遗爱好者';
            uni.setStorageSync('userInfo', this.userInfo);
          }
        }
      });
    },
    
    // 添加事件监听
    addEventListeners() {
      // 监听关注数量变化
      uni.$on('updateFollowCount', (data) => {
        console.log('收到关注数量更新:', data.count);
        this.stats.followArtisans = data.count;
        const stats = uni.getStorageSync('userStats') || {};
        stats.followArtisans = data.count;
        uni.setStorageSync('userStats', stats);
        this.$forceUpdate();
      });
      
      // 监听收藏数量变化
      uni.$on('updateFavoriteCount', (data) => {
        console.log('收到收藏数量更新:', data.count);
        this.stats.favorites = data.count;
        const stats = uni.getStorageSync('userStats') || {};
        stats.favorites = data.count;
        uni.setStorageSync('userStats', stats);
        this.$forceUpdate();
      });
      
      // 监听订单数量变化
      uni.$on('updateOrderCount', (data) => {
        console.log('收到订单数量更新:', data.count);
        this.stats.orders = data.count;
        const stats = uni.getStorageSync('userStats') || {};
        stats.orders = data.count;
        uni.setStorageSync('userStats', stats);
        this.$forceUpdate();
      });
      
      // 监听学习进度变化
      uni.$on('updateLearningProgress', (data) => {
        console.log('收到学习进度更新:', data);
        this.learningProgress = data.progress;
        this.stats.learningDays = data.days;
        this.$forceUpdate();
      });
      
      // 监听强制刷新事件
      uni.$on('refreshUserStats', () => {
        this.refreshAllStats();
      });
    },
    
    // 移除事件监听
    removeEventListeners() {
      uni.$off('updateFollowCount');
      uni.$off('updateFavoriteCount');
      uni.$off('updateOrderCount');
      uni.$off('updateLearningProgress');
      uni.$off('refreshUserStats');
    },
    
    // 编辑头像
    editAvatar() {
      uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        success: (res) => {
          const tempFilePath = res.tempFilePaths[0];
          uni.showLoading({ title: '上传中...' });
          
          this.userInfo.avatarUrl = tempFilePath;
          this.userInfo.avatarText = '';
          
          const userInfo = uni.getStorageSync('userInfo') || {};
          userInfo.avatarUrl = tempFilePath;
          userInfo.avatarText = '';
          uni.setStorageSync('userInfo', userInfo);
          
          uni.hideLoading();
          uni.showToast({ title: '头像更新成功', icon: 'success' });
          
          uni.uploadFile({
            url: API_BASE_URL + '/user/avatar',
            filePath: tempFilePath,
            name: 'file',
            formData: { userId: this.userId },
            fail: () => {
              console.log('后端上传失败，已保存到本地');
            }
          });
        }
      });
    },
    
    showMyQRCode() {
      uni.showModal({
        title: '我的非遗名片',
        content: '扫码即可查看我的收藏、评价和匠人故事',
        confirmText: '生成名片',
        success: (res) => {
          if (res.confirm) {
            uni.showToast({ title: '名片生成中', icon: 'none' });
          }
        }
      });
    },
    
    goToPersonalInfo() { 
      uni.navigateTo({ url: '/pages/mine/interact/info' });
    },
    
    goToMyOrders() { 
      uni.navigateTo({ url: '/pages/mine/trade/orders' });
    },
    
    goToMyCart() { 
      uni.navigateTo({ url: '/pages/mine/trade/cart' });
    },
    
    goToMyGoods() { 
      uni.navigateTo({ url: '/pages/mine/trade/goods' });
    },
    
    goToMyCourses() { 
      uni.navigateTo({ url: '/pages/mine/trade/courses' });
    },
    
    goToMyLearning() { 
      uni.navigateTo({ url: '/pages/mine/trade/courses' });
    },
    
    goToAddress() { 
      uni.navigateTo({ url: '/pages/mine/trade/address' });
    },
    
    goToFavorites() { 
      uni.navigateTo({ url: '/pages/mine/interact/favorites' });
    },
    
    goToFollowArtisans() { 
      uni.navigateTo({ url: '/pages/mine/interact/follow' });
    },
    
    goToMyComments() { 
      uni.navigateTo({ url: '/pages/mine/interact/comments' });
    },
    
    goToMyPosts() { 
      uni.navigateTo({ url: '/pages/mine/interact/posts' });
    },
    
    goToReceivedBlessings() { 
      uni.navigateTo({ url: '/pages/mine/interact/blessings' });
    },
    
    goToCustomerService() { 
      uni.navigateTo({ url: '/pages/mine/service/customerService' });
    },
    
    goToAbout() { 
      uni.navigateTo({ url: '/pages/mine/service/about' });
    },
    
    goToFeedback() { 
      uni.navigateTo({ url: '/pages/mine/service/feedback' });
    },
    
    handleLogout() {
      uni.showModal({
        title: '提示',
        content: '确定要退出登录吗？',
        confirmColor: '#d4af37',
        success: (res) => {
          if (res.confirm) {
            uni.removeStorageSync('userInfo');
            uni.removeStorageSync('token');
            uni.removeStorageSync('userId');
            uni.removeStorageSync('userStats');
            uni.removeStorageSync('favoritesList');
            uni.removeStorageSync('followArtisansList');
            uni.removeStorageSync('ordersList');
            uni.removeStorageSync('cartList');
            uni.removeStorageSync('learningDays');
            uni.removeStorageSync('myCourses');
            
            uni.showToast({ title: '已退出登录', icon: 'success', duration: 1500 });
            setTimeout(() => { 
              uni.reLaunch({ url: '/pages/splash/splash' }); 
            }, 1500);
          }
        }
      });
    }
  }
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: #FFFBF5;
  position: relative;
  padding-bottom: 40rpx;
}

.header-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 320rpx;
  background: linear-gradient(135deg, #d4af37 0%, #b88d2e 100%);
  border-radius: 0 0 48rpx 48rpx;
}

.user-card {
  position: relative;
  margin: 40rpx 30rpx 0rpx;
  background: #FFFFFF;
  border-radius: 32rpx;
  padding: 32rpx;
  box-shadow: 0 12rpx 32rpx rgba(0, 0, 0, 0.08);
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 3;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 24rpx;
  flex: 1;
}

.avatar-wrapper {
  position: relative;
}

.avatar {
  width: 100rpx;
  height: 100rpx;
  background: linear-gradient(145deg, #E7DBC0, #CBB786);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  box-shadow: 0 6rpx 12rpx rgba(0, 0, 0, 0.1);
}

.avatar-text {
  font-size: 44rpx;
  font-weight: 600;
  color: #4E3622;
}

.avatar-edit {
  position: absolute;
  bottom: -4rpx;
  right: -4rpx;
  width: 36rpx;
  height: 36rpx;
  background: #d4af37;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  color: #FFFFFF;
  box-shadow: 0 2rpx 6rpx rgba(0, 0, 0, 0.2);
}

.user-details {
  flex: 1;
}

.nickname-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  flex-wrap: wrap;
}

.nickname {
  font-size: 36rpx;
  font-weight: 700;
  color: #2C1A12;
}

.level-badge {
  display: inline-block;
  font-size: 20rpx;
  background: #FEF5E6;
  color: #d4af37;
  padding: 4rpx 16rpx;
  border-radius: 24rpx;
  font-weight: 600;
  margin-bottom: 12rpx;
  width: fit-content;
}

.phone {
  font-size: 24rpx;
  color: #8B7A66;
  display: block;
  margin-bottom: 6rpx;
}

.register-time {
  font-size: 20rpx;
  color: #B8A98C;
}

.qr-code-btn {
  background: #F5F0E6;
  padding: 14rpx 24rpx;
  border-radius: 48rpx;
  font-size: 24rpx;
  color: #8B5A2B;
}

.yellow-bg-extend {
  background: linear-gradient(135deg, #d4af37 0%, #b88d2e 100%);
  height: 50rpx;
  margin: 0 30rpx;
  border-radius: 0 0 32rpx 32rpx;
  position: relative;
  z-index: 1;
  margin-top: -16rpx;
}

.stats-card {
  background: #FFFFFF;
  margin: 20rpx 30rpx 24rpx;
  border-radius: 28rpx;
  padding: 32rpx 20rpx;
  display: flex;
  justify-content: space-around;
  align-items: center;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
  position: relative;
  z-index: 2;
}

.stat-item {
  flex: 1;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.stat-num {
  font-size: 40rpx;
  font-weight: 700;
  color: #d4af37;
  line-height: 1;
}

.stat-label {
  font-size: 28rpx;
  color: #8B7A66;
  line-height: 1;
}

.stat-divider {
  width: 2rpx;
  height: 56rpx;
  background: #E8E0D4;
  flex-shrink: 0;
}

.menu-group {
  margin: 0 30rpx 24rpx;
}

.menu-group-title {
  font-size: 26rpx;
  color: #B8A98C;
  padding-left: 8rpx;
  margin-bottom: 12rpx;
}

.menu-list {
  background: #FFFFFF;
  border-radius: 28rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
}

.menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 28rpx;
  border-bottom: 2rpx solid #F5F0E6;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-left {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.menu-icon {
  width: 48rpx;
  height: 48rpx;
  border-radius: 24rpx;
  background-size: 60%;
  background-repeat: no-repeat;
  background-position: center;
}

.icon-orders { background-color: #d4af3720; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23d4af37' stroke-width='2'%3E%3Cpath d='M3 6h18M9 12h6M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z'/%3E%3C/svg%3E"); background-size: 60%; }
.icon-cart { background-color: #d4af3720; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23d4af37' stroke-width='2'%3E%3Ccircle cx='9' cy='21' r='1'/%3E%3Ccircle cx='17' cy='21' r='1'/%3E%3Cpath d='M3 6h3l2.68 13.39a2 2 0 0 0 2 1.61h8.64a2 2 0 0 0 2-1.61L21 6H3z'/%3E%3Cpath d='M6 6l1.5-3h9l1.5 3'/%3E%3C/svg%3E"); background-size: 60%; }
.icon-goods { background-color: #d4af3720; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23d4af37' stroke-width='2'%3E%3Crect x='2' y='7' width='20' height='14' rx='2'/%3E%3Cpath d='M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16'/%3E%3C/svg%3E"); background-size: 60%; }
.icon-course { background-color: #d4af3720; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23d4af37' stroke-width='2'%3E%3Cpath d='M12 6v7m0 0v7m0-7h7m-7 0H5'/%3E%3Ccircle cx='12' cy='12' r='9'/%3E%3C/svg%3E"); background-size: 60%; }
.icon-address { background-color: #d4af3720; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23d4af37' stroke-width='2'%3E%3Cpath d='M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z'/%3E%3Ccircle cx='12' cy='10' r='3'/%3E%3C/svg%3E"); background-size: 60%; }
.icon-comment { background-color: #d4af3720; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23d4af37' stroke-width='2'%3E%3Cpath d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'/%3E%3C/svg%3E"); background-size: 60%; }
.icon-post { background-color: #d4af3720; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23d4af37' stroke-width='2'%3E%3Cpath d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='12' cy='7' r='4'/%3E%3C/svg%3E"); background-size: 60%; }
.icon-blessing { background-color: #d4af3720; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23d4af37' stroke-width='2'%3E%3Cpath d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z'/%3E%3Cpath d='M12 6v6l4 2'/%3E%3C/svg%3E"); background-size: 60%; }
.icon-service { background-color: #d4af3720; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23d4af37' stroke-width='2'%3E%3Cpath d='M21 16v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2M7 10l5 5 5-5'/%3E%3C/svg%3E"); background-size: 60%; }
.icon-about { background-color: #d4af3720; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23d4af37' stroke-width='2'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3Cpath d='M12 16v-4M12 8h.01'/%3E%3C/svg%3E"); background-size: 60%; }
.icon-feedback { background-color: #d4af3720; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23d4af37' stroke-width='2'%3E%3Cpath d='M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z'/%3E%3C/svg%3E"); background-size: 60%; }

.menu-text {
  font-size: 30rpx;
  color: #2C241A;
  font-weight: 500;
}

.menu-right {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.order-status, .course-progress, .blessing-count {
  font-size: 24rpx;
  color: #d4af37;
}

.blessing-count {
  background: #ff4d4f;
  color: #fff;
  padding: 2rpx 12rpx;
  border-radius: 30rpx;
}

.arrow {
  font-size: 36rpx;
  color: #CBB786;
  font-weight: 300;
}

.logout-btn {
  background: #FFFFFF;
  margin: 0 30rpx 24rpx;
  padding: 28rpx;
  border-radius: 48rpx;
  text-align: center;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
  border: 2rpx solid #F0E5D8;
}

.logout-btn text {
  font-size: 32rpx;
  font-weight: 600;
  color: #d4af37;
}

.version {
  text-align: center;
  padding: 32rpx 0 20rpx;
}

.version text {
  font-size: 22rpx;
  color: #CBBFAB;
  display: block;
}

.copyright {
  margin-top: 8rpx;
  font-size: 20rpx;
}
</style>