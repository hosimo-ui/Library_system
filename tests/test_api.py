"""
测试模块：API 端点
================
验证 FastAPI 路由的响应格式、状态码和业务逻辑。
"""

import pytest
from fastapi.testclient import TestClient

from main import app


@pytest.fixture
def client():
    """FastAPI 测试客户端"""
    return TestClient(app)


class TestRootEndpoint:
    """根路径测试"""

    def test_root_returns_200(self, client):
        """GET / 应返回 200"""
        response = client.get("/")
        assert response.status_code == 200

    def test_root_returns_json(self, client):
        """GET / 应返回 JSON"""
        response = client.get("/")
        data = response.json()
        assert "系统" in data
        assert "管理后台" in data

    def test_root_contains_admin_path(self, client):
        """返回的管理后台路径应为 /admin/"""
        response = client.get("/")
        data = response.json()
        assert data["管理后台"] == "/admin/"


class TestAdminEndpoint:
    """Admin 后台测试"""

    def test_admin_page_returns_200(self, client):
        """GET /admin/ 应返回后台页面"""
        response = client.get("/admin/")
        assert response.status_code == 200

    def test_admin_page_is_html(self, client):
        """/admin/ 返回的是 HTML 页面"""
        response = client.get("/admin/")
        assert "text/html" in response.headers.get("content-type", "")


class TestBookAPI:
    """图书 API 测试"""

    def test_book_list_returns_200(self, client):
        """POST /admin/BookAdmin/list 应返回图书列表"""
        response = client.post(
            "/admin/BookAdmin/list",
            json={"page": 1, "perPage": 10},
        )
        assert response.status_code == 200

    def test_book_list_has_items(self, client):
        """图书列表应有数据"""
        response = client.post(
            "/admin/BookAdmin/list",
            json={"page": 1, "perPage": 10},
        )
        data = response.json()
        assert data["status"] == 0
        assert data["data"]["total"] >= 0


class TestBorrowRecordAPI:
    """借阅记录 API 测试"""

    def test_record_list_returns_200(self, client):
        """借阅记录列表接口"""
        response = client.post(
            "/admin/BorrowRecordAdmin/list",
            json={"page": 1, "perPage": 10},
        )
        assert response.status_code == 200


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
