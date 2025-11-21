const chalk = require('chalk');
const asciichart = require('asciichart');

class Printer {
  constructor() {
    this.width = 80;
    this.blocks = ' ▂▃▄▅▆▇█';
  }

  _getVisualWidth(str) {
    let width = 0;
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      // Check for CJK characters and other wide characters
      if (
        (code >= 0x1100 && code <= 0x115F) ||
        (code >= 0x2329 && code <= 0x232A) ||
        (code >= 0x2E80 && code <= 0x303E) ||
        (code >= 0x3040 && code <= 0xA4CF) ||
        (code >= 0xAC00 && code <= 0xD7A3) ||
        (code >= 0xF900 && code <= 0xFAFF) ||
        (code >= 0xFE10 && code <= 0xFE19) ||
        (code >= 0xFE30 && code <= 0xFE6F) ||
        (code >= 0xFF00 && code <= 0xFF60) ||
        (code >= 0xFFE0 && code <= 0xFFE6)
      ) {
        width += 2;
      } else {
        width += 1;
      }
    }
    return width;
  }

  _pad(str, length) {
    const visualWidth = this._getVisualWidth(str);
    const diff = length - visualWidth;
    if (diff <= 0) return str;
    return str + ' '.repeat(diff);
  }

  _padLeft(str, length) {
    const visualWidth = this._getVisualWidth(str);
    const diff = length - visualWidth;
    if (diff <= 0) return str;
    return ' '.repeat(diff) + str;
  }

  _truncate(str, maxWidth) {
    let width = 0;
    let result = '';
    for (let i = 0; i < str.length; i++) {
      const char = str[i];
      const code = char.charCodeAt(0);
      const charWidth = (
        (code >= 0x1100 && code <= 0x115F) ||
        (code >= 0x2329 && code <= 0x232A) ||
        (code >= 0x2E80 && code <= 0x303E) ||
        (code >= 0x3040 && code <= 0xA4CF) ||
        (code >= 0xAC00 && code <= 0xD7A3) ||
        (code >= 0xF900 && code <= 0xFAFF) ||
        (code >= 0xFE10 && code <= 0xFE19) ||
        (code >= 0xFE30 && code <= 0xFE6F) ||
        (code >= 0xFF00 && code <= 0xFF60) ||
        (code >= 0xFFE0 && code <= 0xFFE6)
      ) ? 2 : 1;
      
      if (width + charWidth > maxWidth) {
        break;
      }
      width += charWidth;
      result += char;
    }
    return result;
  }

  _getBar(value, max, width = 40) {
    if (max === 0) return '';
    const len = Math.round((value / max) * width);
    return '█'.repeat(len);
  }

  _getGradientBar(value, max, width = 40) {
    if (max === 0) return '';
    const len = Math.round((value / max) * width);
    // Gradient colors using chalk
    // Simple implementation: chunk bar into colors
    const bar = '█'.repeat(len);
    if (len < 10) return chalk.cyan(bar);
    if (len < 20) return chalk.blue(bar);
    if (len < 30) return chalk.magenta(bar);
    return chalk.red(bar);
  }

  printHeader() {
    console.log('\n' + chalk.gray('='.repeat(this.width)));
    console.log(chalk.bold.blue(' 📈 Git 仓库统计报告 '));
    console.log(chalk.gray('='.repeat(this.width)));
  }

  printSummary(summary) {
    console.log(chalk.bold('\n📊 总体统计:'));
    console.log(chalk.gray('-'.repeat(this.width)));
    
    // Define columns
    const headers = ['总提交数', '参与人数', '新增代码', '删除代码', '净变化', '时间范围'];
    
    // Calculate values
    const vCommits = summary.totalCommits.toLocaleString();
    const vAuthors = summary.totalAuthors.toLocaleString();
    const vAdds = '+' + summary.totalAdditions.toLocaleString();
    const vDels = '-' + summary.totalDeletions.toLocaleString();
    
    const netSign = summary.netChange >= 0 ? '+' : '';
    const vNet = `${netSign}${summary.netChange.toLocaleString()}`;
    const vTime = summary.timeRange || 'N/A';

    // Use right alignment (padLeft) for numbers to match Ranking table
    // Commits(10), Authors(10), Adds(12), Dels(12), Net(12), Time(Remaining, left align)
    const wCommits = 10;
    const wAuthors = 10;
    const wAdd = 12;
    const wDel = 12;
    const wNet = 12;
    
    // Headers
    // Note: Ranking table uses right alignment for numeric columns headers too
    const hRow = 
        this._padLeft('总提交数', wCommits) + 
        this._padLeft('参与人数', wAuthors) + 
        this._padLeft('新增代码', wAdd) + 
        this._padLeft('删除代码', wDel) + 
        this._padLeft('净变化', wNet) + 
        '   ' + '时间范围'; // Add some spacing before Time
        
    // Add indentation to match body
    console.log(chalk.bold(`   ${hRow}`));

    const netColor = summary.netChange >= 0 ? chalk.green : chalk.red;

    const dRow = 
        chalk.cyan(this._padLeft(vCommits, wCommits)) +
        chalk.cyan(this._padLeft(vAuthors, wAuthors)) +
        chalk.green(this._padLeft(vAdds, wAdd)) +
        chalk.red(this._padLeft(vDels, wDel)) +
        netColor(this._padLeft(vNet, wNet)) +
        '   ' + chalk.white(vTime);

    console.log(`   ${dRow}`);
  }

  printTrend(trendData) {
      if (trendData.counts.length < 2) return;

      console.log(chalk.bold('\n📈 每日提交趋势:'));
      console.log(chalk.gray('-'.repeat(this.width)));
      
      // Sample data if too many points to fit in width (approx 80 chars wide)
      let counts = trendData.counts;
      const padding = 10; // axis labels
      const maxPoints = this.width - padding;
      
      if (counts.length > maxPoints) {
          // Simple sampling: take every Nth element
          const step = Math.ceil(counts.length / maxPoints);
          counts = counts.filter((_, i) => i % step === 0);
      }

      const chart = asciichart.plot(counts, { 
          height: 10,
          colors: [asciichart.blue]
      });
      
      console.log(chart);
      
      // Legend
      const start = trendData.dates[0];
      const end = trendData.dates[trendData.dates.length-1];
      const space = ' '.repeat(Math.max(0, this.width - start.length - end.length - 20));
      console.log(`   ${chalk.gray(start)} ${space} ${chalk.gray(end)}`);
  }

  printCommitRanking(ranking, topN) {
    console.log(chalk.bold(`\n🏆 提交次数排行榜 (Top ${topN}):`));
    console.log(chalk.gray('-'.repeat(this.width)));

    // Header
    // Use specific widths: Rank(5) Author(22) Commits(10) Add(12) Del(12) Files(8)
    // Data row prefix is: " " + pad(medal, 3) + " " = 5 chars width
    const padding = ' '.repeat(5);
    const hAuthor = this._pad('作者', 22);
    const hCommits = this._padLeft('提交', 10);
    const hAdd = this._padLeft('新增', 12);
    const hDel = this._padLeft('删除', 12);
    const hFiles = this._padLeft('文件', 8);
    
    console.log(chalk.bold(`${padding}${hAuthor}${hCommits}${hAdd}${hDel}${hFiles}`));

    ranking.slice(0, topN).forEach((entry, index) => {
      const [author, stats] = entry;
      const rank = index + 1;
      let medal = `${rank}.`;
      let rankColor = chalk.white;
      
      if (rank === 1) { medal = '🥇'; rankColor = chalk.yellow; }
      else if (rank === 2) { medal = '🥈'; rankColor = chalk.gray; }
      else if (rank === 3) { medal = '🥉'; rankColor = chalk.hex('#CD7F32'); }

      // Clean author name (remove email if present to save space, though input usually has it)
      // Truncate to visual width 20
      const cleanName = author.split('<')[0].trim();
      const authorName = this._pad(this._truncate(cleanName, 20), 22);

      console.log(
        ` ${this._pad(medal, 3)} ` +
        `${rankColor(authorName)}` +
        `${chalk.cyan(this._padLeft(stats.commits.toString(), 10))}` +
        `${chalk.green(this._padLeft('+' + stats.additions, 12))}` +
        `${chalk.red(this._padLeft('-' + stats.deletions, 12))}` +
        `${this._padLeft(stats.filesChanged.toString(), 8)}`
      );
    });
  }

  printLineRanking(ranking, topN) {
    console.log(chalk.bold(`\n📝 代码变更量排行榜 (Top ${topN}):`));
    console.log(chalk.gray('-'.repeat(this.width)));

    const padding = ' '.repeat(5);
    const hAuthor = this._pad('作者', 22);
    const hTotal = this._padLeft('总变更', 12);
    const hAdd = this._padLeft('新增', 12);
    const hDel = this._padLeft('删除', 12);

    console.log(chalk.bold(`${padding}${hAuthor}${hTotal}${hAdd}${hDel}`));

    ranking.slice(0, topN).forEach((entry, index) => {
      const [author, stats] = entry;
      const rank = index + 1;
      let medal = `${rank}.`;
      let rankColor = chalk.white;

      if (rank === 1) { medal = '🥇'; rankColor = chalk.yellow; }
      else if (rank === 2) { medal = '🥈'; rankColor = chalk.gray; }
      else if (rank === 3) { medal = '🥉'; rankColor = chalk.hex('#CD7F32'); }

      const cleanName = author.split('<')[0].trim();
      const authorName = this._pad(this._truncate(cleanName, 20), 22);
      const totalLines = stats.additions + stats.deletions;

      console.log(
        ` ${this._pad(medal, 3)} ` +
        `${rankColor(authorName)}` +
        `${chalk.blue(this._padLeft(totalLines.toString(), 12))}` +
        `${chalk.green(this._padLeft('+' + stats.additions, 12))}` +
        `${chalk.red(this._padLeft('-' + stats.deletions, 12))}`
      );
    });
  }

  printTimeDistribution(dist) {
    console.log(chalk.bold('\n⏰ 提交时间分布 (热力图):'));
    console.log(chalk.gray('-'.repeat(this.width)));
    
    // 2D Heatmap: Y = Hour, X = Weekday
    // Compact Mode: 2 hours per row using '▀' or '▄'
    
    let maxVal = 0;
    for(let d=0; d<7; d++) {
        for(let h=0; h<24; h++) {
            if (dist.distribution[d][h] > maxVal) maxVal = dist.distribution[d][h];
        }
    }
    
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const dayIndices = [1, 2, 3, 4, 5, 6, 0];
    
    // Header Row
    // Y-axis label width ~ 6 chars ("00:00 ")
    // X-axis: " Mon " (5 chars)
    const padding = '      '; 
    let header = padding;
    dayIndices.forEach((dIdx, i) => {
        header += ` ${days[i]} `;
    });
    console.log(chalk.whiteBright(header));
    
    const getColor = (val) => {
        if (val === 0) return null;
        const ratio = val / (maxVal || 1);
        if (ratio < 0.25) return chalk.blueBright;
        if (ratio < 0.5) return chalk.greenBright;
        if (ratio < 0.75) return chalk.yellowBright;
        return chalk.redBright;
    };

    const getBgColorMethod = (val) => {
        if (val === 0) return null;
        const ratio = val / (maxVal || 1);
        if (ratio < 0.25) return 'bgBlueBright';
        if (ratio < 0.5) return 'bgGreenBright';
        if (ratio < 0.75) return 'bgYellowBright';
        return 'bgRedBright';
    };

    // Iterate 0, 2, 4... 22
    for (let h = 0; h < 24; h += 2) {
        const hLabel = h.toString().padStart(2, '0') + ':00';
        let row = chalk.whiteBright(hLabel) + ' ';
        
        dayIndices.forEach(dIdx => {
            const valTop = dist.distribution[dIdx][h];
            const valBot = dist.distribution[dIdx][h+1];
            
            let cell = '     '; // default 5 spaces
            
            // Logic for half-block
            // Top uses Foreground Color
            // Bottom uses Background Color
            // Char: '▀'
            
            const fgColor = getColor(valTop);
            const bgMethod = getBgColorMethod(valBot);
            
            if (valTop === 0 && valBot === 0) {
                cell = chalk.gray('  ·  ');
            } else if (valTop > 0 && valBot > 0) {
                // Both have data
                // chalk.bgX.fgY('▀')
                cell = `  ${chalk[bgMethod](fgColor('▀'))}  `;
            } else if (valTop > 0 && valBot === 0) {
                // Only Top has data
                // chalk.fgY('▀') (bg default)
                cell = `  ${fgColor('▀')}  `;
            } else if (valTop === 0 && valBot > 0) {
                // Only Bottom has data
                // chalk.fgY('▄') (using bottom half char with fg color)
                // Alternatively: chalk.bgY(' ') (space with bg) -> solid block
                // But we want half block. '▄' is lower half block.
                const botFgColor = getColor(valBot);
                cell = `  ${botFgColor('▄')}  `;
            }
            
            row += cell;
        });
        console.log(row);
    }
    
    // Legend
    console.log(chalk.whiteBright('\n图例: ') + 
        chalk.blueBright('■ ') + chalk.white('少  ') + 
        chalk.greenBright('■ ') + chalk.white('中  ') + 
        chalk.yellowBright('■ ') + chalk.white('多  ') + 
        chalk.redBright('■ ') + chalk.white('极多'));
  }

  printFooter() {
    console.log('\n' + chalk.gray('='.repeat(this.width)));
    console.log(chalk.green('✅ 统计分析完成!'));
    console.log(chalk.gray('='.repeat(this.width)) + '\n');
  }
}

module.exports = { Printer };
