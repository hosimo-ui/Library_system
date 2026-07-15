#!/usr/bin/env python3
"""
数据导出脚本
============
将数据库中的图书和借阅记录导出为 CSV / JSON 格式。
运行方式：
  uv run python scripts/export_data.py --format json
  uv run python scripts/export_data.py --format csv
"""

import argparse
import csv
import json
import os
from datetime import datetime

from sqlmodel import Session, create_engine, select

from models import Book, BorrowRecord


def export_json(session: Session, output_dir: str = "exports"):
    """导出为 JSON 格式"""
    os.makedirs(output_dir, exist_ok=True)

    books = session.exec(select(Book)).all()
    records = session.exec(select(BorrowRecord)).all()

    # 将 datetime/date 转为字符串
    def serialize(obj):
        if isinstance(obj, (datetime,)):
            return obj.isoformat()
        if hasattr(obj, "__dict__"):
            d = obj.__dict__.copy()
            d.pop("_sa_instance_state", None)
            return {k: serialize(v) for k, v in d.items() if not k.startswith("_")}
        return obj

    data = {
        "export_time": datetime.now().isoformat(),
        "total_books": len(books),
        "total_records": len(records),
        "books": [serialize(b) for b in books],
        "records": [serialize(r) for r in records],
    }

    filepath = os.path.join(output_dir, f"library_export_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json")
    with open(filepath, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    print(f"=> JSON 导出完成: {filepath}")


def export_csv(session: Session, output_dir: str = "exports"):
    """导出为 CSV 格式"""
    os.makedirs(output_dir, exist_ok=True)

    # 导出图书
    books = session.exec(select(Book)).all()
    book_path = os.path.join(output_dir, f"books_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv")
    with open(book_path, "w", newline="", encoding="utf-8-sig") as f:
        writer = csv.writer(f)
        writer.writerow(["ID", "书名", "作者", "ISBN", "出版日期", "总库存", "已借出", "状态"])
        for b in books:
            writer.writerow([b.id, b.name, b.author, b.isbn, b.publish_date, b.total_quantity, b.borrowed_quantity, b.status])
    print(f"=> 图书 CSV 导出完成: {book_path}")

    # 导出借阅记录
    records = session.exec(select(BorrowRecord)).all()
    record_path = os.path.join(output_dir, f"records_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv")
    with open(record_path, "w", newline="", encoding="utf-8-sig") as f:
        writer = csv.writer(f)
        writer.writerow(["ID", "图书ID", "借阅人", "借出时间", "归还时间"])
        for r in records:
            writer.writerow([r.id, r.book_id, r.borrower_name, r.borrow_date, r.return_date or "未归还"])
    print(f"=> 借阅记录 CSV 导出完成: {record_path}")


def main():
    parser = argparse.ArgumentParser(description="数据导出工具")
    parser.add_argument("--format", choices=["json", "csv"], default="json", help="导出格式 (默认: json)")
    parser.add_argument("--output", default="exports", help="输出目录 (默认: exports/)")
    parser.add_argument("--db", default="sqlite:///library.db", help="数据库 URL")
    args = parser.parse_args()

    engine = create_engine(args.db, connect_args={"check_same_thread": False})
    with Session(engine) as session:
        if args.format == "json":
            export_json(session, args.output)
        else:
            export_csv(session, args.output)


if __name__ == "__main__":
    main()
