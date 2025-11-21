const ora = require('ora');
const path = require('path');
const { GitClient } = require('./git');
const { GitStats } = require('./stats');
const { Printer } = require('./printer');
const { HtmlGenerator } = require('./htmlGenerator');

async function main(options) {
  const spinner = ora('正在初始化 Git 统计分析...').start();
  
  try {
    const repoPath = options.path ? path.resolve(options.path) : process.cwd();
    
    // 1. Initialize Git Client
    let gitClient;
    try {
      gitClient = new GitClient(repoPath);
    } catch (e) {
      spinner.fail(`错误: ${e.message}`);
      return;
    }

    // 2. Collect Data
    spinner.text = '正在分析提交历史...';
    const stats = new GitStats(gitClient);
    
    const success = stats.collect(options.since, options.until, options.branch);
    
    if (!success) {
      spinner.warn('未找到提交记录，请检查仓库路径或参数设置');
      return;
    }
    
    spinner.succeed(`分析完成! 共找到 ${stats.commits.length} 条提交记录`);

    // 3. Print Report
    const printer = new Printer();
    printer.printHeader();
    printer.printSummary(stats.getSummary());
    
    const topN = parseInt(options.top, 10) || 10;
    printer.printCommitRanking(stats.getRankingByCommits(), topN);
    printer.printLineRanking(stats.getRankingByLines(), topN);

    if (options.time) {
      // Print Hourly/Weekday Distribution
      printer.printTimeDistribution(stats.getTimeDistribution());
    }

    if (options.export) {
      spinner.start('正在导出数据...');
      stats.exportToJson(options.export);
      spinner.succeed(`数据已导出至 ${options.export}`);
    }

    if (options.html) {
        const htmlFile = options.html === true ? 'git_stats_report.html' : options.html;
        spinner.start('正在生成 HTML 报告...');
        const htmlGenerator = new HtmlGenerator(stats.getDataForHtml());
        htmlGenerator.generate(htmlFile);
        spinner.succeed(`HTML 报告已生成至 ${htmlFile}`);
    }

    printer.printFooter();

  } catch (error) {
    spinner.fail('发生未预期的错误');
    console.error(error);
    process.exit(1);
  }
}

module.exports = { main };
