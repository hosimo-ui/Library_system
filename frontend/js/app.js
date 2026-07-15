/**
 * 校园图书借阅管理系统 —— Amis 页面配置
 * ==========================================
 * 使用 Amis Page + Tabs 模式（避免 App 路由的兼容问题）
 * 三大标签页：
 *   1. 仪表盘 —— 统计卡片概览
 *   2. 图书管理 —— 带搜索/筛选的 CRUD 表格
 *   3. 借阅记录 —— 关联图书名称的 CRUD 表格
 */

// ---------------------------------------------------------------------------
// 1. 自定义请求 fetcher
// ---------------------------------------------------------------------------
function customFetcher(config) {
    var url = "";
    var options = { method: "GET", data: {} };

    if (typeof config === "string") {
        url = config;
    } else if (config && config.url) {
        url = config.url;
        options.method = config.method || "GET";
        options.data = config.data || {};
    }

    if (!url) {
        return Promise.resolve({ status: 422, msg: "无效请求", data: null });
    }
    return mockApiHandler(url, options);
}

// ---------------------------------------------------------------------------
// 2. 仪表盘内容
// ---------------------------------------------------------------------------
var DASHBOARD_BODY = [
    {
        type: "grid",
        columns: [
            {
                md: 4,
                body: [{
                    type: "card",
                    header: { title: "馆藏图书总数", subTitle: "Total Books" },
                    body: [{ type: "tpl", tpl: '<div style="font-size:48px;color:#1890ff;font-weight:bold;text-align:center;">${total_books}</div>' }],
                }],
            },
            {
                md: 4,
                body: [{
                    type: "card",
                    header: { title: "在库可借", subTitle: "In Stock" },
                    body: [{ type: "tpl", tpl: '<div style="font-size:48px;color:#52c41a;font-weight:bold;text-align:center;">${in_stock}</div>' }],
                }],
            },
            {
                md: 4,
                body: [{
                    type: "card",
                    header: { title: "已借罄", subTitle: "Out of Stock" },
                    body: [{ type: "tpl", tpl: '<div style="font-size:48px;color:#ff4d4f;font-weight:bold;text-align:center;">${out_of_stock}</div>' }],
                }],
            },
        ],
    },
    { type: "divider" },
    {
        type: "grid",
        columns: [
            {
                md: 6,
                body: [{
                    type: "card",
                    header: { title: "借阅总次数", subTitle: "Total Borrows" },
                    body: [{ type: "tpl", tpl: '<div style="font-size:48px;color:#1890ff;font-weight:bold;text-align:center;">${total_records}</div>' }],
                }],
            },
            {
                md: 6,
                body: [{
                    type: "card",
                    header: { title: "当前借出（未归还）", subTitle: "Active Borrows" },
                    body: [{ type: "tpl", tpl: '<div style="font-size:48px;color:#fa8c16;font-weight:bold;text-align:center;">${active_borrows}</div>' }],
                }],
            },
        ],
    },
    { type: "divider" },
    {
        type: "flex",
        justify: "center",
        items: [
            {
                type: "button",
                label: "切换到图书管理",
                level: "primary",
                size: "lg",
                icon: "fa fa-book",
                onEvent: {
                    click: {
                        actions: [{
                            actionType: "changeActiveKey",
                            componentId: "mainTabs",
                            args: { activeKey: "books" },
                        }],
                    },
                },
            },
            {
                type: "button",
                label: "切换到借阅记录",
                level: "primary",
                size: "lg",
                icon: "fa fa-exchange",
                className: "m-l-md",
                onEvent: {
                    click: {
                        actions: [{
                            actionType: "changeActiveKey",
                            componentId: "mainTabs",
                            args: { activeKey: "records" },
                        }],
                    },
                },
            },
            {
                type: "button",
                label: "重置演示数据",
                level: "default",
                size: "lg",
                icon: "fa fa-refresh",
                className: "m-l-md",
                onEvent: {
                    click: {
                        actions: [{
                            actionType: "custom",
                            script: function () { resetToSeed(); location.reload(); },
                        }],
                    },
                },
            },
        ],
    },
];

