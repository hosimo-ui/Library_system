# 📚 校园图书借阅管理系统

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Python](https://img.shields.io/badge/python-3.10+-blue)
![FastAPI](https://img.shields.io/badge/fastapi-0.109.2-009688)
![Amis](https://img.shields.io/badge/amis-6.3.0-1890ff)
![License](https://img.shields.io/badge/license-MIT-green)
![Status](https://img.shields.io/badge/status-stable-brightgreen)

**基于 FastAPI + Baidu Amis 的现代化图书借阅管理后台系统**

[✨ 功能特性](#-功能特性) · [🚀 快速开始](#-快速开始) · [📸 界面预览](#-界面预览) · [🏗️ 项目架构](#️-项目架构) · [📖 技术文档](#-技术文档)

</div>

---

## 📋 目录

- [项目简介](#-项目简介)
- [✨ 功能特性](#-功能特性)
- [📸 界面预览](#-界面预览)
- [🚀 快速开始](#-快速开始)
- [🏗️ 项目架构](#️-项目架构)
- [📂 项目结构](#-项目结构)
- [🛠️ 技术栈](#️-技术栈)
- [📖 API 文档](#-api-文档)
- [🐳 Docker 部署](#-docker-部署)
- [🧪 测试](#-测试)
- [📊 监控](#-监控)
- [🤝 贡献指南](#-贡献指南)
- [📄 许可证](#-许可证)

---

## 📖 项目简介

**校园图书借阅管理系统**是一个专为高校/中小型图书馆设计的数字化管理平台。系统采用前后端分离架构，后端使用 **FastAPI** 提供高性能 RESTful API，管理后台基于百度 **Amis** 低代码引擎构建，无需编写前端代码即可获得专业的后台管理界面。

整体 UI 采用 **「科技蓝」** 设计语言，主色调 `#1890ff`，以清爽、现代、专业的视觉效果呈现。

### 适用场景

- 🏫 高校院系图书资料室管理
- 📚 中小型图书馆数字化改造
- 💻 课程作业/毕业设计参考
- 🎓 教学演示与实训项目

---

## ✨ 功能特性

### 核心功能

| 模块 | 功能 | 状态 |
|------|------|:----:|
| 📊 **仪表盘** | 馆藏统计、借阅概览、实时数据卡片 | ✅ |
| 📖 **图书管理** | 增删改查、模糊搜索、库存管理、状态自动计算 | ✅ |
| 🔄 **借阅记录** | 借阅登记、归还管理、借阅人查询、状态追踪 | ✅ |
| 🎨 **科技蓝主题** | 统一 #1890ff 主色调、渐变、圆角、微动效 | ✅ |
| 🌐 **中文国际化** | 全界面简体中文、本地时间格式 | ✅ |

### 技术亮点

- ⚡ **高性能异步**：FastAPI + async SQLAlchemy，支持高并发
- 🔒 **类型安全**：SQLModel 同时提供 ORM 映射与 Pydantic 类型校验
- 📦 **极简部署**：SQLite 数据库，零配置即可运行
- 🐳 **容器化**：完整 Docker + Docker Compose 编排方案
- 📊 **可观测性**：集成 Prometheus + Grafana 监控
- 🧪 **测试覆盖**：pytest 单元测试 + API 集成测试
- 🔄 **数据迁移**：Alembic 数据库版本管理
- 🎯 **低代码后台**：Amis JSON 驱动，修改配置即可调整界面

---

## 📸 界面预览

### 仪表盘
![系统截图1](images/1.png)

> 顶部统计卡片展示馆藏总数、在库可借、已借罄、当前借出数量；下方显示最近借阅动态。

![系统截图2](images/2.png)

> 图书管理列表页：支持按书名/作者模糊搜索，内置新增/编辑/删除操作，状态标签自动着色。借阅记录页：展示关联图书名称、借阅人、借出/归还时间。

![系统截图3](images/3.png)

> 深蓝渐变导航栏、浅蓝表头、蓝色主按钮配渐变+悬停上浮动效、表格行 hover 左侧蓝色指示条。

---

## 🚀 快速开始

### 环境要求

- **Python** >= 3.10
- **uv** (推荐) 或 pip
- **Git** (可选)

### 1. 克隆项目

```bash
git clone https://github.com/your-username/my-library-system.git
cd my-library-system
```

### 2. 安装依赖

#### 使用 uv（推荐，速度更快）

```bash
# 安装 uv（如未安装）
pip install uv

# 同步依赖（自动创建虚拟环境）
uv sync
```

#### 使用 pip（传统方式）

```bash
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

### 3. 启动服务

#### 后端开发服务器（带热重载）

```bash
uv run uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

#### 一键启动（使用 Makefile）

```bash
make install   # 首次：安装依赖
make dev       # 启动开发环境
```

### 4. 访问系统

| 入口 | 地址 |
|------|------|
| 🖥️ **管理后台** | [http://127.0.0.1:8000/admin/](http://127.0.0.1:8000/admin/) |
| 📡 **API 文档 (Swagger)** | [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) |
| 📡 **API 文档 (ReDoc)** | [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc) |
| 🏠 **根路径** | [http://127.0.0.1:8000/](http://127.0.0.1:8000/) |

### 5. 纯前端版本（无需后端，即开即用）

```bash
# 直接用浏览器打开
open frontend/index.html
```

> 前端版本使用 localStorage 模拟数据，所有 CRUD 操作均在浏览器内完成，适合演示和截图。

---

## 🏗️ 项目架构

```
┌─────────────────────────────────────────────────────┐
│                    Browser                          │
│  ┌───────────────────────────────────────────────┐  │
│  │        Amis Admin UI (低代码渲染)              │  │
│  │  ┌─────────┐ ┌──────────┐ ┌──────────────┐   │  │
│  │  │ 仪表盘  │ │ 图书管理 │ │ 借阅记录管理 │   │  │
│  │  └─────────┘ └──────────┘ └──────────────┘   │  │
│  └───────────────────────────────────────────────┘  │
└──────────────────────┬──────────────────────────────┘
                       │ HTTP/REST API
┌──────────────────────▼──────────────────────────────┐
│                 Nginx (反向代理)                     │
│        静态资源缓存 · Gzip · HTTPS · 限流           │
└──────────────────────┬──────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────┐
│              FastAPI 应用服务器                       │
│  ┌────────────────────────────────────────────────┐ │
│  │     fastapi_amis_admin (AdminSite)              │ │
│  │  ┌────────────────┐  ┌──────────────────────┐  │ │
│  │  │ BookAdmin      │  │ BorrowRecordAdmin   │  │ │
│  │  │ (ModelAdmin)   │  │ (ModelAdmin)        │  │ │
│  │  └───────┬────────┘  └──────────┬───────────┘  │ │
│  └──────────┼──────────────────────┼──────────────┘ │
│             │                      │                 │
│  ┌──────────▼──────────────────────▼──────────────┐ │
│  │         SQLModel ORM (SQLAlchemy)              │ │
│  │  ┌────────────────┐  ┌──────────────────────┐  │ │
│  │  │ Book (Model)   │  │ BorrowRecord (Model) │  │ │
│  │  └───────┬────────┘  └──────────┬───────────┘  │ │
│  └──────────┼──────────────────────┼──────────────┘ │
└─────────────┼──────────────────────┼────────────────┘
              │                      │
┌─────────────▼──────────────────────▼────────────────┐
│                 SQLite 数据库                        │
│   ┌──────────┐              ┌──────────────────┐    │
│   │  books   │◄─────────────│  borrow_records  │    │
│   └──────────┘   ForeignKey └──────────────────┘    │
└─────────────────────────────────────────────────────┘
```

### 数据模型 ER 图

```
┌──────────────────────┐         ┌──────────────────────────┐
│        Book          │         │      BorrowRecord        │
├──────────────────────┤         ├──────────────────────────┤
│ PK │ id         INT  │──┐      │ PK │ id            INT   │
│    │ name    VARCHAR │  │      │ FK │ book_id       INT   │
│    │ author  VARCHAR │  │      │    │ borrower_name VARCHAR │
│    │ isbn    VARCHAR │◄─┘      │    │ borrow_date  DATETIME│
│    │ publish_date DATE│         │    │ return_date  DATETIME│
│    │ total_quantity INT│        └──────────────────────────┘
│    │ borrowed_qty  INT│
│    │ status   VARCHAR │
└──────────────────────┘
```

---

## 📂 项目结构

```
my_library_system/
│
├── 📄 main.py                    # FastAPI 入口 + AdminSite 初始化
├── 📄 models.py                  # SQLModel 数据模型（Book, BorrowRecord）
├── 📄 admins.py                  # Amis Admin 后台页面配置
├── 📄 pyproject.toml             # uv/pip 项目配置与依赖声明
├── 📄 requirements.txt           # pip 传统依赖清单
├── 📄 Makefile                   # 常用命令快捷方式
├── 📄 config.yaml                # 应用级业务配置文件
├── 📄 .env.example               # 环境变量模板
├── 📄 .gitignore                 # Git 忽略规则
├── 📄 alembic.ini                # 数据库迁移配置
│
├── 📁 frontend/                  # 纯前端 Demo（零依赖，可直接打开）
│   ├── 📄 index.html             #   单文件前端（Amis SDK CDN + 科技蓝主题）
│   ├── 📁 css/
│   │   └── 📄 style.css          #   科技蓝主题样式表
│   └── 📁 js/
│       ├── 📄 mock-api.js        #   Mock API 层（localStorage CRUD）
│       └── 📄 app.js             #   Amis 页面 Json 配置
│
├── 📁 docker/                    # Docker 容器化配置
│   ├── 📄 Dockerfile             #   多阶段构建镜像
│   ├── 📄 docker-compose.yml     #   多服务编排（Nginx+Redis+Prometheus+Grafana）
│   ├── 📄 nginx.conf             #   Nginx 反向代理（HTTPS+缓存+限流）
│   ├── 📄 prometheus.yml         #   Prometheus 监控采集配置
│   └── 📄 .dockerignore          #   Docker 构建忽略清单
│
├── 📁 tests/                     # 测试代码
│   ├── 📄 __init__.py            #
│   ├── 📄 conftest.py            #   pytest 共享 fixtures
│   ├── 📄 test_models.py         #   数据模型单元测试
│   └── 📄 test_api.py            #   API 端点集成测试
│
├── 📁 scripts/                   # 工具脚本
│   ├── 📄 init_data.py           #   批量生成模拟数据（50本书+30条记录）
│   └── 📄 export_data.py         #   数据导出（JSON/CSV）
│
├── 📁 alembic/                   # 数据库迁移脚本目录
│
├── 📁 images/                    # README 截图资源
│   ├── 🖼️ 1.png
│   ├── 🖼️ 2.png
│   └── 🖼️ 3.png
│
└── 📄 README.md                  # 📍 本文件
```

---

## 🛠️ 技术栈

### 后端

| 技术 | 版本 | 用途 |
|------|------|------|
| [FastAPI](https://fastapi.tiangolo.com/) | 0.109.2 | 高性能异步 Web 框架 |
| [SQLModel](https://sqlmodel.tiangolo.com/) | 0.0.34 | ORM + Pydantic 数据校验 |
| [fastapi-amis-admin](https://github.com/amisadmin/fastapi-amis-admin) | 0.7.3 | Amis 管理后台集成 |
| [Uvicorn](https://www.uvicorn.org/) | 0.51.0 | ASGI 服务器（支持热重载） |
| [SQLAlchemy](https://www.sqlalchemy.org/) | 2.0+ | 数据库抽象层 |
| [Alembic](https://alembic.sqlalchemy.org/) | 1.12+ | 数据库迁移管理 |

### 前端

| 技术 | 版本 | 用途 |
|------|------|------|
| [Baidu Amis](https://aisuda.bce.baidu.com/amis) | 6.3.0 | 低代码前端渲染引擎 |
| HTML/CSS/JS | - | 科技蓝主题定制 |

### 基础设施

| 技术 | 用途 |
|------|------|
| Docker + Docker Compose | 容器化部署 |
| Nginx | 反向代理 + 静态资源 |
| Redis | 缓存 + 会话管理 |
| Prometheus + Grafana | 监控告警 + 可视化 |
| SQLite | 轻量级数据库 |

---

## 📖 API 文档

启动服务后访问自动生成的交互式 API 文档：

### Swagger UI

```
http://127.0.0.1:8000/docs
```

### ReDoc

```
http://127.0.0.1:8000/redoc
```

### 主要端点

| 方法 | 路径 | 说明 |
|------|------|------|
| `GET` | `/` | 系统信息 |
| `GET` | `/admin/` | Amis 管理后台页面 |
| `POST` | `/admin/BookAdmin/list` | 图书列表（支持分页/搜索） |
| `POST` | `/admin/BookAdmin/item` | 新增图书 |
| `PUT` | `/admin/BookAdmin/item/{id}` | 更新图书 |
| `DELETE` | `/admin/BookAdmin/item/{id}` | 删除图书 |
| `POST` | `/admin/BorrowRecordAdmin/list` | 借阅记录列表 |
| `POST` | `/admin/BorrowRecordAdmin/item` | 新增借阅记录 |
| `PUT` | `/admin/BorrowRecordAdmin/item/{id}` | 更新借阅记录 |
| `DELETE` | `/admin/BorrowRecordAdmin/item/{id}` | 删除借阅记录 |

---

## 🐳 Docker 部署

### 快速启动

```bash
# 启动全部服务（App + Redis + Nginx + Prometheus + Grafana）
make docker-up

# 仅启动核心服务
docker compose -f docker/docker-compose.yml up -d app redis nginx

# 查看运行状态
docker compose -f docker/docker-compose.yml ps

# 查看日志
make docker-logs
```

### 各服务端口

| 服务 | 端口 | 说明 |
|------|:---:|------|
| Nginx (HTTP) | 80 | 反向代理入口 |
| Nginx (HTTPS) | 443 | SSL 安全连接 |
| FastAPI App | 8000 | 后端 API |
| Redis | 6379 | 缓存服务 |
| Prometheus | 9090 | 监控指标采集 |
| Grafana | 3000 | 可视化面板 |

### 环境变量

部署前需复制 `.env.example` 为 `.env` 并修改：

```bash
cp .env.example .env
# 编辑 .env 修改数据库密码、JWT 密钥等
```

---

## 🧪 测试

```bash
# 运行全部测试
make test

# 运行并生成覆盖率报告
uv run pytest tests/ -v --cov=. --cov-report=html

# 运行特定测试文件
uv run pytest tests/test_models.py -v

# 运行特定测试类
uv run pytest tests/test_models.py::TestBookModel -v
```

### 测试覆盖

- ✅ 数据模型字段校验
- ✅ 图书状态自动计算逻辑
- ✅ 库存管理边界条件
- ✅ API 响应格式与状态码
- ✅ 外键关联完整性

---

## 📊 监控

### Prometheus 指标

- 请求延迟分布（P50/P95/P99）
- QPS 吞吐量
- 错误率统计
- 数据库连接池状态

### Grafana 面板

> 访问 `http://localhost:3000`，使用环境变量中配置的账号密码登录。

内置 Dashboard 包括：
- 应用健康状态
- API 性能指标
- 业务数据大屏（馆藏统计、借阅趋势）

---

## 🤝 贡献指南

1. Fork 本项目
2. 创建特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'feat: add amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

### 代码规范

- Python: [Ruff](https://docs.astral.sh/ruff/) (替代 Flake8 + isort)
- 提交信息: [Conventional Commits](https://www.conventionalcommits.org/)

### 提交前缀

| 前缀 | 说明 |
|------|------|
| `feat:` | 新功能 |
| `fix:` | Bug 修复 |
| `docs:` | 文档更新 |
| `style:` | 代码格式调整 |
| `refactor:` | 重构 |
| `test:` | 测试相关 |
| `chore:` | 构建/工具 |

---

## 📄 许可证

本项目采用 [MIT License](LICENSE) 开源许可。

---

<div align="center">
  <sub>Built with ❤️ using FastAPI + Amis + SQLModel</sub>
  <br>
  <sub>© 2024 校园图书借阅管理系统. All rights reserved.</sub>
</div>
