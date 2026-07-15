"""
校园图书借阅管理系统 —— 程序入口
================================
启动流程：
  1. uv sync                    # 安装依赖
  2. uv run uvicorn main:app --reload --host 0.0.0.0 --port 8000
  3. 浏览器访问 http://127.0.0.1:8000/admin/

技术栈：FastAPI + fastapi_amis_admin + SQLModel + SQLite
UI 风格：「科技蓝」主题，主色 #1890ff
"""

# ---------------------------------------------------------------------------
# 兼容性补丁：SQLModel 新版本移除了 fastapi_amis_admin 依赖的私有函数
# 在导入 fastapi_amis_admin 之前打入 shim，确保向后兼容
# ---------------------------------------------------------------------------
import sqlmodel._compat as _sqlmodel_compat

if not hasattr(_sqlmodel_compat, "post_init_field_info"):
    def _post_init_field_info(field_info):
        """Shim：返回 field_info 本身，兼容旧版 fastapi_amis_admin"""
        return field_info
    _sqlmodel_compat.post_init_field_info = _post_init_field_info
# ---------------------------------------------------------------------------

from datetime import date, datetime, timedelta

import traceback

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi_amis_admin.admin import AdminSite, Settings
from sqlmodel import Session, SQLModel, create_engine, select

from admins import BookAdmin, BorrowRecordAdmin  # 后台管理配置
from models import Book, BorrowRecord            # 数据模型

# =========================================================================
# 1. 数据库引擎与初始化
# =========================================================================
DATABASE_URL = "sqlite:///library.db"
engine = create_engine(
    DATABASE_URL,
    echo=False,
    connect_args={"check_same_thread": False},  # SQLite 多线程兼容
)


def init_database() -> None:
    """
    自动创建所有表（幂等：如表已存在则跳过）。
    可扩展：后续新增模型后无需手动写 SQL。
    """
    SQLModel.metadata.create_all(engine)


# =========================================================================
# 2. 预置测试数据（让启动后界面不空旷）
# =========================================================================
def seed_test_data() -> None:
    """
    首次启动时插入 5 本测试图书 + 2 条借阅记录。
    已存在数据时自动跳过，避免重复插入。
    """
    with Session(engine) as session:
        # 如果已有数据则跳过
        existing = session.exec(select(Book).limit(1)).first()
        if existing is not None:
            return

        # ---- 测试图书 ----
        books = [
            Book(
                name="Python编程：从入门到实践",
                author="Eric Matthes",
                isbn="978-7-115-54608-1",
                publish_date=date(2020, 8, 1),
                total_quantity=5,
                borrowed_quantity=2,
            ),
            Book(
                name="算法导论（第三版）",
                author="Thomas H. Cormen",
                isbn="978-7-111-40701-0",
                publish_date=date(2013, 1, 1),
                total_quantity=3,
                borrowed_quantity=3,
            ),
            Book(
                name="深入理解计算机系统",
                author="Randal E. Bryant",
                isbn="978-7-111-54493-7",
                publish_date=date(2016, 11, 1),
                total_quantity=4,
                borrowed_quantity=1,
            ),
            Book(
                name="设计模式：可复用面向对象软件的基础",
                author="Erich Gamma",
                isbn="978-7-111-07554-7",
                publish_date=date(2000, 6, 1),
                total_quantity=2,
                borrowed_quantity=0,
            ),
            Book(
                name="Clean Architecture：软件架构之道",
                author="Robert C. Martin",
                isbn="978-7-121-29318-0",
                publish_date=date(2022, 3, 15),
                total_quantity=3,
                borrowed_quantity=1,
            ),
        ]

        # 自动同步每个 book 的 status
        for b in books:
            b.update_status()

        # ---- 测试借阅记录 ----
        record1 = BorrowRecord(
            book_id=1,  # 关联第一本书（Python编程）
            borrower_name="张三",
            borrow_date=datetime.now() - timedelta(days=14),
            return_date=None,  # 尚未归还
        )
        record2 = BorrowRecord(
            book_id=2,  # 关联第二本书（算法导论，已借罄）
            borrower_name="李四",
            borrow_date=datetime.now() - timedelta(days=30),
            return_date=datetime.now() - timedelta(days=1),  # 已归还
        )

        session.add_all(books + [record1, record2])
        session.commit()
        print("[OK] 测试数据已插入：5 本图书 + 2 条借阅记录")