// ---------------------------------------------------------------------------
// 3. 图书管理内容
// ---------------------------------------------------------------------------
var BOOKS_BODY = {
    type: "crud",
    name: "bookCrud",
    api: {
        url: "/api/books/list",
        method: "post",
        data: {
            page: "${page}",
            perPage: "${perPage}",
            keywords: "${keywords}",
            name: "${name}",
            author: "${author}",
        },
        adaptor: function (payload) {
            if (payload && payload.data) {
                return { items: payload.data.items || [], total: payload.data.total || 0 };
            }
            return { items: [], total: 0 };
        },
    },
    deleteApi: { url: "/api/books/delete/${id}", method: "delete" },
    bulkDeleteApi: { url: "/api/books/delete", method: "delete", data: { ids: "${ids}" } },
    filter: {
        title: "",
        mode: "horizontal",
        body: [
            { type: "input-text", name: "name", label: "书名", placeholder: "输入书名模糊搜索", clearable: true, size: "md" },
            { type: "input-text", name: "author", label: "作者", placeholder: "输入作者模糊搜索", clearable: true, size: "md" },
            { type: "submit", label: "搜索", level: "primary" },
            { type: "reset", label: "重置" },
        ],
    },
    columns: [
        { name: "id", label: "ID", width: 60 },
        { name: "name", label: "书名", searchable: true },
        { name: "author", label: "作者", searchable: true },
        { name: "isbn", label: "ISBN" },
        { name: "publish_date", label: "出版日期", type: "date", format: "YYYY-MM-DD" },
        { name: "total_quantity", label: "总库存", width: 80 },
        { name: "borrowed_quantity", label: "已借出", width: 80 },
        {
            name: "status", label: "状态", width: 100,
            type: "mapping",
            map: {
                "在库": '<span class="tag tag-success">在库</span>',
                "已借罄": '<span class="tag tag-danger">已借罄</span>',
            },
        },
        {
            type: "operation", label: "操作", width: 180,
            buttons: [
                {
                    type: "button", label: "编辑", level: "link",
                    actionType: "dialog",
                    dialog: {
                        title: "编辑图书", size: "lg",
                        body: {
                            type: "form",
                            initApi: {
                                url: "/api/books/item/${id}", method: "get",
                                adaptor: function (p) { return (p && p.data) ? p.data : {}; },
                            },
                            api: { url: "/api/books/update", method: "put" },
                            body: [
                                { type: "hidden", name: "id" },
                                { type: "input-text", name: "name", label: "书名", required: true, maxLength: 100 },
                                { type: "input-text", name: "author", label: "作者", required: true },
                                { type: "input-text", name: "isbn", label: "ISBN", required: true },
                                { type: "input-date", name: "publish_date", label: "出版日期", format: "YYYY-MM-DD" },
                                { type: "input-number", name: "total_quantity", label: "总库存", min: 0, value: 1 },
                                { type: "input-number", name: "borrowed_quantity", label: "已借出数量", min: 0, value: 0 },
                            ],
                        },
                    },
                },
                {
                    type: "button", label: "删除", level: "link", className: "text-danger",
                    actionType: "ajax", confirmText: "确认删除该图书？",
                    api: { url: "/api/books/delete/${id}", method: "delete" },
                },
            ],
        },
    ],
    headerToolbar: [
        {
            type: "button", label: "新增图书", actionType: "dialog", level: "primary", icon: "fa fa-plus",
            dialog: {
                title: "新增图书", size: "lg",
                body: {
                    type: "form",
                    api: { url: "/api/books/create", method: "post" },
                    body: [
                        { type: "input-text", name: "name", label: "书名", required: true, maxLength: 100, placeholder: "请输入书名" },
                        { type: "input-text", name: "author", label: "作者", required: true, placeholder: "请输入作者" },
                        { type: "input-text", name: "isbn", label: "ISBN编号", required: true, placeholder: "请输入ISBN" },
                        { type: "input-date", name: "publish_date", label: "出版日期", format: "YYYY-MM-DD" },
                        { type: "input-number", name: "total_quantity", label: "总库存数量", min: 0, value: 1 },
                        { type: "input-number", name: "borrowed_quantity", label: "已借出数量", min: 0, value: 0 },
                    ],
                },
            },
        },
        "bulkActions",
        { type: "button", label: "刷新", level: "default", icon: "fa fa-refresh", actionType: "reload", target: "bookCrud" },
    ],
    perPage: 10,
};

