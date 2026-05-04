<template>
  <view class="container">
    <view class="logo-section">
      <image class="logo-icon" src="https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/logo.png" mode="aspectFill"></image>
      <text class="app-name">遗脉新生</text>
      <text class="slogan">让非遗技艺 · 焕发新生</text>
    </view>

    <view class="feature-list">
      <view class="feature-item">
        <text class="feature-icon">📖</text>
        <text class="feature-text">一物一码，聆听匠人故事</text>
      </view>
      <view class="feature-item">
        <text class="feature-icon">👵</text>
        <text class="feature-text">银发匠人，亲手制作祝福</text>
      </view>
      <view class="feature-item">
        <text class="feature-icon">💬</text>
        <text class="feature-text">互动社区，与匠人对话</text>
      </view>
    </view>

    <view class="login-section">
      <button class="wx-login-btn" open-type="getUserInfo" @getuserinfo="handleGetUserInfo">
        <text>📱 微信授权登录</text>
      </button>
      <view class="agreement">
        <checkbox :checked="agreeChecked" @click="toggleAgree" style="transform:scale(0.7)" />
        <text class="agree-text">我已阅读并同意</text>
        <text class="link" @click="goToAgreement">《用户协议》</text>
        <text class="agree-text">和</text>
        <text class="link" @click="goToPrivacy">《隐私政策》</text>
      </view>
    </view>

    <view class="guest-login" @click="guestLogin">
      <text>暂不登录，先逛逛</text>
    </view>
  </view>
</template>

<script>
import { API_BASE_URL } from '@/config.js';

export default {
  data() {
    return {
      agreeChecked: true
    }
  },
  methods: {
    toggleAgree() {
      this.agreeChecked = !this.agreeChecked;
    },
    handleGetUserInfo(e) {
      if (!this.agreeChecked) {
        uni.showToast({ title: '请先同意用户协议', icon: 'none' });
        return;
      }
      
      if (e.detail.userInfo) {
        const userInfo = e.detail.userInfo;
        this.doLogin(userInfo);
      } else {
        uni.showToast({ title: '授权失败', icon: 'none' });
      }
    },
    doLogin(userInfo) {
      uni.showLoading({ title: '登录中...' });
      
      uni.login({
        provider: 'weixin',
        success: (loginRes) => {
          uni.request({
            url: API_BASE_URL + '/user/login',
            method: 'POST',
            data: {
              code: loginRes.code,
              nickname: userInfo.nickName,
              avatar: userInfo.avatarUrl
            },
            success: (res) => {
              uni.hideLoading();
              if (res.data && res.data.code === 200) {
                // 保存登录信息
                uni.setStorageSync('token', res.data.token);
                uni.setStorageSync('userId', res.data.userId);
                uni.setStorageSync('userInfo', {
                  nickname: res.data.userInfo?.nickname || userInfo.nickName,
                  avatarUrl: res.data.userInfo?.avatar || userInfo.avatarUrl,
                  phone: res.data.userInfo?.phone || '',
                  registerTime: res.data.userInfo?.registerTime || new Date().toISOString(),
                  level: res.data.userInfo?.level || 'Lv.1 · 非遗爱好者'
                });
                
                uni.showToast({ title: '登录成功', icon: 'success' });
                setTimeout(() => {
                  uni.switchTab({ url: '/pages/index/index' });
                }, 1000);
              } else {
                this.mockLogin(userInfo);
              }
            },
            fail: () => {
              uni.hideLoading();
              this.mockLogin(userInfo);
            }
          });
        },
        fail: () => {
          uni.hideLoading();
          this.mockLogin(userInfo);
        }
      });
    },
    mockLogin(userInfo) {
      const userId = Date.now();
      const token = 'mock_token_' + userId;
      const now = new Date().toISOString();
      
      uni.setStorageSync('token', token);
      uni.setStorageSync('userId', userId);
      uni.setStorageSync('userInfo', {
        id: userId,
        nickname: userInfo.nickName,
        avatarUrl: userInfo.avatarUrl,
        phone: '',
        level: 'Lv.1 · 非遗爱好者',
        registerTime: now
      });
      
      uni.showToast({ title: '登录成功', icon: 'success' });
      setTimeout(() => {
        uni.switchTab({ url: '/pages/index/index' });
      }, 1000);
    },
    guestLogin() {
      uni.switchTab({ url: '/pages/index/index' });
    },
    goToAgreement() {
      uni.showToast({ title: '用户协议', icon: 'none' });
    },
    goToPrivacy() {
      uni.showToast({ title: '隐私政策', icon: 'none' });
    }
  }
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: #FFFBF5;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 40rpx 60rpx;
}

.logo-section {
  text-align: center;
  margin-bottom: 80rpx;
}

.logo-icon {
  width: 160rpx;
  height: 160rpx;
  border-radius: 50%;
  margin: 0 auto 30rpx;
  box-shadow: 0 20rpx 40rpx rgba(0,0,0,0.1);
}

.app-name {
  font-size: 48rpx;
  font-weight: bold;
  color: #d4af37;
  display: block;
  margin-bottom: 16rpx;
}

.slogan {
  font-size: 26rpx;
  color: #8B7A66;
}

.feature-list {
  background: #FFFFFF;
  border-radius: 32rpx;
  padding: 40rpx;
  width: 100%;
  margin-bottom: 80rpx;
  box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.04);
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 20rpx 0;
}

.feature-icon {
  font-size: 40rpx;
}

.feature-text {
  font-size: 28rpx;
  color: #5C4B32;
}

.login-section {
  width: 100%;
}

.wx-login-btn {
  background: #d4af37;
  color: #fff;
  border-radius: 60rpx;
  padding: 28rpx 0;
  font-size: 32rpx;
  font-weight: 600;
  border: none;
  margin-bottom: 30rpx;
}

.wx-login-btn::after {
  border: none;
}

.agreement {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  flex-wrap: wrap;
}

.agree-text {
  font-size: 24rpx;
  color: #8B7A66;
}

.link {
  font-size: 24rpx;
  color: #d4af37;
  text-decoration: underline;
}

.guest-login {
  margin-top: 60rpx;
  padding: 20rpx;
}

.guest-login text {
  font-size: 26rpx;
  color: #8B7A66;
  text-decoration: underline;
}
</style>