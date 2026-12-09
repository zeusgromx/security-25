# 🛡️ security-25

**应用是 AI 智能体写的。上线之前，先把它变安全。**

`security-25` 是一个面向 AI 编程智能体（Claude Code，以及任何能读取 markdown 指令的智能体）的
skill：它会**对你的项目执行 25 项安全审计，修复发现的问题，测试修复结果并生成报告**，
每一项检查都会根据你的技术栈进行调整。

> 专为 vibe coding 应用、个人项目和 MVP 打造：那些带着 `CORS: *`、硬编码的 API 密钥
> 和任何人都能打开的管理后台就上线的项目。

[English](README.md) · [Türkçe](README.tr.md) · [Español](README.es.md) · **简体中文** · [Português](README.pt-BR.md)

![security-25 在演示应用中发现并修复漏洞](assets/demo.gif)

---

## 它做什么

```
你：    "上线前帮我把应用的安全做好"
智能体：1. 探索 → 技术栈、路由、认证、文件上传、支付
        2. 审计 → 25 项检查（大型项目中并行使用子智能体）
        3. 验证 → 在代码中确认每个发现，排除误报
        4. 修复 → 用最小的改动堵住每个漏洞
        5. 测试 → 编写安全测试 + 向运行中的服务器发送真实请求
        6. 报告 → SECURITY-REPORT.md：✅ 已具备 / 🔧 已修复 / ⚠️ 需手动处理
```

未经你的同意，它**绝不会**提交代码、部署、吊销密钥或改写 git 历史，也绝不会输出 `.env`
中的值。它会用你的语言回答并撰写报告。

## 25 项检查

| # | 检查项 | # | 检查项 |
|---|-------|---|-------|
| 1 | 强身份认证（2FA、防账号枚举） | 14 | 安全响应头（CSP、HSTS…） |
| 2 | API 密钥不出现在代码和客户端 | 15 | 安全的会话 Cookie |
| 3 | 数据库加固（最小权限、RLS） | 16 | CSRF 防护 |
| 4 | 强制 HTTPS | 17 | 有时效、一次性的密码重置 |
| 5 | 密码哈希（bcrypt/argon2） | 18 | 上传文件类型和大小限制 |
| 6 | 服务端校验 | 19 | 价格和支付在服务端校验 |
| 7 | XSS 防护 | 20 | 生产环境关闭调试 |
| 8 | 记录可疑行为 | 21 | 更新有漏洞的依赖 |
| 9 | 管理路由与 IDOR | 22 | 删除未使用的包 |
| 10 | 参数化查询（无 SQL 注入） | 23 | 暴露的文件（`.env`、`.git`、备份） |
| 11 | 环境变量 | 24 | git 历史中的密钥 |
| 12 | 请求频率限制 | 25 | 吊销并轮换泄露的密钥 |
| 13 | 限制 CORS | | |

每项检查的详细说明：[`SKILL.md`](plugins/security-25/skills/security-25/SKILL.md)。

支持 Next.js、Supabase、Firebase、Node/Express、Laravel、Django、Rails、Go 等。

## 安装

### Claude Code（插件）

```
/plugin marketplace add zeusgromx/security-25
/plugin install security-25@security-25
```

### Claude Code（手动）

```bash
git clone https://github.com/zeusgromx/security-25
cp -r security-25/plugins/security-25/skills/security-25 ~/.claude/skills/
```

### 其他智能体（Cursor、Codex、Copilot、Gemini CLI…）

这个 skill 就是普通的 markdown。让你的智能体读取
[`SKILL.md`](plugins/security-25/skills/security-25/SKILL.md)，或把它粘贴到规则文件 /
`AGENTS.md` 中，然后让它执行审计。

## 使用

打开你的项目，然后说：

- "上线前帮我把应用的安全做好"
- "执行 25 项安全审计"
- "这个项目可以安全部署吗？"

## GitHub Action：审计每个 Pull Request

在每个 PR 上以**只读**模式运行该 skill，并把发现以 PR 评论的形式发布。它在 CI 中永远不会修改你的代码。

```yaml
# .github/workflows/security-25.yml
name: security-25
on:
  pull_request:
    types: [opened, synchronize, ready_for_review, reopened]
jobs:
  audit:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      pull-requests: write
      id-token: write
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      - uses: zeusgromx/security-25@v0
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
          language: 简体中文
```

它基于 [`anthropics/claude-code-action`](https://github.com/anthropics/claude-code-action)，
因此仓库还需要安装 Claude GitHub App。完整示例：
[`examples/github-action/`](examples/github-action/security-25.yml)。

## 在有漏洞的演示应用上试试

| 演示 | 技术栈 | 预埋漏洞 |
|------|-------|---------|
| [`demo/`](demo) | Node + Express + SQLite | 18 个（[列表](demo/EXPECTED-FINDINGS.md)） |
| [`demo-nextjs-supabase/`](demo-nextjs-supabase) | Next.js 16 + Supabase | 17 个：浏览器中的 service-role 密钥、未开启 RLS、自行提升为 `is_admin`、未保护的 server action…（[列表](demo-nextjs-supabase/EXPECTED-FINDINGS.md)） |

审计后的 Express 演示见 [`examples/demo-hardened/`](examples/demo-hardened)：20 处修复、
13 个安全测试和一份 [`SECURITY-REPORT.md`](examples/demo-hardened/SECURITY-REPORT.md)。

⚠️ 切勿部署这些演示应用。

## 免责声明

这个 skill 能让 AI 智能体检查得更彻底，但不能替代专业的渗透测试。请审查它做出的每一处修改。

## 参与贡献

欢迎新的检查项、针对特定技术栈的提示、翻译以及其他技术栈的演示应用：见
[CONTRIBUTING.md](CONTRIBUTING.md)。

## 许可证

[MIT](LICENSE)。如果它帮到了你，点个 ⭐ 能让更多人发现它。