// ---------------------------------------------------------------------------
// 4. 借阅记录管理内容
// ---------------------------------------------------------------------------
var RECORDS_BODY = {
    type: "crud",
    name: "recordCrud",
    api: {
        url: "/api/records/list",
        method: "post",
        data: {
            page: "${page}",
            perPage: "${perPage}",
            keywords: "${keywords}",
            borrower_name: "${borrower_name}",
        },
        adaptor: function (payload) {
            if (payload && payload.data) {
                return { items: payload.data.items || [], total: payload.data.total || 0 };
            }
            return { items: [], total: 0 };
        },
    },
    deleteApi: { url: "/api/records/delete/${id}", method: "delete" },
    bulkDeleteApi: { url: "/api/records/delete", method: "delete", data: { ids: "${ids}" } },
    filter: {
        title: "",
        mode: "horizontal",
        body: [
            { type: "input-text", name: "borrower_name", label: "借阅人", placeholder: "输入借阅人姓名搜索", clearable: true, size: "md" },
            { type: "submit", label: "搜索", level: "primary" },
            { type: "reset", label: "重置" },
        ],
    },
    columns: [
        { name: "id", label: "ID", width: 60 },
        { name: "book_name", label: "图书名称" },
        { name: "book_id", label: "图书ID", width: 80 },
        { name: "borrower_name", label: "借阅人" },
        { name: "borrow_date", label: "借出时间", type: "datetime", format: "YYYY-MM-DD HH:mm:ss" },
        { name: "return_date", label: "归还时间", type: "datetime", format: "YYYY-MM-DD HH:mm:ss" },
        {
            name: "return_date", label: "状态", width: 100,
            type: "tpl",
            tpl: '${IF(return_date, "<span class=\\\'tag tag-success\\\'>已归还</span>", "<span class=\\\'tag tag-warning\\\'>借出中</span>")}',
        },
        {
            type: "operation", label: "操作", width: 180,
            buttons: [
                {
                    type: "button", label: "编辑", level: "link",
                    actionType: "dialog",
                    dialog: {
                        title: "编辑借阅记录", size: "lg",
                        body: {
                            type: "form",
                            initApi: {
                                url: "/api/records/item/${id}", method: "get",
                                adaptor: function (p) { return (p && p.data) ? p.data : {}; },
                            },
                            api: { url: "/api/records/update", method: "put" },
                            body: [
                                { type: "hidden", name: "id" },
                                {
                                    type: "select", name: "book_id", label: "图书", required: true,
                                    source: {
                                        url: "/api/book-options", method: "get",
                                        adaptor: function (p) {
                                            var opts = (p && p.data && p.data.items) ? p.data.items : [];
                                            return { options: opts };
                                        },
                                    },
                                },
                                { type: "input-text", name: "borrower_name", label: "借阅人", required: true },
                                { type: "input-datetime", name: "borrow_date", label: "借出时间", format: "YYYY-MM-DD HH:mm:ss" },
                                { type: "input-datetime", name: "return_date", label: "归还时间", format: "YYYY-MM-DD HH:mm:ss", clearable: true },
                            ],
                        },
                    },
                },
                {
                    type: "button", label: "删除", level: "link", className: "text-danger",
                    actionType: "ajax", confirmText: "确认删除该借阅记录？",
                    api: { url: "/api/records/delete/${id}", method: "delete" },
                },
            ],
        },
    ],
    headerToolbar: [
        {
            type: "button", label: "新增借阅记录", actionType: "dialog", level: "primary", icon: "fa fa-plus",
            dialog: {
                title: "新增借阅记录", size: "lg",
                body: {
                    type: "form",
                    api: { url: "/api/records/create", method: "post" },
                    body: [
                        {
                            type: "select", name: "book_id", label: "选择图书", required: true,
                            placeholder: "请选择要借阅的图书",
                            source: {
                                url: "/api/book-options", method: "get",
                                adaptor: function (p) {
                                    var opts = (p && p.data && p.data.items) ? p.data.items : [];
                                    return { options: opts };
                                },
                            },
                        },
                        { type: "input-text", name: "borrower_name", label: "借阅人姓名", required: true, placeholder: "请输入借阅人姓名" },
                        { type: "input-datetime", name: "borrow_date", label: "借出时间", format: "YYYY-MM-DD HH:mm:ss" },
                        { type: "input-datetime", name: "return_date", label: "归还时间", format: "YYYY-MM-DD HH:mm:ss", clearable: true, desc: "留空表示尚未归还" },
                    ],
                },
            },
        },
        "bulkActions",
        { type: "button", label: "刷新", level: "default", icon: "fa fa-refresh", actionType: "reload", target: "recordCrud" },
    ],
    perPage: 10,
};

