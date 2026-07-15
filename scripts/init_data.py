#!/usr/bin/env python3
"""
数据初始化脚本
==============
生成 50 条模拟图书数据和 20 条借阅记录，用于演示/测试环境。
运行方式：uv run python scripts/init_data.py
"""

import random
from datetime import date, datetime, timedelta

from sqlmodel import Session, SQLModel, create_engine, select

from models import Book, BorrowRecord

# ---- 模拟数据素材 ----
BOOK_NAMES = [
    "数据结构与算法分析", "计算机网络：自顶向下方法", "操作系统概念",
    "数据库系统概论", "编译原理", "计算机组成原理", "软件工程导论",
    "人工智能：一种现代方法", "机器学习实战", "深度学习入门",
    "Python数据科学手册", "Java核心技术", "Spring Boot实战",
    "Vue.js前端开发", "React设计原理", "Docker容器与编排",
    "Kubernetes权威指南", "Linux命令行大全", "Git版本控制",
    "敏捷软件开发方法论", "重构：改善现有代码的设计", "代码整洁之道",
    "C++ Primer", "Rust权威指南", "Go语言程序设计",
    "Kafka权威指南", "Redis设计与实现", "MySQL技术内幕",
    "微服务架构设计", "领域驱动设计",
]

AUTHORS = [
    "张三", "李四", "王五", "Mark Richards", "Martin Fowler",
    "Robert C. Martin", "Andrew S. Tanenbaum", "Ian Goodfellow",
    "Aurélien Géron", "Jake VanderPlas", "Eric Evans",
    "Sam Newman", "Neal Ford", "Brendan Burns", "Scott Chacon",
]

BORROWERS = [
    "赵一", "钱二", "孙三", "李四", "周五", "吴六", "郑七",
    "王八", "冯九", "陈十", "褚十一", "卫十二", "蒋十三", "沈十四",
    "韩十五", "杨十六", "朱十七", "秦十八", "许十九", "何二十",
]


def generate_books(count: int = 50) -> list[Book]:
    """生成指定数量的模拟图书"""
    books = []
    for i in range(1, count + 1):
        book = Book(
            name=f"{random.choice(BOOK_NAMES)}（第{random.randint(1,5)}版）",
            author=random.choice(AUTHORS),
            isbn=f"978-7-{random.randint(100, 999):03d}-{random.randint(10000, 99999):05d}-{i:01d}",
            publish_date=date(
                random.randint(2000, 2025),
                random.randint(1, 12),
                random.randint(1, 28),
            ),
            total_quantity=random.randint(1, 20),
            borrowed_quantity=random.randint(0, 5),
        )
        book.update_status()
        # 修正：借出数量不能超过总库存
        if book.borrowed_quantity > book.total_quantity:
            book.borrowed_quantity = book.total_quantity
        book.update_status()
        books.append(book)
    return books


def generate_records(books: list[Book], count: int = 30) -> list[BorrowRecord]:
    """为已有图书生成借阅记录"""
    records = []
    now = datetime.now()
    for i in range(1, count + 1):
        book = random.choice(books)
        borrow_date = now - timedelta(days=random.randint(1, 90))
        has_returned = random.choice([True, False])
        record = BorrowRecord(
            book_id=book.id,
            borrower_name=random.choice(BORROWERS),
            borrow_date=borrow_date,
            return_date=(borrow_date + timedelta(days=random.randint(3, 30)))
            if has_returned
            else None,
        )
        records.append(record)
    return records


def main():
    """执行数据初始化"""
    engine = create_engine(
        "sqlite:///library.db",
        connect_args={"check_same_thread": False},
    )
    SQLModel.metadata.create_all(engine)

    with Session(engine) as session:
        # 清空已有数据
        session.exec(select(BorrowRecord))
        # 粗暴清表（SQLite不支持TRUNCATE）
        for record in session.exec(select(BorrowRecord)).all():
            session.delete(record)
        for book in session.exec(select(Book)).all():
            session.delete(book)
        session.commit()

        # 生成并插入数据
        books = generate_books(50)
        session.add_all(books)
        session.flush()  # 刷新以获取 ID

        records = generate_records(books, 30)
        session.add_all(records)
        session.commit()

        print(f"=> 已插入 {len(books)} 本图书")
        print(f"=> 已插入 {len(records)} 条借阅记录")
        print("=> 数据初始化完成！")


if __name__ == "__main__":
    main()
