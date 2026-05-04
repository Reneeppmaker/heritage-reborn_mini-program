<template>
  <view class="page">
    <!-- 动态粒子背景 -->
    <view class="particles">
      <view class="particle" v-for="i in 12" :key="i" :style="getParticleStyle(i)"></view>
    </view>
    
    <!-- 主内容 -->
    <view class="content" :class="{ 'animate-in': showContent }">
      <!-- Logo 区域 - 无边框 -->
      <view class="logo-area">
        <image class="logo" src="https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/logo.png" mode="aspectFill"></image>
      </view>
      
      <!-- 标题动画 -->
      <view class="title-area">
        <view class="title-line left"></view>
        <view class="title-char-wrapper">
          <text v-for="(char, idx) in titleChars" :key="idx" class="title-char" :style="{ animationDelay: idx * 0.1 + 's' }">
            {{ char }}
          </text>
        </view>
        <view class="title-line right"></view>
      </view>
      
      <view class="subtitle">
        <text class="sub-en">Heritage Reborn</text>
      </view>
      
      <view class="slogan">
        <text class="slogan-text">让非遗技艺 · 焕发新生</text>
      </view>
      
      <view class="btn-area">
        <button @click="goToHome" class="btn" hover-class="btn-hover">
          <text class="btn-text">开启非遗之旅</text>
          <text class="btn-arrow">→</text>
        </button>
      </view>
    </view>
    
    <view class="footer">
      <text>每一件作品，都有它的故事</text>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      showContent: false,
      titleChars: ['遗', '脉', '新', '生']
    };
  },
  onLoad() {
    setTimeout(() => {
      this.showContent = true;
    }, 200);
    setTimeout(() => {
      this.autoJump();
    }, 3500);
  },
  methods: {
    getParticleStyle(index) {
      return {
        left: Math.random() * 100 + '%',
        top: Math.random() * 100 + '%',
        width: (Math.random() * 8 + 4) + 'rpx',
        height: (Math.random() * 8 + 4) + 'rpx',
        animationDuration: Math.random() * 8 + 6 + 's',
        animationDelay: Math.random() * 5 + 's'
      };
    },
    // 检查登录状态并跳转
    autoJump() {
      const token = uni.getStorageSync('token');
      const userId = uni.getStorageSync('userId');
      
      if (token && userId) {
        // 已登录，直接进入首页
        uni.switchTab({ url: '/pages/index/index' });
      } else {
        // 未登录，跳转到登录页
        uni.navigateTo({ url: '/pages/login/login' });
      }
    },
    goToHome() {
      const token = uni.getStorageSync('token');
      const userId = uni.getStorageSync('userId');
      
      if (token && userId) {
        uni.switchTab({ url: '/pages/index/index' });
      } else {
        uni.navigateTo({ url: '/pages/login/login' });
      }
    }
  }
};
</script>