# =========================================================================
# 3. 科技蓝主题 CSS
# =========================================================================
BLUE_THEME_CSS = """
/* ===== 科技蓝主题变量 ===== */
:root {
    --primary: #1890ff;
    --primary-light: #40a9ff;
    --primary-dark: #096dd9;
    --blue-6: #1890ff;
    --blue-7: #096dd9;
    --blue-8: #0050b3;
    --Page-body-bg: #f0f2f5;
}

/* ===== 顶部导航栏渐变 ===== */
.cxd-Layout-headerBar {
    background: linear-gradient(135deg, #002766 0%, #1890ff 100%) !important;
    box-shadow: 0 2px 8px rgba(24,144,255,0.25) !important;
}
.cxd-Layout-headerBar .cxd-Layout-brand,
.cxd-Layout-headerBar a,
.cxd-Layout-headerBar span {
    color: #ffffff !important;
}

/* ===== 侧边菜单激活态 ===== */
.cxd-Layout-aside .cxd-Menu-item.is-active {
    background: linear-gradient(90deg, #e6f7ff 0%, #ffffff 100%) !important;
    border-left: 3px solid #1890ff !important;
    color: #1890ff !important;
    font-weight: 600;
}
.cxd-Layout-aside .cxd-Menu-item:hover {
    background: #f0f8ff !important;
    transition: background 0.3s ease;
}

/* ===== 表格表头蓝色渐变 ===== */
.cxd-Table thead th,
.cxd-Table-table > thead > tr > th {
    background: linear-gradient(180deg, #e6f7ff 0%, #d6efff 100%) !important;
    color: #0050b3 !important;
    font-weight: 600;
    border-bottom: 2px solid #1890ff !important;
}

/* ===== 表格行 hover 高亮 ===== */
.cxd-Table tbody tr:hover,
.cxd-Table-table > tbody > tr:hover {
    background: #f0f8ff !important;
    transition: background 0.2s ease;
    box-shadow: inset 3px 0 0 #1890ff;
}

/* ===== 表格斑马纹 ===== */
.cxd-Table tbody tr:nth-child(even),
.cxd-Table-table > tbody > tr:nth-child(even) {
    background: #fafcff;
}

/* ===== 主按钮渐变 + 悬停动效 ===== */
.cxd-Button--primary {
    background: linear-gradient(135deg, #1890ff 0%, #40a9ff 100%) !important;
    border: none !important;
    border-radius: 6px !important;
    box-shadow: 0 2px 4px rgba(24,144,255,0.3) !important;
    transition: all 0.3s ease !important;
}
.cxd-Button--primary:hover {
    background: linear-gradient(135deg, #40a9ff 0%, #69c0ff 100%) !important;
    box-shadow: 0 4px 12px rgba(24,144,255,0.45) !important;
    transform: translateY(-1px);
}
.cxd-Button--primary:active {
    background: linear-gradient(135deg, #096dd9 0%, #1890ff 100%) !important;
    transform: translateY(0);
}

/* ===== 默认按钮蓝色边框 ===== */
.cxd-Button--default {
    border-color: #1890ff !important;
    color: #1890ff !important;
    border-radius: 6px !important;
    transition: all 0.3s ease !important;
}
.cxd-Button--default:hover {
    color: #40a9ff !important;
    border-color: #40a9ff !important;
    background: #e6f7ff !important;
}

/* ===== 链接 ===== */
a, .cxd-Link { color: #1890ff !important; }
a:hover, .cxd-Link:hover { color: #40a9ff !important; }

/* ===== 表单输入框聚焦光晕 ===== */
.cxd-FormControl input:focus,
.cxd-FormControl select:focus,
.cxd-FormControl textarea:focus {
    border-color: #1890ff !important;
    box-shadow: 0 0 0 2px rgba(24,144,255,0.2) !important;
}

/* ===== 搜索框聚焦 ===== */
.cxd-SearchBox input:focus {
    border-color: #1890ff !important;
}

/* ===== 分页选中 ===== */
.cxd-Pagination .is-active {
    background: #1890ff !important;
    border-color: #1890ff !important;
}

/* ===== Tag 标签 ===== */
.cxd-Tag--info {
    background: #e6f7ff !important;
    color: #1890ff !important;
    border-color: #91d5ff !important;
}

/* ===== Modal 弹窗标题 ===== */
.cxd-Modal-title { color: #0050b3 !important; }

/* ===== Tabs 激活态 ===== */
.cxd-Tabs-link.is-active {
    color: #1890ff !important;
    border-bottom-color: #1890ff !important;
}

/* ===== Card 圆角阴影 ===== */
.cxd-Card {
    border-radius: 8px !important;
    box-shadow: 0 1px 3px rgba(0,0,0,0.08) !important;
}
.cxd-Panel { border-radius: 8px !important; }

/* ===== CRUD 工具栏 ===== */
.cxd-Crud-toolbar {
    background: #fafbfc;
    border-bottom: 1px solid #e8eaed;
}

/* ===== 页面背景色 ===== */
.cxd-Page-body { background: #f0f2f5; }

/* ===== 导航面包屑 ===== */
.cxd-Layout-breadcrumb .cxd-Breadcrumb-item {
    color: #1890ff !important;
}

/* ===== Dialog 确认弹窗按钮 ===== */
.cxd-Dialog .cxd-Modal-footer .cxd-Button--primary {
    background: linear-gradient(135deg, #1890ff 0%, #40a9ff 100%) !important;
}
"""


