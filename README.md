# 装修需求采集表

室内设计师向业主收集装修需求的在线工具表。

## 功能
- 业主填表: 7个模块: 项目信息、居住者、空间需求、风格、功能、预算、其他
- 自动保存: 填一半关掉不丢数据
- 管理后台: 设计师查看所有提交记录
- 数据导出: 提交时自动导入服务器，同时下载本地文件

## 本地运行

```
node server.js
```

业主填表: http://localhost:3001
管理后台: http://localhost:3001/admin

## 部署到 Railway（推荐，免费）

1. 把本项目推送到 GitHub
2. 打开 https://railway.app 注册并登录
3. 点击 New Project → Deploy from GitHub
4. 选择本仓库，Railway 会自动检测 Node.js 并运行
5. 部署完成后会生成一个 HTTPS 地址
6. 把该地址发给业主即可填表

> 注: Railway 免费版每月 500 小时运行时间，数据库为临时存储，建议定期从管理后台导出数据备份。

## 技术栈
- 前端: 原生 HTML + CSS + JavaScript（无框架）
- 后端: Node.js 内置 http 模块
- 数据库: SQLite（node:sqlite）
- 零外部依赖