<style>
.page {
  width: 100vw;
  height: 100vh;
  position: relative;
  overflow: hidden;
  background: radial-gradient(ellipse at 30% 40%, #fdf4e0 0%, #f0e0b0 50%, #e0c890 100%);
}

/* 粒子动画 */
.particles {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  pointer-events: none;
}

.particle {
  position: absolute;
  background: rgba(255, 215, 150, 0.6);
  border-radius: 50%;
  animation: floatParticle linear infinite;
}

@keyframes floatParticle {
  0% {
    transform: translateY(100vh) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 0.6;
  }
  90% {
    opacity: 0.6;
  }
  100% {
    transform: translateY(-20vh) rotate(360deg);
    opacity: 0;
  }
}

/* 主内容 */
.content {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0 40rpx;
  opacity: 0;
  transform: translateY(40rpx);
  transition: all 0.8s cubic-bezier(0.2, 0.9, 0.4, 1.2);
}

.content.animate-in {
  opacity: 1;
  transform: translateY(0);
}

/* ========== Logo 区域 - 无边框 ========== */
.logo-area {
  margin-bottom: 60rpx;
}

/* 直接显示图片，无边框无圆环 */
.logo {
  width: 280rpx;
  height: 280rpx;
  border-radius: 50%;
  box-shadow: 0 20rpx 40rpx rgba(100, 60, 20, 0.15);
  animation: logoGlow 2s ease-in-out infinite;
}

@keyframes logoGlow {
  0%, 100% {
    box-shadow: 0 20rpx 40rpx rgba(100, 60, 20, 0.15);
  }
  50% {
    box-shadow: 0 28rpx 56rpx rgba(180, 130, 50, 0.25);
  }
}

/* ========== 标题区域 ========== */
.title-area {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20rpx;
  gap: 20rpx;
}

.title-line {
  width: 60rpx;
  height: 2rpx;
}

.title-line.left {
  background: linear-gradient(90deg, transparent, #c49a3a, #8b5a2b);
}

.title-line.right {
  background: linear-gradient(90deg, #8b5a2b, #c49a3a, transparent);
}

.title-char-wrapper {
  display: flex;
  gap: 12rpx;
}

.title-char {
  font-size: 76rpx;
  font-weight: 700;
  color: #5a3a1a;
  font-family: "STKaiti", "华文楷书", "KaiTi", "楷体", serif;
  text-shadow: 2rpx 2rpx 8rpx rgba(0, 0, 0, 0.08);
  animation: charPop 0.6s cubic-bezier(0.34, 1.2, 0.64, 1) forwards;
  opacity: 0;
  transform: translateY(30rpx) scale(0.8);
}

@keyframes charPop {
  0% {
    opacity: 0;
    transform: translateY(30rpx) scale(0.8);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* 英文副标题 */
.subtitle {
  margin-bottom: 40rpx;
  overflow: hidden;
}

.sub-en {
  font-size: 26rpx;
  color: #b8860b;
  letter-spacing: 6rpx;
  font-family: "Times New Roman", serif;
  font-style: italic;
  display: inline-block;
  animation: slideIn 0.8s ease 0.6s forwards;
  opacity: 0;
  transform: translateX(-40rpx);
}

@keyframes slideIn {
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* 标语 */
.slogan {
  margin-bottom: 80rpx;
  overflow: hidden;
}

.slogan-text {
  font-size: 30rpx;
  color: #6b4a2a;
  letter-spacing: 4rpx;
  font-family: "STKaiti", "华文楷书", "KaiTi", "楷体", serif;
  position: relative;
  display: inline-block;
  padding: 12rpx 32rpx;
  background: rgba(255, 245, 220, 0.5);
  border-radius: 60rpx;
  backdrop-filter: blur(4rpx);
  animation: fadeScale 0.8s ease 0.9s forwards;
  opacity: 0;
  transform: scale(0.9);
}

@keyframes fadeScale {
  to {
    opacity: 1;
    transform: scale(1);
  }
}

/* 按钮区域 */
.btn-area {
  width: 100%;
  animation: btnSlide 0.8s ease 1.2s forwards;
  opacity: 0;
  transform: translateY(30rpx);
}

@keyframes btnSlide {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.btn {
  background: linear-gradient(135deg, #8b5a2b, #6b3a1a);
  color: #fdf8ed;
  border-radius: 80rpx;
  padding: 28rpx 0;
  font-size: 32rpx;
  font-weight: 500;
  border: none;
  box-shadow: 0 12rpx 28rpx rgba(100, 50, 20, 0.3);
  transition: all 0.3s ease;
  width: 70%;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
}

.btn-text {
  letter-spacing: 6rpx;
  font-family: "STKaiti", "华文楷书", "KaiTi", "楷体", serif;
}

.btn-arrow {
  font-size: 36rpx;
  transition: transform 0.3s ease;
}

.btn-hover {
  transform: scale(0.96);
  background: linear-gradient(135deg, #9b6a3b, #7b4a2a);
  box-shadow: 0 6rpx 16rpx rgba(100, 50, 20, 0.35);
}

.btn-hover .btn-arrow {
  transform: translateX(8rpx);
}

/* 底部文字 */
.footer {
  position: absolute;
  bottom: 60rpx;
  left: 0;
  right: 0;
  text-align: center;
  animation: fadeUp 1s ease 1.5s forwards;
  opacity: 0;
}

@keyframes fadeUp {
  to {
    opacity: 0.7;
    transform: translateY(0);
  }
}

.footer text {
  font-size: 24rpx;
  color: #a07848;
  letter-spacing: 3rpx;
  font-family: "STKaiti", "华文楷书", "KaiTi", "楷体", serif;
}
</style>