"""
后台管理配置模块
================
为 Book 和 BorrowRecord 注册 ModelAdmin，
配置列表展示、搜索筛选、外键联动等功能。
可扩展：后续只需在此文件新增 Admin 类并注册即可。
"""

from fastapi_amis_admin.admin import ModelAdmin
from fastapi_amis_admin.amis.components import PageSchema

from models import Book, BorrowRecord


# ===================================================================
# 图书后台管理
# ===================================================================
class BookAdmin(ModelAdmin):
    """
    图书管理页面：
    - 支持按书名/作者进行模糊搜索
    - 列表展示全部字段（含自动计算的状态）
    - 内置新增/编辑/删除操作
    - 保存时自动根据库存更新 status 字段
    """

    # ---- 页面基础配置 ----
    page_schema = PageSchema(
        label="图书管理",
        icon="fa fa-book",
        sort=100,  # 菜单排序
    )
    model = Book

    # ---- 列表展示字段（按顺序排列） ----
    list_display = [
        Book.id,
        Book.name,
        Book.author,
        Book.isbn,
        Book.publish_date,
        Book.total_quantity,
        Book.borrowed_quantity,
        Book.status,
    ]

    # ---- 搜索字段（name/author 均为模糊查询） ----
    search_fields = [Book.name, Book.author]

    # ---- 表单编辑字段（新增/编辑时显示） ----
    fields = [
        Book.name,
        Book.author,
        Book.isbn,
        Book.publish_date,
        Book.total_quantity,
        Book.borrowed_quantity,
    ]

    # ---- 默认排序 ----
    ordering = [Book.id.desc()]

    # ------------------------------------------------------------------
    # 生命周期钩子：保存前自动计算图书状态
    # ------------------------------------------------------------------
    async def on_create_pre(self, request, obj: Book, **kwargs) -> None:
        """新增图书前：根据库存量自动计算 status"""
        obj.update_status()

    async def on_update_pre(self, request, obj: Book, **kwargs) -> None:
        """编辑图书前：根据库存量自动计算 status"""
        obj.update_status()


# ===================================================================
# 借阅记录后台管理
# ===================================================================
class BorrowRecordAdmin(ModelAdmin):
    """
    借阅记录管理页面：
    - 支持按借阅人姓名搜索
    - 列表展示关联的图书名称（通过外键联动显示）
    - 内置新增/编辑/删除操作
    """

    # ---- 页面基础配置 ----
    page_schema = PageSchema(
        label="借阅记录",
        icon="fa fa-exchange",
        sort=200,
    )
    model = BorrowRecord

    # ---- 列表展示字段 ----
    list_display = [
        BorrowRecord.id,
        Book.name,             # 通过关联表显示图书名称（而非原始 book_id）
        BorrowRecord.borrower_name,
        BorrowRecord.borrow_date,
        BorrowRecord.return_date,
    ]

    # ---- 搜索字段 ----
    search_fields = [BorrowRecord.borrower_name]

    # ---- 表单编辑字段 ----
    fields = [
        BorrowRecord.book_id,
        BorrowRecord.borrower_name,
        BorrowRecord.borrow_date,
        BorrowRecord.return_date,
    ]

    # ---- 默认排序（最新借阅在前） ----
    ordering = [BorrowRecord.borrow_date.desc()]
