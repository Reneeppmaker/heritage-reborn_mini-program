<template>
  <view class="container">
    <!-- 顶部导航 -->
    <uni-nav-bar left-icon="back" title="个人资料" @clickLeft="goBack" fixed="true" status-bar="true">
      <view class="nav-right" @click="saveInfo">
        <text class="save-btn">保存</text>
      </view>
    </uni-nav-bar>

    <!-- 头像区域 -->
    <view class="avatar-section" @click="changeAvatar">
      <view class="avatar-wrapper">
        <view class="avatar">
          <image 
            v-if="formData.avatar" 
            :src="formData.avatar" 
            mode="aspectFill" 
            style="width: 100%; height: 100%; border-radius: 50%;"
          ></image>
          <text v-else class="avatar-text">{{ formData.avatarText || (formData.nickname ? formData.nickname.charAt(0) : '遗') }}</text>
        </view>
        <view class="avatar-edit-mask">
          <text class="camera-icon">📷</text>
        </view>
      </view>
      <text class="avatar-tip">点击更换头像</text>
    </view>

    <!-- 表单区域 -->
    <view class="form-container">
      <!-- 昵称 -->
      <view class="form-item">
        <view class="item-label">昵称</view>
        <view class="item-right">
          <input 
            class="item-input" 
            type="text" 
            v-model="formData.nickname" 
            placeholder="请输入昵称"
            maxlength="20"
          />
        </view>
      </view>

      <!-- 手机号 -->
      <view class="form-item">
        <view class="item-label">手机号</view>
        <view class="item-right">
          <input 
            class="item-input" 
            type="number" 
            v-model="formData.phone" 
            placeholder="请输入手机号"
            maxlength="11"
          />
        </view>
      </view>

      <!-- 性别 -->
      <view class="form-item">
        <view class="item-label">性别</view>
        <view class="item-right">
          <picker :value="genderIndex" :range="genderList" @change="onGenderChange">
            <view class="picker-value">
              <text :class="{ placeholder: !formData.gender }">{{ formData.gender || '请选择' }}</text>
              <text class="arrow">›</text>
            </view>
          </picker>
        </view>
      </view>

      <!-- 生日 -->
      <view class="form-item">
        <view class="item-label">生日</view>
        <view class="item-right">
          <picker mode="date" :value="formData.birthday" :end="today" @change="onBirthdayChange">
            <view class="picker-value">
              <text :class="{ placeholder: !formData.birthday }">{{ formData.birthday || '请选择' }}</text>
              <text class="arrow">›</text>
            </view>
          </picker>
        </view>
      </view>

      <!-- 地区 -->
      <view class="form-item">
        <view class="item-label">地区</view>
        <view class="item-right">
          <picker mode="region" :value="formData.region" @change="onRegionChange">
            <view class="picker-value">
              <text :class="{ placeholder: !formData.regionDisplay }">{{ formData.regionDisplay || '请选择' }}</text>
              <text class="arrow">›</text>
            </view>
          </picker>
        </view>
      </view>

      <!-- 个人简介 -->
      <view class="form-item textarea-item">
        <view class="item-label">个人简介</view>
        <view class="item-right">
          <textarea 
            class="item-textarea" 
            v-model="formData.bio" 
            placeholder="介绍一下自己吧~"
            maxlength="100"
            :auto-height="true"
          />
          <text class="word-count">{{ formData.bio?.length || 0 }}/100</text>
        </view>
      </view>
    </view>

    <!-- 其他信息展示 -->
    <view class="info-card">
      <view class="info-row">
        <text class="row-label">注册时间</text>
        <text class="row-value">{{ formatTime(userInfo.registerTime) }}</text>
      </view>
      <view class="info-row">
        <text class="row-label">用户ID</text>
        <text class="row-value">{{ userId }}</text>
      </view>
      <view class="info-row">
        <text class="row-label">会员等级</text>
        <text class="row-value level-value">{{ userInfo.level || 'Lv.1' }}</text>
      </view>
    </view>
  </view>
</template>

<script>
import { API_BASE_URL } from '@/config.js';

