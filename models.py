"""
数据模型定义模块
================
使用 SQLModel 定义图书和借阅记录两张核心表，
同时支持 SQLAlchemy ORM 操作与 Pydantic 数据校验。
可扩展：后续可在此文件新增「读者模型」「分类模型」等。
"""

from datetime import date, datetime
from typing import List, Optional

from sqlmodel import Field, Relationship, SQLModel


# ---------------------------------------------------------------------------
# 图书模型 - Book
# ---------------------------------------------------------------------------
class Book(SQLModel, table=True):
    """
    图书表，记录馆藏图书的基本信息与库存状态。
    """

    __tablename__ = "books"

    # 主键
    id: Optional[int] = Field(default=None, primary_key=True, description="图书ID")

    # 基本信息
    name: str = Field(max_length=100, description="书名", index=True)
    author: str = Field(description="作者", index=True)
    isbn: str = Field(unique=True, description="ISBN编号", index=True)
    publish_date: Optional[date] = Field(default=None, description="出版日期")

    # 库存管理
    total_quantity: int = Field(default=1, description="总库存数量")
    borrowed_quantity: int = Field(default=0, description="已借出数量")

    # 状态（存储字段，通过 update_status() 方法同步）
    status: str = Field(default="在库", description="图书状态: 在库 / 已借罄")

    # 关联关系 —— 方便通过 book.borrow_records 获取该书所有借阅记录
    borrow_records: List["BorrowRecord"] = Relationship(
        back_populates="book",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )

    # ------------------------------------------------------------------
    # 业务辅助方法
    # ------------------------------------------------------------------
    def update_status(self) -> str:
        """
        根据 total_quantity 与 borrowed_quantity 自动计算并更新 status 字段。
        返回更新后的状态字符串。
        """
        if self.borrowed_quantity >= self.total_quantity:
            self.status = "已借罄"
        else:
            self.status = "在库"
        return self.status

    @property
    def available_quantity(self) -> int:
        """计算属性：可借数量 = 总库存 - 已借出"""
        return self.total_quantity - self.borrowed_quantity


# ---------------------------------------------------------------------------
# 借阅记录模型 - BorrowRecord
# ---------------------------------------------------------------------------
class BorrowRecord(SQLModel, table=True):
    """
    借阅记录表，记录每一次借阅行为。
    通过 book_id 外键关联到 Book 表。
    """

    __tablename__ = "borrow_records"

    # 主键
    id: Optional[int] = Field(default=None, primary_key=True, description="记录ID")

    # 外键关联
    book_id: int = Field(foreign_key="books.id", description="关联图书ID")

    # 借阅信息
    borrower_name: str = Field(description="借阅人姓名", index=True)
    borrow_date: datetime = Field(
        default_factory=datetime.now, description="借出时间"
    )
    return_date: Optional[datetime] = Field(default=None, description="归还时间")

    # 关联关系 —— 通过 record.book 可直接获取对应的图书对象
    book: Optional[Book] = Relationship(back_populates="borrow_records")