// ---------------------------------------------------------------------------
// 5. 组装页面 Schema（使用 Page + Tabs，避开 App 路由问题）
// ---------------------------------------------------------------------------
var PAGE_SCHEMA = {
    type: "page",
    title: "校园图书借阅管理系统",
    subTitle: "科技蓝主题 · 管理后台",
    // 页面顶部工具栏
    toolbar: [
        {
            type: "button",
            label: "重置演示数据",
            level: "default",
            icon: "fa fa-refresh",
            onEvent: {
                click: {
                    actions: [{
                        actionType: "custom",
                        script: function () { resetToSeed(); location.reload(); },
                    }],
                },
            },
        },
    ],
    // 使用 Tabs 组织三个功能模块
    body: [
        {
            type: "tabs",
            id: "mainTabs",
            tabsMode: "line",
            tabs: [
                {
                    title: "仪表盘",
                    icon: "fa fa-dashboard",
                    body: DASHBOARD_BODY,
                    // 仪表盘数据
                    initApi: {
                        url: "/api/dashboard",
                        method: "get",
                        adaptor: function (p) { return (p && p.data) ? p.data : {}; },
                    },
                },
                {
                    title: "图书管理",
                    icon: "fa fa-book",
                    body: BOOKS_BODY,
                },
                {
                    title: "借阅记录",
                    icon: "fa fa-exchange",
                    body: RECORDS_BODY,
                },
            ],
        },
    ],
};

