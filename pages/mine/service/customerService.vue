<template>
  <view class="container">
    <!-- 客服热线卡片 -->
    <view class="card hotline-card">
      <view class="card-header">
        <text class="card-icon">📞</text>
        <text class="card-title">客服热线</text>
      </view>
      <view class="hotline-number" @click="callHotline">
        <text>400-888-6688</text>
        <text class="call-icon">📱 点击拨打</text>
      </view>
      <text class="hotline-time">服务时间：周一至周日 9:00-21:00</text>
    </view>

    <!-- 在线客服卡片 -->
    <view class="card online-card">
      <view class="card-header">
        <text class="card-icon">💬</text>
        <text class="card-title">在线客服</text>
      </view>
      <view class="online-content">
        <text class="online-desc">智能客服小遗为您服务，工作时间人工客服在线</text>
        <button class="chat-btn" @click="startChat">联系在线客服</button>
      </view>
    </view>

    <!-- 常见问题卡片 -->
    <view class="card faq-card">
      <view class="card-header">
        <text class="card-icon">❓</text>
        <text class="card-title">常见问题</text>
      </view>
      <view class="faq-list">
        <view class="faq-item" @click="goToFaq('order')">
          <text class="faq-question">• 如何查看订单状态？</text>
          <text class="arrow">›</text>
        </view>
        <view class="faq-item" @click="goToFaq('refund')">
          <text class="faq-question">• 如何申请退换货？</text>
          <text class="arrow">›</text>
        </view>
        <view class="faq-item" @click="goToFaq('shipping')">
          <text class="faq-question">• 物流信息怎么查询？</text>
          <text class="arrow">›</text>
        </view>
        <view class="faq-item" @click="goToFaq('payment')">
          <text class="faq-question">• 支持哪些支付方式？</text>
          <text class="arrow">›</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  methods: {
    callHotline() {
      uni.makePhoneCall({
        phoneNumber: '4008886688'
      });
    },
    startChat() {
      uni.showModal({
        title: '在线客服',
        content: '客服小遗正在为您服务，请描述您的问题',
        confirmText: '开始咨询',
        success: (res) => {
          if (res.confirm) {
            uni.showToast({
              title: '客服接入中',
              icon: 'none'
            });
          }
        }
      });
    },
    goToFaq(type) {
      let title = '';
      switch(type) {
        case 'order':
          title = '订单状态说明';
          break;
        case 'refund':
          title = '退换货政策';
          break;
        case 'shipping':
          title = '物流查询指南';
          break;
        case 'payment':
          title = '支付方式说明';
          break;
      }
      uni.showModal({
        title: title,
        content: '更多帮助请咨询在线客服',
        confirmText: '联系客服',
        success: (res) => {
          if (res.confirm) {
            this.startChat();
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
  padding: 20rpx 30rpx;
}

.card {
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 24rpx;
  padding-bottom: 20rpx;
  border-bottom: 2rpx solid #F5F0E6;
}

.card-icon {
  font-size: 40rpx;
}

.card-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #2C1A12;
}

.hotline-number {
  background: #FEF5E6;
  padding: 24rpx;
  border-radius: 16rpx;
  text-align: center;
  margin-bottom: 16rpx;
}

.hotline-number text:first-child {
  font-size: 44rpx;
  font-weight: 700;
  color: #d4af37;
  display: block;
  margin-bottom: 12rpx;
}

.call-icon {
  font-size: 28rpx;
  color: #8B7A66;
}

.hotline-time {
  font-size: 24rpx;
  color: #B8A98C;
  display: block;
  text-align: center;
}

.online-desc {
  font-size: 26rpx;
  color: #8B7A66;
  display: block;
  margin-bottom: 24rpx;
  line-height: 1.5;
}

.chat-btn {
  background: linear-gradient(135deg, #d4af37 0%, #b88d2e 100%);
  color: #FFFFFF;
  font-size: 28rpx;
  padding: 20rpx;
  border-radius: 48rpx;
  border: none;
  margin: 0;
}

.faq-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.faq-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 2rpx solid #F5F0E6;
}

.faq-item:last-child {
  border-bottom: none;
}

.faq-question {
  font-size: 28rpx;
  color: #4A3A28;
}

.arrow {
  font-size: 32rpx;
  color: #CBB786;
}
</style>