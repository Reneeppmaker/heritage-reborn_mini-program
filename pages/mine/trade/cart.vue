<template>
  <view class="container">
    <!-- 购物车列表 -->
    <view class="cart-list" v-if="cartList.length > 0">
      <view class="cart-item" v-for="item in cartList" :key="item.id">
        <view class="item-checkbox" @click="toggleSelect(item)">
          <view class="checkbox" :class="{ checked: item.selected }">
            <text v-if="item.selected">✓</text>
          </view>
        </view>
        <image :src="item.image" mode="aspectFill" class="item-img"></image>
        <view class="item-info">
          <text class="item-name">{{ item.name }}</text>
          <text class="item-artist">{{ item.artist }}</text>
          <view class="item-price">
            <text class="price">¥{{ item.price }}</text>
            <view class="quantity-control">
              <view class="quantity-btn" @click.stop="decreaseQuantity(item)">-</view>
              <text class="quantity-num">{{ item.quantity }}</text>
              <view class="quantity-btn" @click.stop="increaseQuantity(item)">+</view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view v-else class="empty">
      <text class="empty-icon">🛒</text>
      <text class="empty-text">购物车还是空的</text>
      <button class="btn-shop" @click="goShopping">去逛逛</button>
    </view>

    <!-- 底部结算栏 -->
    <view class="footer-bar" v-if="cartList.length > 0">
      <view class="select-all" @click="selectAll">
        <view class="checkbox" :class="{ checked: isAllSelected }">
          <text v-if="isAllSelected">✓</text>
        </view>
        <text>全选</text>
      </view>
      <view class="total-info">
        <text class="total-price">合计：¥{{ totalPrice }}</text>
        <text class="total-count">共{{ selectedCount }}件</text>
      </view>
      <button class="btn-checkout" @click="checkout">去结算</button>
    </view>
  </view>
</template>

<script>
import { API_BASE_URL } from '@/config.js';

export default {
  data() {
    return {
      cartList: [
        {
          id: 1,
          name: '松鹤延年',
          artist: '李慧珍',
          price: '299',
          quantity: 1,
          selected: true,
          image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png'
        },
        {
          id: 3,
          name: '双凤朝阳花灯',
          artist: '陈光明',
          price: '159',
          quantity: 2,
          selected: true,
          image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png'
        }
      ]
    };
  },
  computed: {
    isAllSelected() {
      return this.cartList.length > 0 && this.cartList.every(item => item.selected);
    },
    selectedCount() {
      return this.cartList.filter(item => item.selected).reduce((sum, item) => sum + item.quantity, 0);
    },
    totalPrice() {
      return this.cartList.filter(item => item.selected).reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },
	onShow() {
	    this.loadCartList();
	}
  },
  methods: {
	// 加载购物车列表
    loadCartList() {
      const userId = uni.getStorageSync('userId') || 1;
      uni.showLoading({ title: '加载中...' });
      
      uni.request({
        url: API_BASE_URL + '/cart/list',
        method: 'GET',
        data: { userId },
        timeout: 5000,
        success: (res) => {
          uni.hideLoading();
          if (res.data && res.data.code === 200 && res.data.data) {
            this.cartList = res.data.data.map(item => ({
              id: item.id,
              name: item.goodsName,
              artist: item.artist || '非遗匠人',
              price: item.price,
              quantity: item.quantity,
              selected: item.selected !== false,
              image: item.image || 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/default.png'
            }));
          } else {
            this.loadLocalCart();
          }
        },
        fail: (err) => {
          uni.hideLoading();
          console.log('请求后端失败，使用本地数据', err);
          this.loadLocalCart();
        }
      });
    },
	
	 // 本地备用数据
    loadLocalCart() {
      const localCart = uni.getStorageSync('cartList');
      if (localCart && localCart.length) {
        this.cartList = localCart;
      } else {
        this.cartList = [
          {
            id: 1,
            name: '松鹤延年',
            artist: '李慧珍',
            price: 299,
            quantity: 1,
            selected: true,
            image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/songheyannian.png'
          },
          {
            id: 3,
            name: '双凤朝阳花灯',
            artist: '陈光明',
            price: 159,
            quantity: 2,
            selected: true,
            image: 'https://heritage-images.oss-cn-guangzhou.aliyuncs.com/static/mall/chaoyanghuadeng.png'
          }
        ];
      }
    },
	
	// 保存到本地
    saveCartToLocal() {
      uni.setStorageSync('cartList', this.cartList);
    },
	
	// 同步到后端
    syncCartToServer() {
      const userId = uni.getStorageSync('userId') || 1;
      uni.request({
        url: API_BASE_URL + '/cart/sync',
        method: 'POST',
        data: {
          userId,
          cartList: this.cartList.map(item => ({
            goodsId: item.id,
            quantity: item.quantity,
            selected: item.selected
          }))
        }
      });
    },
	
    toggleSelect(item) {
      item.selected = !item.selected;
	  this.saveCartToLocal();
	  this.syncCartToServer();
    },
    selectAll() {
      const newStatus = !this.isAllSelected;
      this.cartList.forEach(item => item.selected = newStatus);
	  this.saveCartToLocal();
	  this.syncCartToServer();
    },
    increaseQuantity(item) {
      item.quantity++;
	  this.saveCartToLocal();
	  this.syncCartToServer();
    },
    decreaseQuantity(item) {
      if (item.quantity > 1) {
        item.quantity--;
		this.saveCartToLocal();
		this.syncCartToServer();
      } else {
        uni.showModal({
          title: '提示',
          content: '确定要删除该商品吗？',
          success: (res) => {
            if (res.confirm) {
              const index = this.cartList.indexOf(item);
              this.cartList.splice(index, 1);
			  this.saveCartToLocal();
			  this.syncCartToServer();
            }
          }
        });
      }
    },
    checkout() {
      const selectedItems = this.cartList.filter(item => item.selected);
      if (selectedItems.length === 0) {
        uni.showToast({ title: '请选择商品', icon: 'none' });
        return;
      }
      
      // 跳转到订单确认页
      const goodsIds = selectedItems.map(item => item.id).join(',');
      uni.navigateTo({
        url: `/pages/mine/trade/orderDetail?goodsIds=${goodsIds}`
      });
    },
    goShopping() {
      uni.switchTab({ url: '/pages/mall/mall' });
    }
  }
};
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: #F8F5F0;
  padding-bottom: 120rpx;
}

