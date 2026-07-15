"""
测试模块：数据模型
================
验证 Book 和 BorrowRecord 模型的字段校验、
状态自动计算、关联关系等功能。
"""

import pytest
from datetime import date, datetime

from models import Book, BorrowRecord


class TestBookModel:
    """图书模型单元测试"""

    def test_create_book_with_valid_data(self):
        """正常创建图书"""
        book = Book(
            name="测试图书",
            author="测试作者",
            isbn="978-7-000-00000-0",
            total_quantity=5,
            borrowed_quantity=2,
        )
        assert book.name == "测试图书"
        assert book.author == "测试作者"
        assert book.isbn == "978-7-000-00000-0"

    def test_book_name_max_length(self):
        """书名最大长度 100 字符"""
        long_name = "测" * 101
        with pytest.raises(Exception):
            Book(name=long_name, author="作者", isbn="123")

    def test_status_compute_in_stock(self):
        """库存充足时状态为"在库" """
        book = Book(
            name="Test",
            author="Author",
            isbn="111",
            total_quantity=5,
            borrowed_quantity=3,
        )
        assert book.update_status() == "在库"

    def test_status_compute_out_of_stock(self):
        """全部借出时状态为"已借罄" """
        book = Book(
            name="Test",
            author="Author",
            isbn="222",
            total_quantity=3,
            borrowed_quantity=3,
        )
        assert book.update_status() == "已借罄"

    def test_status_compute_over_borrowed(self):
        """借出超过库存时也显示"已借罄" """
        book = Book(
            name="Test",
            author="Author",
            isbn="333",
            total_quantity=2,
            borrowed_quantity=5,
        )
        assert book.update_status() == "已借罄"

    def test_available_quantity(self):
        """可借数量 = 总库存 - 已借出"""
        book = Book(
            name="Test",
            author="Author",
            isbn="444",
            total_quantity=10,
            borrowed_quantity=3,
        )
        assert book.available_quantity == 7

    def test_default_values(self):
        """默认值：total_quantity=1, borrowed_quantity=0, status='在库'"""
        book = Book(name="新书", author="作者", isbn="555")
        assert book.total_quantity == 1
        assert book.borrowed_quantity == 0
        assert book.status == "在库"

    def test_isbn_unique_constraint(self):
        """ISBN 必须唯一"""
        # 此测试需要数据库上下文，仅作标记
        pass


class TestBorrowRecordModel:
    """借阅记录模型单元测试"""

    def test_create_record(self):
        """正常创建借阅记录"""
        record = BorrowRecord(
            book_id=1,
            borrower_name="张三",
            borrow_date=datetime.now(),
        )
        assert record.book_id == 1
        assert record.borrower_name == "张三"
        assert record.return_date is None  # 默认未归还

    def test_return_date_optional(self):
        """归还时间可以为空"""
        record = BorrowRecord(
            book_id=2,
            borrower_name="李四",
            borrow_date=datetime(2026, 6, 1),
            return_date=datetime(2026, 7, 1),
        )
        assert record.return_date == datetime(2026, 7, 1)

    def test_book_foreign_key(self):
        """book_id 外键关联"""
        record = BorrowRecord(book_id=42, borrower_name="王五")
        assert record.book_id == 42


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
