<template>
  <view class="container">
    <!-- 反馈类型 -->
    <view class="card">
      <view class="card-title">反馈类型</view>
      <view class="type-list">
        <view 
          class="type-item" 
          :class="{ active: feedbackType === 'bug' }"
          @click="feedbackType = 'bug'"
        >
          <text>🐛 功能异常</text>
        </view>
        <view 
          class="type-item" 
          :class="{ active: feedbackType === 'suggest' }"
          @click="feedbackType = 'suggest'"
        >
          <text>💡 功能建议</text>
        </view>
        <view 
          class="type-item" 
          :class="{ active: feedbackType === 'content' }"
          @click="feedbackType = 'content'"
        >
          <text>📝 内容问题</text>
        </view>
        <view 
          class="type-item" 
          :class="{ active: feedbackType === 'other' }"
          @click="feedbackType = 'other'"
        >
          <text>📢 其他</text>
        </view>
      </view>
    </view>

    <!-- 反馈内容 -->
    <view class="card">
      <view class="card-title">反馈内容</view>
      <textarea 
        class="feedback-input"
        v-model="feedbackContent"
        placeholder="请详细描述您的问题或建议，我们会认真对待每一条反馈..."
        maxlength="500"
        auto-height
      ></textarea>
      <view class="char-count">
        <text>{{ feedbackContent.length }}/500</text>
      </view>
    </view>

    <!-- 联系方式 -->
    <view class="card">
      <view class="card-title">联系方式</view>
      <input 
        class="contact-input"
        v-model="contact"
        placeholder="请输入手机号或邮箱（方便我们联系您）"
        type="text"
      />
    </view>

    <!-- 上传图片 -->
    <view class="card">
      <view class="card-title">上传截图</view>
      <view class="image-list">
        <view 
          class="image-item" 
          v-for="(img, idx) in images" 
          :key="idx"
          @click="previewImage(idx)"
        >
          <image :src="img" mode="aspectFill"></image>
          <view class="delete-btn" @click.stop="deleteImage(idx)">
            <text>×</text>
          </view>
        </view>
        <view class="add-image" @click="chooseImage" v-if="images.length < 3">
          <text>+</text>
        </view>
      </view>
      <text class="upload-tip">最多可上传3张图片</text>
    </view>

    <!-- 提交按钮 -->
    <button class="submit-btn" @click="submitFeedback">提交反馈</button>
  </view>
</template>

<script>
export default {
  data() {
    return {
      feedbackType: 'bug',
      feedbackContent: '',
      contact: '',
      images: []
    };
  },
  methods: {
    chooseImage() {
      uni.chooseImage({
        count: 3 - this.images.length,
        success: (res) => {
          this.images = [...this.images, ...res.tempFilePaths];
        }
      });
    },
    deleteImage(index) {
      this.images.splice(index, 1);
    },
    previewImage(index) {
      uni.previewImage({
        urls: this.images,
        current: this.images[index]
      });
    },
    submitFeedback() {
      if (!this.feedbackContent.trim()) {
        uni.showToast({
          title: '请填写反馈内容',
          icon: 'none'
        });
        return;
      }
      
      uni.showLoading({ title: '提交中...' });
      
      // 模拟提交
      setTimeout(() => {
        uni.hideLoading();
        uni.showModal({
          title: '提交成功',
          content: '感谢您的反馈，我们会认真处理！',
          showCancel: false,
          success: () => {
            uni.navigateBack();
          }
        });
      }, 1000);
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

.card-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #d4af37;
  display: block;
  margin-bottom: 20rpx;
  padding-bottom: 16rpx;
  border-bottom: 2rpx solid #F5F0E6;
}

.type-list {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.type-item {
  padding: 16rpx 32rpx;
  background: #F8F5F0;
  border-radius: 48rpx;
  font-size: 26rpx;
  color: #8B7A66;
  border: 2rpx solid transparent;
}

.type-item.active {
  background: #FEF5E6;
  color: #d4af37;
  border-color: #d4af37;
}

.feedback-input {
  width: 100%;
  min-height: 200rpx;
  padding: 20rpx;
  background: #F8F5F0;
  border-radius: 16rpx;
  font-size: 28rpx;
  color: #2C1A12;
  box-sizing: border-box;
}

.char-count {
  text-align: right;
  font-size: 22rpx;
  color: #B8A98C;
  margin-top: 12rpx;
}

.contact-input {
  width: 100%;
  padding: 20rpx;
  background: #F8F5F0;
  border-radius: 16rpx;
  font-size: 28rpx;
  box-sizing: border-box;
}

.image-list {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.image-item {
  position: relative;
  width: 160rpx;
  height: 160rpx;
}

.image-item image {
  width: 100%;
  height: 100%;
  border-radius: 12rpx;
  background: #F5F0E6;
}

.delete-btn {
  position: absolute;
  top: -12rpx;
  right: -12rpx;
  width: 44rpx;
  height: 44rpx;
  background: #ff4d4f;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFFFFF;
  font-size: 32rpx;
  font-weight: 600;
}

.add-image {
  width: 160rpx;
  height: 160rpx;
  background: #F8F5F0;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2rpx dashed #CBB786;
}

.add-image text {
  font-size: 60rpx;
  color: #CBB786;
}

.upload-tip {
  font-size: 22rpx;
  color: #B8A98C;
  display: block;
  margin-top: 16rpx;
}

.submit-btn {
  background: linear-gradient(135deg, #d4af37 0%, #b88d2e 100%);
  color: #FFFFFF;
  font-size: 32rpx;
  padding: 28rpx;
  border-radius: 48rpx;
  border: none;
  margin: 20rpx 0 40rpx;
}
</style>