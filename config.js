// config.js
// 后端API地址配置

// 开发环境（本地调试用）
// export const API_BASE_URL = 'http://localhost:8080/api';

// 生产环境（cpolar 公网穿透）
export const API_BASE_URL = 'https://32fbf5bc.r17.cpolar.top/api';

// 导出默认配置
export default {
    baseUrl: API_BASE_URL,
    timeout: 10000
};