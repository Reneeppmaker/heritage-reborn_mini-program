<template>
  <view class="container">
    <!-- Logo区域 -->
    <view class="logo-section">
      <view class="logo">
        <text class="logo-text">遗</text>
      </view>
      <text class="app-name">遗脉新生</text>
      <text class="app-version">版本 v1.0.0</text>
    </view>

    <!-- 介绍卡片 -->
    <view class="card intro-card">
      <text class="card-title">关于我们</text>
      <text class="intro-text">
        「遗脉新生」是一个致力于非物质文化遗产传承与推广的平台。我们连接非遗匠人与热爱传统文化的你，让古老的技艺在数字时代焕发新生。
      </text>
    </view>

    <!-- 使命卡片 -->
    <view class="card mission-card">
      <text class="card-title">我们的使命</text>
      <view class="mission-item">
        <text class="mission-icon">🎯</text>
        <text class="mission-text">保护与传承非物质文化遗产</text>
      </view>
      <view class="mission-item">
        <text class="mission-icon">🤝</text>
        <text class="mission-text">搭建匠人与爱好者的桥梁</text>
      </view>
      <view class="mission-item">
        <text class="mission-icon">📚</text>
        <text class="mission-text">提供非遗学习与交流平台</text>
      </view>
      <view class="mission-item">
        <text class="mission-icon">🛍️</text>
        <text class="mission-text">助力非遗作品商业化推广</text>
      </view>
    </view>

    <!-- 联系方式卡片 -->
    <view class="card contact-card">
      <text class="card-title">联系我们</text>
      <view class="contact-item" @click="callUs">
        <text class="contact-icon">📞</text>
        <text class="contact-label">客服热线</text>
        <text class="contact-value">400-888-6688</text>
        <text class="arrow">›</text>
      </view>
      <view class="contact-item" @click="sendEmail">
        <text class="contact-icon">📧</text>
        <text class="contact-label">电子邮箱</text>
        <text class="contact-value">contact@yimai.com</text>
        <text class="arrow">›</text>
      </view>
      <view class="contact-item" @click="openOfficial">
        <text class="contact-icon">🌐</text>
        <text class="contact-label">官方网站</text>
        <text class="contact-value">www.yimai.com</text>
        <text class="arrow">›</text>
      </view>
    </view>

    <!-- 版权信息 -->
    <view class="copyright">
      <text>© 2026 遗脉新生 版权所有</text>
      <text>沪ICP备20260001号</text>
    </view>
  </view>
</template>

<script>
export default {
  methods: {
    callUs() {
      uni.makePhoneCall({
        phoneNumber: '4008886688'
      });
    },
    sendEmail() {
      uni.setClipboardData({
        data: 'contact@yimai.com',
        success: () => {
          uni.showToast({
            title: '邮箱已复制',
            icon: 'success'
          });
        }
      });
    },
    openOfficial() {
      uni.showModal({
        title: '提示',
        content: '即将打开官方网站',
        success: (res) => {
          if (res.confirm) {
            uni.showToast({
              title: '功能开发中',
              icon: 'none'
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
  padding: 40rpx 30rpx;
}

.logo-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 40rpx;
}

.logo {
  width: 140rpx;
  height: 140rpx;
  background: linear-gradient(135deg, #d4af37 0%, #b88d2e 100%);
  border-radius: 32rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20rpx;
  box-shadow: 0 12rpx 24rpx rgba(212, 175, 55, 0.3);
}

.logo-text {
  font-size: 64rpx;
  font-weight: 700;
  color: #FFFFFF;
}

.app-name {
  font-size: 40rpx;
  font-weight: 700;
  color: #2C1A12;
  margin-bottom: 8rpx;
}

.app-version {
  font-size: 24rpx;
  color: #B8A98C;
}

.card {
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
}

.card-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #d4af37;
  display: block;
  margin-bottom: 20rpx;
  padding-bottom: 16rpx;
  border-bottom: 2rpx solid #F5F0E6;
}

.intro-text {
  font-size: 28rpx;
  color: #4A3A28;
  line-height: 1.6;
}

.mission-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 16rpx 0;
}

.mission-icon {
  font-size: 36rpx;
}

.mission-text {
  font-size: 28rpx;
  color: #2C1A12;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx 0;
  border-bottom: 2rpx solid #F5F0E6;
}

.contact-item:last-child {
  border-bottom: none;
}

.contact-icon {
  font-size: 36rpx;
}

.contact-label {
  font-size: 28rpx;
  color: #8B7A66;
  width: 120rpx;
}

.contact-value {
  flex: 1;
  font-size: 28rpx;
  color: #2C1A12;
}

.copyright {
  text-align: center;
  padding: 40rpx 0 20rpx;
}

.copyright text {
  font-size: 22rpx;
  color: #CBBFAB;
  display: block;
  margin-bottom: 8rpx;
}
</style>