.cart-list {
  padding: 20rpx 30rpx;
}

.cart-item {
  display: flex;
  align-items: center;
  gap: 20rpx;
  background: #fff;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.04);
}

.item-checkbox {
  flex-shrink: 0;
}

.checkbox {
  width: 40rpx;
  height: 40rpx;
  border: 2rpx solid #ddd;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  color: #fff;
}

.checkbox.checked {
  background: #d4af37;
  border-color: #d4af37;
}

.item-img {
  width: 140rpx;
  height: 140rpx;
  border-radius: 16rpx;
  background: #E6D5B8;
  flex-shrink: 0;
}

.item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.item-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #2C241A;
}

.item-artist {
  font-size: 22rpx;
  color: #d4af37;
}

.item-price {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8rpx;
}

.price {
  font-size: 30rpx;
  font-weight: 600;
  color: #d4af37;
}

.quantity-control {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.quantity-btn {
  width: 48rpx;
  height: 48rpx;
  background: #F5F5F5;
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  color: #666;
}

.quantity-num {
  font-size: 28rpx;
  color: #333;
  min-width: 40rpx;
  text-align: center;
}

.footer-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  padding: 20rpx 30rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 -4rpx 16rpx rgba(0,0,0,0.04);
  border-top: 2rpx solid #F0E8DC;
}

.select-all {
  display: flex;
  align-items: center;
  gap: 12rpx;
  font-size: 26rpx;
  color: #666;
}

.total-info {
  text-align: right;
}

.total-price {
  font-size: 32rpx;
  font-weight: 600;
  color: #d4af37;
  margin-right: 16rpx;
}

.total-count {
  font-size: 24rpx;
  color: #999;
}

.btn-checkout {
  background: #d4af37;
  color: #fff;
  font-size: 28rpx;
  padding: 16rpx 48rpx;
  border-radius: 48rpx;
  margin: 0;
}

.btn-checkout::after {
  border: none;
}

.empty {
  text-align: center;
  padding: 200rpx 30rpx;
}

.empty-icon {
  font-size: 100rpx;
  display: block;
  margin-bottom: 30rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
  display: block;
  margin-bottom: 40rpx;
}

.btn-shop {
  background: #d4af37;
  color: #fff;
  font-size: 28rpx;
  padding: 20rpx 50rpx;
  border-radius: 48rpx;
  width: auto;
}
</style>