# ============================================================================
# 校园图书借阅管理系统 —— Makefile
# ============================================================================
# 查看所有可用命令：make help
# ============================================================================

.PHONY: help install run dev test lint clean docker-build docker-up docker-down db-init db-seed

# 默认目标
.DEFAULT_GOAL := help

# 颜色输出
GREEN  := \033[0;32m
YELLOW := \033[0;33m
RED    := \033[0;31m
NC     := \033[0m # No Color

# ============================================================================
# 帮助信息
# ============================================================================
help: ## 显示所有可用命令
	@echo "$(GREEN)校园图书借阅管理系统 —— 命令列表$(NC)"
	@echo "=============================================="
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) \
		| awk 'BEGIN {FS = ":.*?## "}; {printf "$(YELLOW)%-20s$(NC) %s\n", $$1, $$2}'

# ============================================================================
# 开发环境
# ============================================================================
install: ## 安装所有依赖（使用 uv 包管理器）
	@echo "$(GREEN)[1/3] 安装 Python 依赖...$(NC)"
	uv sync
	@echo "$(GREEN)[2/3] 安装前端依赖...$(NC)"
	cd frontend && npm install 2>/dev/null || echo "  前端无 npm 依赖，跳过"
	@echo "$(GREEN)[3/3] 安装 Git hooks...$(NC)"
	pre-commit install 2>/dev/null || echo "  pre-commit 未安装，跳过"
	@echo "$(GREEN)✓ 安装完成$(NC)"

run: ## 启动开发服务器（热重载）
	uv run uvicorn main:app --reload --host 0.0.0.0 --port 8000

dev: ## 启动开发环境（后端 + 前端 + 数据库）
	@echo "$(GREEN)启动开发环境...$(NC)"
	@echo "  后端 API:     http://localhost:8000"
	@echo "  Admin 后台:   http://localhost:8000/admin/"
	@echo "  API 文档:     http://localhost:8000/docs"
	uv run uvicorn main:app --reload --host 0.0.0.0 --port 8000

test: ## 运行测试
	uv run pytest tests/ -v --cov=. --cov-report=term-missing

lint: ## 代码风格检查
	@echo "$(GREEN)Running ruff...$(NC)"
	uv run ruff check .
	@echo "$(GREEN)Running mypy...$(NC)"
	uv run mypy . --ignore-missing-imports 2>/dev/null || echo "  mypy 未安装，跳过"

format: ## 格式化代码
	uv run ruff format .
	uv run ruff check --fix .

clean: ## 清理构建产物
	@echo "$(GREEN)清理中...$(NC)"
	rm -rf __pycache__/ .pytest_cache/ .mypy_cache/
	rm -rf dist/ build/ *.egg-info/
	rm -f *.db *.db-journal
	find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
	@echo "$(GREEN)✓ 清理完成$(NC)"

# ============================================================================
# 数据库
# ============================================================================
db-init: ## 初始化数据库表结构
	uv run python -c "from main import init_database; init_database(); print('数据库表已创建')"

db-seed: ## 插入测试数据
	uv run python -c "from main import seed_test_data; seed_test_data()"

db-reset: ## 重置数据库（删除并重建）
	@echo "$(RED)⚠  即将删除所有数据！$(NC)"
	rm -f library.db
	$(MAKE) db-init
	$(MAKE) db-seed
	@echo "$(GREEN)✓ 数据库已重置$(NC)"

# ============================================================================
# Docker 操作
# ============================================================================
docker-build: ## 构建 Docker 镜像
	docker build -t library-system:latest -f docker/Dockerfile .

docker-up: ## 启动所有 Docker 服务
	docker compose -f docker/docker-compose.yml up -d

docker-down: ## 停止所有 Docker 服务
	docker compose -f docker/docker-compose.yml down

docker-logs: ## 查看 Docker 日志
	docker compose -f docker/docker-compose.yml logs -f

docker-restart: ## 重启所有 Docker 服务
	docker compose -f docker/docker-compose.yml restart

# ============================================================================
# 部署
# ============================================================================
deploy-staging: ## 部署到预发布环境
	@echo "$(YELLOW)部署到 staging 环境...$(NC)"
	scp -r ./* user@staging-server:/opt/library-system/
	ssh user@staging-server "cd /opt/library-system && make docker-restart"
	@echo "$(GREEN)✓ Staging 部署完成$(NC)"

deploy-production: ## 部署到生产环境（需确认）
	@echo "$(RED)⚠  确认部署到生产环境? (输入 yes 继续)$(NC)"
	@read -r confirm && [ "$$confirm" = "yes" ] || exit 1
	scp -r ./* user@prod-server:/opt/library-system/
	ssh user@prod-server "cd /opt/library-system && make docker-restart"
	@echo "$(GREEN)✓ 生产部署完成$(NC)"

# ============================================================================
# 工具
# ============================================================================
tree: ## 显示项目目录树
	@tree -I '__pycache__|.venv|.git|*.db|node_modules|dist' -L 3

count: ## 统计代码行数
	@echo "Python 代码:"
	@find . -name "*.py" -not -path "./.venv/*" -not -path "./.git/*" | xargs wc -l | tail -1
	@echo "前端代码:"
	@find ./frontend -name "*.html" -o -name "*.js" -o -name "*.css" | xargs wc -l | tail -1
	@echo "配置文件:"
	@find . -name "*.yml" -o -name "*.yaml" -o -name "*.toml" | xargs wc -l | tail -1
