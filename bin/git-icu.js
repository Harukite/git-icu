#!/usr/bin/env node

const { program } = require('commander');
const { main } = require('../src/index');
const packageJson = require('../package.json');

program
  .name('git-icu')
  .description('Git 仓库统计分析工具')
  .version(packageJson.version)
  .option('-p, --path <path>', 'Git 仓库路径', '.')
  .option('--since <date>', '起始日期 (格式: YYYY-MM-DD)')
  .option('--until <date>', '结束日期 (格式: YYYY-MM-DD)')
  .option('--branch <branch>', '指定分支 (默认: 所有分支)')
  .option('--top <number>', '显示排行榜前 N 名', '10')
  .option('--export <file>', '导出统计数据到 JSON 文件')
  .option('--html [file]', '生成 HTML 报告文件 (默认: git_stats_report.html)')
  .option('--no-time', '不显示时间分布统计')
  .parse(process.argv);

const options = program.opts();

main(options).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