// ---------------------------------------------------------------------------
// 6. 启动 Amis
// ---------------------------------------------------------------------------
function bootAmis() {
    var container = document.getElementById("amis-app");
    if (!container) return;

    // 诊断：枚举 amis 对象上所有可用的函数
    var diag = [];
    diag.push("window.amis typeof: " + typeof amis);
    var renderFn = null;

    if (typeof amis !== "undefined") {
        // 尝试找到可用的渲染函数（不同 SDK 版本函数名不同）
        var candidateFns = ["embed", "render", "amisRender", "amisEmbed", "renderAmis", "app"];
        for (var i = 0; i < candidateFns.length; i++) {
            var fn = candidateFns[i];
            diag.push("amis." + fn + " typeof: " + typeof amis[fn]);
            if (typeof amis[fn] === "function" && !renderFn) {
                renderFn = amis[fn];
            }
        }
        // 如果上面都没找到，枚举所有 key 找可能的函数
        if (!renderFn) {
            var keys = Object.keys(amis).filter(function(k) {
                return typeof amis[k] === "function";
            });
            diag.push("All function keys on amis: " + keys.join(", "));
            if (keys.length > 0) {
                renderFn = amis[keys[0]];
            }
        }
        diag.push("amis version: " + (amis.version || "unknown"));
    }

    if (!renderFn) {
        container.innerHTML =
            '<div style="padding:60px;text-align:center;">' +
            '<h3 style="color:#ff4d4f;">Amis SDK 渲染函数未找到</h3>' +
            '<pre style="text-align:left;max-width:600px;margin:20px auto;background:#fff;padding:15px;">' +
            diag.join("\n") +
            "</pre>" +
            '<p style="color:#666;">请将以上诊断信息截图反馈</p>' +
            "</div>";
        hideLoading();
        return;
    }

    try {
        // 使用探测到的渲染函数（embed/render/amisRender 等）
        var amisInstance = renderFn(
            container,      // 挂载点
            PAGE_SCHEMA,    // 页面 Schema
            {},             // props（初始数据）
            {
                theme: "cxd",
                fetcher: customFetcher,
                locale: "zh_CN",
            }
        );
        console.log("[Amis] 系统启动成功", diag.join("; "));
    } catch (e) {
        console.error("[Amis] 异常:", e);
        container.innerHTML =
            '<div style="padding:60px;text-align:center;">' +
            '<h3 style="color:#ff4d4f;">Amis 初始化异常</h3>' +
            '<div style="max-width:700px;margin:20px auto;text-align:left;background:#fff;padding:15px;border-radius:4px;font-family:monospace;font-size:13px;">' +
            '<p><b>诊断信息：</b></p>' +
            '<pre style="white-space:pre-wrap;color:#666;">' + diag.join("\n") + '</pre>' +
            '<p><b>错误信息：</b></p>' +
            '<pre style="white-space:pre-wrap;color:#ff4d4f;">' + (e && e.message ? e.message : String(e)) + '</pre>' +
            '<p><b>错误堆栈：</b></p>' +
            '<pre style="white-space:pre-wrap;color:#999;font-size:11px;">' + (e && e.stack ? e.stack : "无") + '</pre>' +
            "</div>" +
            "</div>";
        hideLoading();
    }
}

function hideLoading() {
    var loading = document.getElementById("app-loading");
    if (!loading) return;
    loading.classList.add("hidden");
    setTimeout(function () {
        if (loading.parentNode) loading.parentNode.removeChild(loading);
    }, 600);
}

// 等待 amis SDK 就绪后启动
window.addEventListener("DOMContentLoaded", function () {
    // 快速检测：amis 对象已存在且有可用函数
    function hasRenderFn() {
        if (typeof amis === "undefined") return false;
        var fns = ["embed", "render", "amisRender", "amisEmbed", "renderAmis", "app"];
        for (var i = 0; i < fns.length; i++) {
            if (typeof amis[fns[i]] === "function") return true;
        }
        return false;
    }

    if (hasRenderFn()) {
        bootAmis();
        return;
    }

    // SDK 未就绪，轮询等待（最多 8 秒）
    var attempts = 0;
    var maxAttempts = 40;
    var interval = setInterval(function () {
        attempts++;
        if (hasRenderFn()) {
            clearInterval(interval);
            bootAmis();
        } else if (attempts >= maxAttempts) {
            clearInterval(interval);
            var container = document.getElementById("amis-app");
            if (container) {
                container.innerHTML =
                    '<div style="padding:60px;text-align:center;">' +
                    '<h3 style="color:#ff4d4f;">Amis SDK 加载超时</h3>' +
                    '<p style="color:#999;">CDN 脚本加载失败：</p>' +
                    '<code style="color:#666;">https://unpkg.com/amis@6.3.0/sdk/sdk.js</code>' +
                    '<p style="color:#666;margin-top:16px;">请检查：网络连接 / CDN 可达性 / 浏览器跨域设置</p>' +
                    '<p style="color:#666;">如在中国大陆，<a href="#" onclick="location.reload()">刷新重试</a></p>' +
                    "</div>";
            }
            hideLoading();
        }
    }, 200);
});
