/**
 * 校园图书借阅管理系统 —— Mock API 层
 * ========================================
 * 在浏览器内存中模拟后端 CRUD 操作，无需真实服务器。
 * 所有数据存于 localStorage，刷新页面不丢失。
 *
 * 技术说明：
 *   - 使用 localStorage 持久化模拟数据
 *   - 对外暴露与 Amis CRUD 组件兼容的 API 响应格式
 *   - 支持分页、模糊搜索、排序等常见操作
 */

// ---------------------------------------------------------------------------
// 1. 初始种子数据
// ---------------------------------------------------------------------------
const SEED_BOOKS = [
    {
        id: 1,
        name: "Python编程：从入门到实践",
        author: "Eric Matthes",
        isbn: "978-7-115-54608-1",
        publish_date: "2020-08-01",
        total_quantity: 5,
        borrowed_quantity: 2,
        status: "在库",
    },
    {
        id: 2,
        name: "算法导论（第三版）",
        author: "Thomas H. Cormen",
        isbn: "978-7-111-40701-0",
        publish_date: "2013-01-01",
        total_quantity: 3,
        borrowed_quantity: 3,
        status: "已借罄",
    },
    {
        id: 3,
        name: "深入理解计算机系统",
        author: "Randal E. Bryant",
        isbn: "978-7-111-54493-7",
        publish_date: "2016-11-01",
        total_quantity: 4,
        borrowed_quantity: 1,
        status: "在库",
    },
    {
        id: 4,
        name: "设计模式：可复用面向对象软件的基础",
        author: "Erich Gamma",
        isbn: "978-7-111-07554-7",
        publish_date: "2000-06-01",
        total_quantity: 2,
        borrowed_quantity: 0,
        status: "在库",
    },
    {
        id: 5,
        name: "Clean Architecture：软件架构之道",
        author: "Robert C. Martin",
        isbn: "978-7-121-29318-0",
        publish_date: "2022-03-15",
        total_quantity: 3,
        borrowed_quantity: 1,
        status: "在库",
    },
];

const SEED_RECORDS = [
    {
        id: 1,
        book_id: 1,
        borrower_name: "张三",
        borrow_date: "2026-07-01 14:30:00",
        return_date: null,
        book_name: "Python编程：从入门到实践", // 冗余字段，方便列表直接展示
    },
    {
        id: 2,
        book_id: 2,
        borrower_name: "李四",
        borrow_date: "2026-06-15 09:00:00",
        return_date: "2026-07-14 17:00:00",
        book_name: "算法导论（第三版）",
    },
];

// ---------------------------------------------------------------------------
// 2. 数据存储（localStorage 持久化）
// ---------------------------------------------------------------------------
const STORAGE_KEY_BOOKS = "library_books";
const STORAGE_KEY_RECORDS = "library_records";

