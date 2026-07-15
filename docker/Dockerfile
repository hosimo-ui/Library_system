# ============================================================================
# 校园图书借阅管理系统 —— Docker 镜像
# ============================================================================
# 构建命令：docker build -t library-system:latest -f docker/Dockerfile .
# 运行命令：docker run -d -p 8000:8000 --name library-system library-system:latest
# ============================================================================

# ---- Stage 1: 编译依赖（利用 BuildKit 缓存加速） ----
FROM python:3.11-slim-bookworm AS builder

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_HTTP_TIMEOUT=120

WORKDIR /build

# 安装 uv 包管理器（极速依赖解析）
COPY --from=ghcr.io/astral-sh/uv:latest /uv /usr/local/bin/uv

# 先复制依赖清单，利用 Docker 层缓存
COPY pyproject.toml uv.lock ./

# 创建虚拟环境并安装依赖（排除开发依赖）
RUN uv sync --frozen --no-dev --no-install-project

# ---- Stage 2: 运行时镜像（精简体积） ----
FROM python:3.11-slim-bookworm AS runtime

# 安全加固：创建非 root 用户
RUN groupadd -r appuser && useradd -r -g appuser -s /bin/false appuser

# 安装运行时系统依赖
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates curl tini \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# 从构建阶段复制虚拟环境
COPY --from=builder /build/.venv /app/.venv

# 复制应用源码
COPY main.py models.py admins.py pyproject.toml ./

# 静态资源（前端 Amis 后台页面）
COPY frontend/ /app/frontend/

# 创建数据目录（SQLite 持久化）
RUN mkdir -p /app/data && chown -R appuser:appuser /app

# 切换到非 root 用户
USER appuser

# 暴露端口
EXPOSE 8000

# 健康检查
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -sf http://localhost:8000/ || exit 1

# 使用 tini 作为 init 进程，优雅处理信号
ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["/app/.venv/bin/uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]