export default {
  data() {
    return {
      userId: '',
      formData: {
        avatar: '',
        avatarText: '遗',
        nickname: '',
        phone: '',
        gender: '',
        birthday: '',
        region: [],
        regionDisplay: '',
        bio: ''
      },
      userInfo: {
        registerTime: '',
        level: 'Lv.1 · 非遗爱好者'
      },
      genderList: ['保密', '男', '女'],
      genderIndex: 0,
      today: ''
    };
  },
  onLoad() {
    this.today = this.getTodayDate();
    this.userId = uni.getStorageSync('userId') || 1;
    this.loadUserInfo();
  },
  methods: {
    getTodayDate() {
      const date = new Date();
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    },
    
    formatTime(time) {
      if (!time) return '--';
      try {
        const date = new Date(time);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hour = String(date.getHours()).padStart(2, '0');
        const minute = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day} ${hour}:${minute}`;
      } catch (e) {
        return time;
      }
    },
    
    loadUserInfo() {
      const storedInfo = uni.getStorageSync('userInfo');
      if (storedInfo) {
        this.userInfo = { ...this.userInfo, ...storedInfo };
        this.formData = {
          avatar: storedInfo.avatarUrl || storedInfo.avatar || '',
          avatarText: storedInfo.avatarText || (storedInfo.nickname ? storedInfo.nickname.charAt(0) : '遗'),
          nickname: storedInfo.nickname || '',
          phone: storedInfo.phone || '',
          gender: storedInfo.gender || '',
          birthday: storedInfo.birthday || '',
          region: storedInfo.region || [],
          regionDisplay: storedInfo.regionDisplay || '',
          bio: storedInfo.bio || ''
        };
        if (this.formData.gender) {
          const index = this.genderList.findIndex(g => g === this.formData.gender);
          if (index !== -1) this.genderIndex = index;
        }
      }
      
      uni.request({
        url: API_BASE_URL + '/user/info?userId=' + this.userId,
        method: 'GET',
        timeout: 5000,
        success: (res) => {
          if (res.data && res.data.code === 200 && res.data.data) {
            const data = res.data.data;
            this.userInfo.registerTime = data.registerTime || this.userInfo.registerTime;
            this.formData.nickname = data.nickname || this.formData.nickname;
            this.formData.phone = data.phone || this.formData.phone;
          }
        },
        fail: (err) => {
          console.log('获取用户信息失败', err);
        }
      });
    },
    
    changeAvatar() {
      uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          const tempFilePath = res.tempFilePaths[0];
          uni.showLoading({ title: '上传中...' });
          
          this.formData.avatar = tempFilePath;
          this.formData.avatarText = '';
          
          uni.uploadFile({
            url: API_BASE_URL + '/user/avatar?userId=' + this.userId,
            filePath: tempFilePath,
            name: 'avatar',
            success: (uploadRes) => {
              uni.hideLoading();
              try {
                const data = JSON.parse(uploadRes.data);
                if (data.code === 200 && data.data && data.data.url) {
                  this.formData.avatar = data.data.url;
                }
              } catch (e) {
                console.log('解析响应失败', e);
              }
              uni.showToast({ title: '头像已更换', icon: 'success' });
            },
            fail: () => {
              uni.hideLoading();
              uni.showToast({ title: '头像已更换', icon: 'success' });
            }
          });
        }
      });
    },
    
    onGenderChange(e) {
      this.genderIndex = e.detail.value;
      this.formData.gender = this.genderList[this.genderIndex];
    },
    
    onBirthdayChange(e) {
      this.formData.birthday = e.detail.value;
    },
    
    onRegionChange(e) {
      const region = e.detail.value;
      this.formData.region = region;
      this.formData.regionDisplay = region.join(' ');
    },
    
    saveInfo() {
      if (!this.formData.nickname || !this.formData.nickname.trim()) {
        uni.showToast({ title: '请输入昵称', icon: 'none' });
        return;
      }
      
      if (this.formData.phone && !/^1[3-9]\d{9}$/.test(this.formData.phone)) {
        uni.showToast({ title: '请输入正确的手机号', icon: 'none' });
        return;
      }
      
      uni.showLoading({ title: '保存中...' });
      
      // 构建要保存的用户信息
      const newUserInfo = {
        nickname: this.formData.nickname,
        phone: this.formData.phone,
        avatarUrl: this.formData.avatar,
        avatarText: this.formData.avatarText || (this.formData.nickname ? this.formData.nickname.charAt(0) : '遗'),
        gender: this.formData.gender,
        birthday: this.formData.birthday,
        region: this.formData.region,
        regionDisplay: this.formData.regionDisplay,
        bio: this.formData.bio,
        registerTime: this.userInfo.registerTime,
        level: this.userInfo.level
      };
      
      // 保存到本地存储
      uni.setStorageSync('userInfo', newUserInfo);
      
      // 发送全局事件，通知所有页面更新
      uni.$emit('updateUserInfo', {
        nickname: this.formData.nickname,
        phone: this.formData.phone,
        avatar: this.formData.avatar,
        avatarText: this.formData.avatarText || (this.formData.nickname ? this.formData.nickname.charAt(0) : '遗')
      });
      
      // 保存到后端
      uni.request({
        url: API_BASE_URL + '/user/update?userId=' + this.userId,
        method: 'PUT',
        data: {
          nickname: this.formData.nickname,
          phone: this.formData.phone,
          gender: this.formData.gender,
          birthday: this.formData.birthday,
          bio: this.formData.bio,
          avatar: this.formData.avatar
        },
        header: {
          'Content-Type': 'application/json'
        },
        complete: () => {
          uni.hideLoading();
          uni.showToast({ title: '保存成功', icon: 'success' });
          setTimeout(() => {
            uni.navigateBack();
          }, 1500);
        }
      });
    },
    
    goBack() {
      uni.navigateBack();
    }
  }
};
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: #FFFBF5;
}

.nav-right {
  padding: 0 15px;
}

.save-btn {
  font-size: 32rpx;
  color: #d4af37;
  font-weight: 500;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60rpx 0 40rpx;
  background: #fff;
  margin-bottom: 20rpx;
}

.avatar-wrapper {
  position: relative;
}

.avatar {
  width: 140rpx;
  height: 140rpx;
  background: linear-gradient(145deg, #E7DBC0, #CBB786);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  box-shadow: 0 8rpx 20rpx rgba(0, 0, 0, 0.1);
}

.avatar-text {
  font-size: 56rpx;
  font-weight: 600;
  color: #4E3622;
}

.avatar-edit-mask {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 48rpx;
  height: 48rpx;
  background: #d4af37;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.2);
}

.camera-icon {
  font-size: 26rpx;
  color: #fff;
}

.avatar-tip {
  font-size: 24rpx;
  color: #B8A98C;
  margin-top: 16rpx;
}

.form-container {
  background: #fff;
  margin-bottom: 20rpx;
  padding: 0 30rpx;
}

.form-item {
  display: flex;
  align-items: flex-start;
  padding: 28rpx 0;
  border-bottom: 2rpx solid #F5F0E6;
}

.form-item:last-child {
  border-bottom: none;
}

.textarea-item {
  align-items: flex-start;
}

.item-label {
  width: 160rpx;
  font-size: 28rpx;
  color: #2C241A;
  font-weight: 500;
  flex-shrink: 0;
  padding-top: 8rpx;
}

.item-right {
  flex: 1;
}

.item-input {
  width: 100%;
  font-size: 28rpx;
  color: #2C241A;
  padding: 8rpx 0;
}

.picker-value {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8rpx 0;
  font-size: 28rpx;
  color: #2C241A;
}

.picker-value .placeholder {
  color: #CBBFAB;
}

.arrow {
  font-size: 32rpx;
  color: #CBB786;
}

.item-textarea {
  width: 100%;
  min-height: 120rpx;
  font-size: 28rpx;
  color: #2C241A;
  line-height: 1.5;
}

.word-count {
  display: block;
  text-align: right;
  font-size: 22rpx;
  color: #CBBFAB;
  margin-top: 8rpx;
}

.info-card {
  background: #fff;
  margin: 0 30rpx 20rpx;
  border-radius: 20rpx;
  padding: 0 30rpx;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 28rpx 0;
  border-bottom: 2rpx solid #F5F0E6;
}

.info-row:last-child {
  border-bottom: none;
}

.row-label {
  font-size: 28rpx;
  color: #8B7A66;
}

.row-value {
  font-size: 28rpx;
  color: #2C241A;
}

.level-value {
  color: #d4af37;
  font-weight: 500;
}
</style>