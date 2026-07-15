"""
测试夹具配置
============
提供共享的测试固件（fixtures），包括：
- 内存数据库引擎
- 测试会话
- 预置测试数据
"""

import pytest
from sqlmodel import Session, SQLModel, create_engine

from models import Book, BorrowRecord


@pytest.fixture(scope="function")
def engine():
    """每个测试函数使用独立的内存数据库"""
    engine = create_engine("sqlite:///:memory:", echo=False)
    SQLModel.metadata.create_all(engine)
    yield engine
    engine.dispose()


@pytest.fixture(scope="function")
def session(engine):
    """提供数据库会话"""
    with Session(engine) as session:
        yield session


@pytest.fixture(scope="function")
def sample_books(session):
    """预置 3 本测试图书"""
    books = [
        Book(name="图书A", author="作者A", isbn="AAA-111", total_quantity=3, borrowed_quantity=0),
        Book(name="图书B", author="作者B", isbn="BBB-222", total_quantity=2, borrowed_quantity=2),
        Book(name="图书C", author="作者C", isbn="CCC-333", total_quantity=5, borrowed_quantity=2),
    ]
    for b in books:
        b.update_status()
        session.add(b)
    session.commit()
    return books


@pytest.fixture(scope="function")
def sample_records(session, sample_books):
    """预置 2 条借阅记录"""
    records = [
        BorrowRecord(book_id=sample_books[0].id, borrower_name="学生甲"),
        BorrowRecord(book_id=sample_books[1].id, borrower_name="学生乙"),
    ]
    for r in records:
        session.add(r)
    session.commit()
    return records
