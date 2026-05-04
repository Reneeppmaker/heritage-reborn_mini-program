<template>
  <view class="container">
    <!-- 账号与安全 -->
    <view class="setting-group">
      <view class="group-title">账号与安全</view>
      <view class="setting-list">
        <view class="setting-item" @click="goToPersonalInfo">
          <view class="item-left">
            <text class="item-icon">👤</text>
            <text class="item-label">个人资料</text>
          </view>
          <view class="item-right">
            <text class="item-value">{{ userInfo.nickname }}</text>
            <text class="arrow">›</text>
          </view>
        </view>
        <view class="setting-item" @click="goToChangePassword">
          <view class="item-left">
            <text class="item-icon">🔐</text>
            <text class="item-label">修改密码</text>
          </view>
          <text class="arrow">›</text>
        </view>
        <view class="setting-item" @click="goToPhoneManage">
          <view class="item-left">
            <text class="item-icon">📱</text>
            <text class="item-label">手机号管理</text>
          </view>
          <view class="item-right">
            <text class="item-value">{{ userInfo.phone }}</text>
            <text class="arrow">›</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 通知与隐私 -->
    <view class="setting-group">
      <view class="group-title">通知与隐私</view>
      <view class="setting-list">
        <view class="setting-item" @click="toggleNotification">
          <view class="item-left">
            <text class="item-icon">🔔</text>
            <text class="item-label">消息通知</text>
          </view>
          <switch :checked="notificationEnabled" color="#d4af37" @change="toggleNotification" />
        </view>
        <view class="setting-item" @click="goToPrivacy">
          <view class="item-left">
            <text class="item-icon">🔒</text>
            <text class="item-label">隐私设置</text>
          </view>
          <text class="arrow">›</text>
        </view>
        <view class="setting-item" @click="goToBlacklist">
          <view class="item-left">
            <text class="item-icon">🚫</text>
            <text class="item-label">黑名单</text>
          </view>
          <text class="arrow">›</text>
        </view>
      </view>
    </view>

    <!-- 通用设置 -->
    <view class="setting-group">
      <view class="group-title">通用设置</view>
      <view class="setting-list">
        <view class="setting-item" @click="clearCache">
          <view class="item-left">
            <text class="item-icon">🗑️</text>
            <text class="item-label">清除缓存</text>
          </view>
          <view class="item-right">
            <text class="item-value">{{ cacheSize }}</text>
            <text class="arrow">›</text>
          </view>
        </view>
        <view class="setting-item" @click="goToLanguage">
          <view class="item-left">
            <text class="item-icon">🌐</text>
            <text class="item-label">语言设置</text>
          </view>
          <view class="item-right">
            <text class="item-value">简体中文</text>
            <text class="arrow">›</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 其他 -->
    <view class="setting-group">
      <view class="group-title">其他</view>
      <view class="setting-list">
        <view class="setting-item" @click="goToUserAgreement">
          <view class="item-left">
            <text class="item-icon">📄</text>
            <text class="item-label">用户协议</text>
          </view>
          <text class="arrow">›</text>
        </view>
        <view class="setting-item" @click="goToPrivacyPolicy">
          <view class="item-left">
            <text class="item-icon">📋</text>
            <text class="item-label">隐私政策</text>
          </view>
          <text class="arrow">›</text>
        </view>
      </view>
    </view>

    <!-- 版本信息 -->
    <view class="version-info">
      <text>遗脉新生 v1.0.0</text>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      userInfo: {
        nickname: '非遗爱好者',
        phone: '138****8000'
      },
      notificationEnabled: true,
      cacheSize: '128MB'
    };
  },
  onShow() {
    this.loadUserInfo();
  },
  methods: {
    loadUserInfo() {
      const storedInfo = uni.getStorageSync('userInfo');
      if (storedInfo) {
        this.userInfo = { ...this.userInfo, ...storedInfo };
      }
    },
    goToPersonalInfo() {
      uni.navigateTo({ url: '/pages/mine/info/info' });
    },
    goToChangePassword() {
      uni.showModal({
        title: '修改密码',
        content: '请输入新密码',
        editable: true,
        placeholderText: '输入新密码',
        success: (res) => {
          if (res.confirm && res.content) {
            uni.showToast({ title: '密码修改成功', icon: 'success' });
          }
        }
      });
    },
    goToPhoneManage() {
      uni.showToast({ title: '功能开发中', icon: 'none' });
    },
    toggleNotification(e) {
      this.notificationEnabled = e.detail.value;
      uni.showToast({
        title: this.notificationEnabled ? '已开启通知' : '已关闭通知',
        icon: 'none'
      });
    },
    goToPrivacy() {
      uni.showToast({ title: '功能开发中', icon: 'none' });
    },
    goToBlacklist() {
      uni.showToast({ title: '暂无黑名单', icon: 'none' });
    },
    clearCache() {
      uni.showModal({
        title: '清除缓存',
        content: '确定要清除缓存吗？',
        success: (res) => {
          if (res.confirm) {
            this.cacheSize = '0MB';
            uni.showToast({ title: '缓存已清除', icon: 'success' });
          }
        }
      });
    },
    goToLanguage() {
      uni.showToast({ title: '功能开发中', icon: 'none' });
    },
    goToUserAgreement() {
      uni.showModal({
        title: '用户协议',
        content: '这是用户协议内容...',
        showCancel: false
      });
    },
    goToPrivacyPolicy() {
      uni.showModal({
        title: '隐私政策',
        content: '这是隐私政策内容...',
        showCancel: false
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

.setting-group {
  margin-bottom: 24rpx;
}

.group-title {
  font-size: 26rpx;
  color: #B8A98C;
  padding-left: 8rpx;
  margin-bottom: 12rpx;
}

.setting-list {
  background: #FFFFFF;
  border-radius: 24rpx;
  overflow: hidden;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 28rpx;
  border-bottom: 2rpx solid #F5F0E6;
}

.setting-item:last-child {
  border-bottom: none;
}

.item-left {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.item-icon {
  font-size: 36rpx;
}

.item-label {
  font-size: 28rpx;
  color: #2C1A12;
  font-weight: 500;
}

.item-right {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.item-value {
  font-size: 26rpx;
  color: #8B7A66;
}

.arrow {
  font-size: 36rpx;
  color: #CBB786;
}

.version-info {
  text-align: center;
  padding: 40rpx 0 20rpx;
}

.version-info text {
  font-size: 24rpx;
  color: #CBBFAB;
}
</style>