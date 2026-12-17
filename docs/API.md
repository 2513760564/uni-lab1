# 接口与数据结构

Base URL: https://jsonplaceholder.typicode.com（公开教学 API；不是学校真实公告）。GET，请求超时 8000 ms；由 services/request.ts 统一处理。

| 用途 | 路径 | 入参 | 返回 |
|---|---|---|---|
| 分页列表 | GET /posts | _start, _limit | Notice[] |
| 空态测试 | GET /posts | userId=-1, _start, _limit | 预期 [] |
| 异常测试 | GET /lab5-not-found | 无 | 预期 HTTP 404 |
| 单条详情 | GET /posts/{id} | 正整数 id | Notice；404 映射未找到 |

Notice: id:number, title:string, body:string。原始响应含 userId；本项目不使用该字段。教学接口未提供发布日期、真实作者，页面不虚构。收藏状态独立由本地 ID 集合派生。2xx 解析数据，非 2xx 返回 statusCode/message，连接失败/超时 statusCode=-1。非法详情 ID 不发请求；有效 ID 的 404 显示空态，其他失败显示重试。

本地键（各端存储独立，不做云同步）：campushub_notice_favorites（number[]）；campushub_goods_favorites（number[]）；campushub_user（nickname, major）；campushub_lab7_todos（id, title, done 数组）。不保存密码或真实令牌。清除通知缓存仅清空内存列表；用户资料重置仅移除 campushub_user。收藏仅存 ID，断网不保证展示正文。
