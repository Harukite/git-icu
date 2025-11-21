# git-icu

> 一个强大的 Git 仓库统计分析工具，帮助你深入了解代码库的提交历史和团队贡献

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen)](https://nodejs.org/)

## ✨ 特性

- 📊 **全面的统计分析** - 提供提交数、代码行数、文件变更等多维度统计
- 🏆 **排行榜** - 按提交次数和代码变更量对贡献者进行排名
- ⏰ **时间分布分析** - 展示每小时和每周的提交活动热力图
- 📈 **可视化报告** - 生成精美的 HTML 交互式报告（基于 Chart.js）
- 🎨 **美观的命令行输出** - 使用彩色输出和 ASCII 图表
- 💾 **数据导出** - 支持导出统计数据为 JSON 格式
- 🔍 **灵活筛选** - 按日期范围、分支等条件过滤统计数据

## 📦 安装

### 前置要求

- Node.js >= 14.0.0
- Git（已安装并可在命令行中使用）

### 本地安装

```bash
# 克隆仓库
git clone https://github.com/Harukite/git-icu.git
cd git-icu

# 安装依赖
npm install

# 链接到全局（可选）
npm link
```

## 🚀 使用方法

### 基础使用

在任意 Git 仓库目录下运行：

```bash
# 分析当前目录
git-icu

# 或使用 npm script
npm start
```

### 命令行选项

```bash
git-icu [options]
```

#### 可用选项

| 选项 | 说明 | 默认值 |
|------|------|--------|
| `-V, --version` | 显示版本号 | - |
| `-p, --path <path>` | 指定 Git 仓库路径 | `.` (当前目录) |
| `--since <date>` | 起始日期（格式：YYYY-MM-DD） | - |
| `--until <date>` | 结束日期（格式：YYYY-MM-DD） | - |
| `--branch <branch>` | 指定分支 | 所有分支 |
| `--top <number>` | 显示排行榜前 N 名 | `10` |
| `--export <file>` | 导出统计数据到 JSON 文件 | - |
| `--html [file]` | 生成 HTML 报告文件 | `git_stats_report.html` |
| `--no-time` | 不显示时间分布统计 | - |
| `-h, --help` | 显示帮助信息 | - |

### 使用示例

#### 1. 分析指定路径的仓库

```bash
git-icu --path /path/to/your/repo
```

#### 2. 分析特定日期范围

```bash
git-icu --since 2024-01-01 --until 2024-12-31
```

#### 3. 分析特定分支

```bash
git-icu --branch main
```

#### 4. 生成 HTML 报告

```bash
git-icu --html report.html
```

#### 5. 导出 JSON 数据

```bash
git-icu --export stats.json
```

#### 6. 显示前 5 名贡献者

```bash
git-icu --top 5
```

#### 7. 组合使用多个选项

```bash
git-icu --path ~/projects/myapp --since 2024-01-01 --branch develop --top 10 --html report.html --export data.json
```

## 📊 输出说明

### 命令行输出

工具会在命令行中输出以下信息：

1. **总体统计**
   - 总提交数
   - 参与人数
   - 新增/删除代码行数
   - 净变化量
   - 时间范围

2. **提交次数排行榜**
   - 显示各贡献者的提交数量
   - 新增和删除的代码行数
   - 修改的文件数量

3. **代码变更量排行榜**
   - 按总代码变更量排序
   - 显示新增和删除的详细数据

4. **提交时间分布**
   - 按小时统计的提交活动
   - 按星期统计的提交活动
   - 彩色热力图可视化

### HTML 报告

使用 `--html` 选项生成的报告包含：

- 📈 **交互式图表** - 基于 Chart.js 的动态可视化
- 🎨 **现代化设计** - 暗色主题，响应式布局
- 📊 **多维度分析**：
  - 贡献者提交排名柱状图
  - 代码变更分布图
  - 小时活动趋势线图
  - 星期活动柱状图
  - 贡献者雷达图（多维度对比）

### JSON 导出格式

导出的 JSON 文件包含：

```json
{
  "summary": {
    "totalCommits": 150,
    "totalAuthors": 5,
    "totalAdditions": 12000,
    "totalDeletions": 3000
  },
  "time_distribution": {
    "by_hour": [/* 24 小时的统计 */],
    "by_weekday": [/* 7 天的统计 */]
  },
  "authors": {
    "Name <email>": {
      "commits": 50,
      "additions": 5000,
      "deletions": 1000,
      "filesChanged": 120,
      "firstCommit": "2024-01-01 10:00:00",
      "lastCommit": "2024-12-01 15:30:00"
    }
  }
}
```

## 🏗️ 项目结构

```
git-icu/
├── bin/
│   └── git-icu.js          # CLI 入口文件
├── src/
│   ├── index.js            # 主程序逻辑
│   ├── git.js              # Git 命令封装
│   ├── stats.js            # 统计数据处理
│   ├── printer.js          # 命令行输出格式化
│   └── htmlGenerator.js    # HTML 报告生成
├── package.json            # 项目配置
└── README.md               # 项目文档
```

## 🛠️ 技术栈

- **Node.js** - 运行环境
- **Commander.js** - 命令行参数解析
- **Chalk** - 彩色终端输出
- **dayjs** - 日期处理
- **asciichart** - ASCII 图表生成
- **ora** - 优雅的终端加载动画
- **Chart.js** - HTML 报告图表可视化

## 📝 核心模块

### GitClient

负责执行 Git 命令并获取提交历史数据。

```javascript
const { GitClient } = require('./src/git');
const client = new GitClient('/path/to/repo');
const log = client.getLog(since, until, branch);
```

### GitStats

处理和分析 Git 统计数据。

```javascript
const { GitStats } = require('./src/stats');
const stats = new GitStats(gitClient);
stats.collect(since, until, branch);
const summary = stats.getSummary();
```

### Printer

格式化命令行输出，支持彩色显示和热力图。

```javascript
const { Printer } = require('./src/printer');
const printer = new Printer();
printer.printSummary(summary);
```

### HtmlGenerator

生成交互式 HTML 报告。

```javascript
const { HtmlGenerator } = require('./src/htmlGenerator');
const generator = new HtmlGenerator(statsData);
generator.generate('report.html');
```

## 🤝 贡献指南

欢迎贡献代码、报告问题或提出建议！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 🙏 致谢

感谢以下开源项目：

- [commander.js](https://github.com/tj/commander.js)
- [chalk](https://github.com/chalk/chalk)
- [Chart.js](https://www.chartjs.org/)
- [dayjs](https://day.js.org/)

## 📧 联系方式

如有问题或建议，请通过以下方式联系：

- 提交 [Issue](https://github.com/Harukite/git-icu/issues)
- Pull Request

---

⭐ 如果这个项目对你有帮助，请给它一个星标！