function loadData(key, seed) {
    const raw = localStorage.getItem(key);
    if (raw) {
        try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    localStorage.setItem(key, JSON.stringify(seed));
    return JSON.parse(JSON.stringify(seed)); // 深拷贝避免引用污染
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

/** 获取图书数据 */
function getBooks() {
    return loadData(STORAGE_KEY_BOOKS, SEED_BOOKS);
}

/** 持久化图书数据 */
function setBooks(data) {
    saveData(STORAGE_KEY_BOOKS, data);
}

/** 获取借阅记录数据 */
function getRecords() {
    const records = loadData(STORAGE_KEY_RECORDS, SEED_RECORDS);
    // 同步 book_name（防止图书名变更后不同步）
    const books = getBooks();
    let changed = false;
    for (const r of records) {
        const book = books.find((b) => b.id === r.book_id);
        const expected = book ? book.name : "未知图书";
        if (r.book_name !== expected) {
            r.book_name = expected;
            changed = true;
        }
    }
    if (changed) saveData(STORAGE_KEY_RECORDS, records);
    return records;
}

/** 持久化借阅记录数据 */
function setRecords(data) {
    saveData(STORAGE_KEY_RECORDS, data);
}

// ---------------------------------------------------------------------------
// 3. 工具函数：构建 Amis CRUD 标准响应
// ---------------------------------------------------------------------------

/**
 * 构建 Amis CRUD 列表接口的标准响应格式
 * @param {Array}  items  - 当前页数据
 * @param {number} total  - 总条数
 */
function makeListResponse(items, total) {
    return {
        status: 0,
        msg: "success",
        data: {
            items: items,
            total: total,
        },
    };
}

/**
 * 构建 Amis 单条操作的响应格式
 */
function makeItemResponse(data) {
    return {
        status: 0,
        msg: "操作成功",
        data: data,
    };
}

/**
 * 构建错误响应
 */
function makeErrorResponse(msg) {
    return {
        status: 422,
        msg: msg,
        data: null,
    };
}

// ---------------------------------------------------------------------------
// 4. 自动计算图书状态的辅助方法
// ---------------------------------------------------------------------------
function computeStatus(book) {
    if (book.borrowed_quantity >= book.total_quantity) {
        return "已借罄";
    }
    return "在库";
}

// ---------------------------------------------------------------------------
// 5. Mock API 路由分发
// ---------------------------------------------------------------------------

/**
 * 统一的 Mock API 处理器
 * Amis 发出的所有请求都会经过这里。
 *
 * @param {string} url     - 请求路径
 * @param {object} options - 请求选项 { method, data, ... }
 * @returns {Promise<object>} 符合 Amis 格式的响应
 */
async function mockApiHandler(url, options) {
    const method = (options.method || "GET").toUpperCase();
    const body = options.data || {};

    // 解析请求体（Amis 可能传 JSON 字符串或普通对象）
    let payload = body;
    if (typeof body === "string") {
        try { payload = JSON.parse(body); } catch (e) { payload = {}; }
    }
    // 兼容 Amis 把数据放在 data 字段的情况
    if (payload.data && typeof payload.data === "object") {
        payload = { ...payload, ...payload.data };
    }

    // 模拟网络延迟（150~350ms），让体验更真实
    await sleep(150 + Math.random() * 200);

    // ---- 图书管理 API ----
    if (url.includes("/api/books")) {
        if (url.includes("/list"))   return handleBookList(payload);
        if (url.includes("/item"))   return handleBookItem(method, payload, url);
        if (url.includes("/delete")) return handleBookDelete(payload, url);
        if (url.includes("/create")) return handleBookCreate(payload);
        if (url.includes("/update")) return handleBookUpdate(payload);
    }

    // ---- 借阅记录 API ----
    if (url.includes("/api/records")) {
        if (url.includes("/list"))   return handleRecordList(payload);
        if (url.includes("/item"))   return handleRecordItem(method, payload, url);
        if (url.includes("/delete")) return handleRecordDelete(payload, url);
        if (url.includes("/create")) return handleRecordCreate(payload);
        if (url.includes("/update")) return handleRecordUpdate(payload);
    }

    // ---- 仪表盘统计 ----
    if (url.includes("/api/dashboard")) {
        return handleDashboard();
    }

    // ---- 图书下拉选项（供借阅记录表单使用） ----
    if (url.includes("/api/book-options")) {
        return handleBookOptions(payload);
    }

    return makeErrorResponse("未知接口: " + url);
}

// ---------------------------------------------------------------------------
// 6. 图书 CRUD 实现
// ---------------------------------------------------------------------------

function handleBookList(payload) {
    let books = getBooks();
    const page = payload.page || 1;
    const perPage = payload.perPage || 10;

    // 模糊搜索
    const keywords = payload.keywords || payload.search || "";
    if (keywords) {
        const kw = keywords.toLowerCase();
        books = books.filter(
            (b) =>
                b.name.toLowerCase().includes(kw) ||
                b.author.toLowerCase().includes(kw) ||
                b.isbn.toLowerCase().includes(kw)
        );
    }

    // 按 name 字段搜索（Amis CRUD 搜索栏）
    if (payload.name) {
        const kw = payload.name.toLowerCase();
        books = books.filter((b) => b.name.toLowerCase().includes(kw));
    }
    if (payload.author) {
        const kw = payload.author.toLowerCase();
        books = books.filter((b) => b.author.toLowerCase().includes(kw));
    }

    const total = books.length;
    const start = (page - 1) * perPage;
    const items = books.slice(start, start + perPage);

    return makeListResponse(items, total);
}

function handleBookItem(method, payload, url) {
    const books = getBooks();
    // 从 URL 中提取 item_id: /api/books/item/123
    const match = url.match(/\/item\/(\d+)/);
    const id = match ? parseInt(match[1]) : payload.id;

    if (method === "GET") {
        const book = books.find((b) => b.id === id);
        if (!book) return makeErrorResponse("图书不存在");
        return makeItemResponse(book);
    }

    if (method === "PUT") {
        const idx = books.findIndex((b) => b.id === id);
        if (idx === -1) return makeErrorResponse("图书不存在");
        books[idx] = { ...books[idx], ...payload, id: books[idx].id };
        books[idx].status = computeStatus(books[idx]);
        setBooks(books);
        return makeItemResponse(books[idx]);
    }

    if (method === "DELETE") {
        const idx = books.findIndex((b) => b.id === id);
        if (idx === -1) return makeErrorResponse("图书不存在");
        books.splice(idx, 1);
        setBooks(books);
        return makeItemResponse({ id });
    }

    return makeErrorResponse("不支持的请求方法");
}

function handleBookCreate(payload) {
    const books = getBooks();
    const newId = books.length > 0 ? Math.max(...books.map((b) => b.id)) + 1 : 1;
    const newBook = {
        id: newId,
        name: payload.name || "",
        author: payload.author || "",
        isbn: payload.isbn || "",
        publish_date: payload.publish_date || "",
        total_quantity: parseInt(payload.total_quantity) || 1,
        borrowed_quantity: parseInt(payload.borrowed_quantity) || 0,
        status: "在库",
    };
    newBook.status = computeStatus(newBook);
    books.push(newBook);
    setBooks(books);
    return makeItemResponse(newBook);
}

function handleBookUpdate(payload) {
    const books = getBooks();
    const id = payload.id;
    const idx = books.findIndex((b) => b.id === id);
    if (idx === -1) return makeErrorResponse("图书不存在");
    books[idx] = { ...books[idx], ...payload, id: books[idx].id };
    books[idx].status = computeStatus(books[idx]);
    setBooks(books);
    return makeItemResponse(books[idx]);
}

function handleBookDelete(payload, url) {
    const books = getBooks();
    const match = url.match(/\/delete\/(\d+)/) || url.match(/[?&]id=(\d+)/);
    // 兼容 Amis 通过 query 或 ids 传参
    let ids = [];
    if (match) ids = [parseInt(match[1])];
    if (payload.ids) ids = payload.ids.split(",").map(Number);
    if (payload.id) ids = [parseInt(payload.id)];

    if (ids.length === 0) return makeErrorResponse("缺少 ID 参数");

    const remaining = books.filter((b) => !ids.includes(b.id));
    setBooks(remaining);
    return makeItemResponse({ ids });
}

// ---------------------------------------------------------------------------
// 7. 借阅记录 CRUD 实现
// ---------------------------------------------------------------------------

function handleRecordList(payload) {
    let records = getRecords();
    const page = payload.page || 1;
    const perPage = payload.perPage || 10;

    // 模糊搜索
    const keywords = payload.keywords || payload.search || "";
    if (keywords) {
        const kw = keywords.toLowerCase();
        records = records.filter(
            (r) =>
                r.borrower_name.toLowerCase().includes(kw) ||
                (r.book_name && r.book_name.toLowerCase().includes(kw))
        );
    }

    // 按借阅人姓名搜索
    if (payload.borrower_name) {
        const kw = payload.borrower_name.toLowerCase();
        records = records.filter((r) => r.borrower_name.toLowerCase().includes(kw));
    }

    const total = records.length;
    const start = (page - 1) * perPage;
    const items = records.slice(start, start + perPage);

    return makeListResponse(items, total);
}

function handleRecordItem(method, payload, url) {
    const records = getRecords();
    const match = url.match(/\/item\/(\d+)/);
    const id = match ? parseInt(match[1]) : payload.id;

    if (method === "GET") {
        const record = records.find((r) => r.id === id);
        if (!record) return makeErrorResponse("记录不存在");
        return makeItemResponse(record);
    }

    if (method === "PUT") {
        const idx = records.findIndex((r) => r.id === id);
        if (idx === -1) return makeErrorResponse("记录不存在");
        records[idx] = { ...records[idx], ...payload, id: records[idx].id };
        // 同步 book_name
        const books = getBooks();
        const book = books.find((b) => b.id === records[idx].book_id);
        if (book) records[idx].book_name = book.name;
        setRecords(records);
        return makeItemResponse(records[idx]);
    }

    if (method === "DELETE") {
        const idx = records.findIndex((r) => r.id === id);
        if (idx === -1) return makeErrorResponse("记录不存在");
        records.splice(idx, 1);
        setRecords(records);
        return makeItemResponse({ id });
    }

    return makeErrorResponse("不支持的请求方法");
}

function handleRecordCreate(payload) {
    const records = getRecords();
    const books = getBooks();
    const newId = records.length > 0 ? Math.max(...records.map((r) => r.id)) + 1 : 1;
    const book = books.find((b) => b.id === parseInt(payload.book_id));
    const newRecord = {
        id: newId,
        book_id: parseInt(payload.book_id) || 1,
        borrower_name: payload.borrower_name || "",
        borrow_date: payload.borrow_date || new Date().toISOString().replace("T", " ").slice(0, 19),
        return_date: payload.return_date || null,
        book_name: book ? book.name : "未知图书",
    };
    records.push(newRecord);
    setRecords(records);
    return makeItemResponse(newRecord);
}

function handleRecordUpdate(payload) {
    const records = getRecords();
    const books = getBooks();
    const id = payload.id;
    const idx = records.findIndex((r) => r.id === id);
    if (idx === -1) return makeErrorResponse("记录不存在");
    records[idx] = { ...records[idx], ...payload, id: records[idx].id };
    const book = books.find((b) => b.id === records[idx].book_id);
    if (book) records[idx].book_name = book.name;
    setRecords(records);
    return makeItemResponse(records[idx]);
}

function handleRecordDelete(payload, url) {
    const records = getRecords();
    const match = url.match(/\/delete\/(\d+)/);
    let ids = [];
    if (match) ids = [parseInt(match[1])];
    if (payload.ids) ids = payload.ids.split(",").map(Number);
    if (payload.id) ids = [parseInt(payload.id)];

    if (ids.length === 0) return makeErrorResponse("缺少 ID 参数");

    const remaining = records.filter((r) => !ids.includes(r.id));
    setRecords(remaining);
    return makeItemResponse({ ids });
}

// ---------------------------------------------------------------------------
// 8. 仪表盘统计
// ---------------------------------------------------------------------------
function handleDashboard() {
    const books = getBooks();
    const records = getRecords();
    const totalBooks = books.length;
    const totalRecords = records.length;
    const inStock = books.filter((b) => b.status === "在库").length;
    const outOfStock = books.filter((b) => b.status === "已借罄").length;
    const activeBorrows = records.filter((r) => !r.return_date).length;

    return makeItemResponse({
        total_books: totalBooks,
        total_records: totalRecords,
        in_stock: inStock,
        out_of_stock: outOfStock,
        active_borrows: activeBorrows,
        returned: totalRecords - activeBorrows,
    });
}

// ---------------------------------------------------------------------------
// 9. 图书下拉选项（供借阅记录表单使用）
// ---------------------------------------------------------------------------
function handleBookOptions(payload) {
    const books = getBooks();
    const options = books.map((b) => ({
        label: `${b.name} (${b.author})`,
        value: b.id,
    }));
    return makeListResponse(options, options.length);
}

// ---------------------------------------------------------------------------
// 10. 辅助
// ---------------------------------------------------------------------------
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * 重置数据到初始种子（调试用）
 */
function resetToSeed() {
    localStorage.removeItem(STORAGE_KEY_BOOKS);
    localStorage.removeItem(STORAGE_KEY_RECORDS);
    getBooks();  // 触发重新初始化
    getRecords();
    console.log("[Mock API] 数据已重置为初始种子");
}