# =========================================================================
# 4. 构建 FastAPI 应用并挂载 Admin
# =========================================================================
def create_app() -> FastAPI:
    """
    FastAPI 应用工厂函数。
    便于测试和扩展（可传入不同配置创建不同实例）。
    """

    # ---- 4a. FastAPI 实例 ----
    _app = FastAPI(
        title="校园图书借阅管理系统",
        description="基于 FastAPI + Amis 的现代化图书借阅管理后台",
        version="1.0.0",
    )

    # ---- 4b. 初始化数据库 & 种子数据 ----
    init_database()
    seed_test_data()

    # ---- 4c. 创建 AdminSite（配置数据库，与主应用共享同一个 SQLite） ----
    site = AdminSite(
        settings=Settings(
            title="校园图书借阅管理系统",
            version="1.0.0",
            debug=False,
            database_url=DATABASE_URL,                          # 同步数据库 URL
            database_url_async=DATABASE_URL.replace(            # 异步数据库 URL
                "sqlite:///", "sqlite+aiosqlite:///"
            ),
            language="zh_CN",                                   # 简体中文
        )
    )

    # ---- 4d. 注册后台管理页面 ----
    # 后续新增模块只需在此处 register_admin 即可
    site.register_admin(BookAdmin)
    site.register_admin(BorrowRecordAdmin)

    # ---- 4e. 挂载 Admin 到 FastAPI ----
    site.mount_app(_app)

    # ---- 4f. 注入科技蓝主题 CSS（通过 ASGI 中间件） ----
    _app.add_middleware(BlueThemeMiddleware)

    return _app


# =========================================================================
# 5. ASGI 中间件：拦截 admin HTML 响应并注入蓝色主题 CSS
# =========================================================================
class BlueThemeMiddleware:
    """
    ASGI 纯中间件：拦截 /admin 路径下的 HTML 响应，
    在 </head> 标签前注入科技蓝主题 <style>。
    这是确保 Amis 页面全局加载蓝色主题最稳定的方式。
    """

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        # 只处理 HTTP 请求中路径以 /admin 开头的
        if scope["type"] != "http" or not scope["path"].startswith("/admin"):
            await self.app(scope, receive, send)
            return

        # ---- 捕获响应 ----
        captured_status = 200
        captured_headers = []
        captured_body_chunks = []

        async def capture_send(message):
            nonlocal captured_status, captured_headers, captured_body_chunks
            if message["type"] == "http.response.start":
                captured_status = message["status"]
                captured_headers = message.get("headers", [])
            elif message["type"] == "http.response.body":
                captured_body_chunks.append(message.get("body", b""))

        await self.app(scope, receive, capture_send)

        # 拼接响应体
        body = b"".join(captured_body_chunks)

        # ---- 判断是否为 HTML ----
        is_html = False
        for key, value in captured_headers:
            if key.lower() == b"content-type" and b"text/html" in value:
                is_html = True
                break

        if not is_html:
            # 非 HTML 响应，原样返回
            await self._send_response(send, captured_status, captured_headers, body)
            return

        # ---- 注入 CSS ----
        try:
            text = body.decode("utf-8")
        except UnicodeDecodeError:
            await self._send_response(send, captured_status, captured_headers, body)
            return

        style_tag = f"<style>{BLUE_THEME_CSS}</style>"
        if "</head>" in text:
            text = text.replace("</head>", f"{style_tag}\n</head>")
        elif "<head>" in text:
            text = text.replace("<head>", f"<head>\n{style_tag}")

        new_body = text.encode("utf-8")

        # 更新 Content-Length
        new_headers = []
        for key, value in captured_headers:
            if key.lower() != b"content-length":
                new_headers.append((key, value))
        new_headers.append((b"content-length", str(len(new_body)).encode("latin-1")))

        await self._send_response(send, captured_status, new_headers, new_body)

    async def _send_response(self, send, status, headers, body):
        """辅助方法：发送 HTTP 响应"""
        await send({
            "type": "http.response.start",
            "status": status,
            "headers": headers,
        })
        await send({
            "type": "http.response.body",
            "body": body,
            "more_body": False,
        })


# =========================================================================
# 6. 启动入口
# =========================================================================
app = create_app()


# ---- 根路径：友好的欢迎页 ----
@app.get("/")
def root():
    return {
        "系统": "校园图书借阅管理系统",
        "技术栈": "FastAPI + fastapi_amis_admin + SQLModel + SQLite",
        "管理后台": "/admin/",
        "默认账号": "无需登录（课程作业演示模式）",
        "启动命令": "uv run uvicorn main:app --reload --host 0.0.0.0 --port 8000",
    }
