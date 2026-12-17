# CampusHub | 校园生活助手（UniApp）

基于实验1–5工程的实验7综合项目增量方案。Vue 3 + TypeScript，保留原商品、个人资料、交互和待办页面。通知来源为 JSONPlaceholder 教学 API，并非真实校园系统。

## 安装 / 运行 / 构建
1. 安装 HBuilderX（含 uni-app Vue3 编译插件）及微信开发者工具；本工程为 HBuilderX 创建的工程，没有独立的 package.json，不需在工程目录盲目执行 npm install。
2. 使用 HBuilderX 打开包含 pages.json 和 manifest.json 的项目根目录，运行到浏览器（H5）及微信开发者工具。小程序开发阶段使用原工程 urlCheck:false 设置，仅供调试；正式上线需合法 AppID 和后台 HTTPS request 域名配置（jsonplaceholder.typicode.com）。
3. HBuilderX 发行菜单选择 H5 或微信小程序构建；导入实际生成的发行目录（以控制台输出为准）。

## 功能和分层
- 首页：pages/notice/notice，网络列表、三态、下拉刷新、分页；原 CampusHub 入口保留。
- 通知详情：pages/notice-detail/notice-detail，按 ID 请求，缺失、失败、加载、正常四种结果。
- 收藏：pages/favorites/favorites，跨页面共享 ID、本地持久化，正文重新联网加载。
- 我的：pages/profile/profile，资料入口、收藏、通知内存缓存清理、访客资料重置（无真实登录系统）。
- 待办：pages/todo/todo，独立本地存储。
- 组件：NoticeCard、StateView、原 MenuItem；状态：stores/notice.ts；服务：services/request.ts、services/notice.ts、common/storage.ts、services/todo.ts。

接口说明见 docs/API.md；本地验证见 docs/TESTS.md。

参考资料：课程实验5/7指导书、UniApp 官方文档、JSONPlaceholder 教学接口。
