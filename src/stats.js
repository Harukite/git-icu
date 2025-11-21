const dayjs = require('dayjs');

class GitStats {
  constructor(gitClient) {
    this.git = gitClient;
    this.commits = [];
    this.authorStats = {}; // { "name <email>": { commits, additions, deletions, filesChanged, commitDates, firstCommit, lastCommit } }
  }

  collect(since, until, branch) {
    const logOutput = this.git.getLog(since, until, branch);
    
    if (!logOutput) {
      return false;
    }

    const rawCommits = logOutput.split('COMMIT_START\n').filter(Boolean);
    
    rawCommits.forEach(rawCommit => {
      const lines = rawCommit.trim().split('\n');
      if (lines.length < 5) return;

      const [hash, authorName, authorEmail, timestamp, message, ...statLines] = lines;
      
      // 解析统计行
      let additions = 0;
      let deletions = 0;
      let filesChanged = 0;

      statLines.forEach(line => {
        if (!line.trim()) return;
        const parts = line.split('\t');
        if (parts.length >= 3) {
          const add = parts[0] === '-' ? 0 : parseInt(parts[0], 10);
          const del = parts[1] === '-' ? 0 : parseInt(parts[1], 10);
          
          if (!isNaN(add)) additions += add;
          if (!isNaN(del)) deletions += del;
          filesChanged++;
        }
      });

      const date = dayjs.unix(parseInt(timestamp, 10));
      const authorKey = `${authorName} <${authorEmail}>`;

      const commitData = {
        hash,
        author: authorName,
        email: authorEmail,
        date,
        message,
        additions,
        deletions,
        filesChanged
      };

      this.commits.push(commitData);
      this._updateAuthorStats(authorKey, commitData);
    });

    return true;
  }

  _updateAuthorStats(key, commit) {
    if (!this.authorStats[key]) {
      this.authorStats[key] = {
        commits: 0,
        additions: 0,
        deletions: 0,
        filesChanged: 0,
        commitDates: [],
        firstCommit: commit.date,
        lastCommit: commit.date
      };
    }

    const stats = this.authorStats[key];
    stats.commits += 1;
    stats.additions += commit.additions;
    stats.deletions += commit.deletions;
    stats.filesChanged += commit.filesChanged;
    stats.commitDates.push(commit.date);

    if (commit.date.isBefore(stats.firstCommit)) {
      stats.firstCommit = commit.date;
    }
    if (commit.date.isAfter(stats.lastCommit)) {
      stats.lastCommit = commit.date;
    }
  }

  getRankingByCommits() {
    return Object.entries(this.authorStats)
      .sort(([, a], [, b]) => b.commits - a.commits);
  }

  getRankingByLines() {
    return Object.entries(this.authorStats)
      .sort(([, a], [, b]) => (b.additions + b.deletions) - (a.additions + a.deletions));
  }

  getSummary() {
    const totalCommits = this.commits.length;
    const totalAuthors = Object.keys(this.authorStats).length;
    const totalAdditions = this.commits.reduce((sum, c) => sum + c.additions, 0);
    const totalDeletions = this.commits.reduce((sum, c) => sum + c.deletions, 0);
    
    let timeRange = null;
    if (this.commits.length > 0) {
      const dates = this.commits.map(c => c.date);
      const minDate = dates.reduce((min, d) => d.isBefore(min) ? d : min, dates[0]);
      const maxDate = dates.reduce((max, d) => d.isAfter(max) ? d : max, dates[0]);
      timeRange = `${minDate.format('YYYY-MM-DD')} 至 ${maxDate.format('YYYY-MM-DD')}`;
    }

    return {
      totalCommits,
      totalAuthors,
      totalAdditions,
      totalDeletions,
      netChange: totalAdditions - totalDeletions,
      timeRange
    };
  }

  getTimeDistribution() {
    const hourStats = new Array(24).fill(0);
    const weekdayStats = new Array(7).fill(0); // 0 = Sunday, 6 = Saturday
    const distribution = Array(7).fill(0).map(() => new Array(24).fill(0)); // [day][hour]

    this.commits.forEach(c => {
      const hour = c.date.hour();
      const day = c.date.day();
      
      hourStats[hour]++;
      weekdayStats[day]++;
      distribution[day][hour]++;
    });

    return { hourStats, weekdayStats, distribution };
  }

  getDailyTrend() {
    if (this.commits.length === 0) return { dates: [], counts: [] };

    const dailyCounts = {};
    this.commits.forEach(c => {
      const dateStr = c.date.format('YYYY-MM-DD');
      dailyCounts[dateStr] = (dailyCounts[dateStr] || 0) + 1;
    });

    const dates = this.commits.map(c => c.date);
    const minDate = dates.reduce((min, d) => d.isBefore(min) ? d : min, dates[0]);
    const maxDate = dates.reduce((max, d) => d.isAfter(max) ? d : max, dates[0]);
    
    const trendCounts = [];
    const trendDates = [];
    
    let curr = minDate.clone().startOf('day');
    const end = maxDate.clone().endOf('day');
    
    while (curr.isBefore(end) || curr.isSame(end, 'day')) {
      const dateStr = curr.format('YYYY-MM-DD');
      trendCounts.push(dailyCounts[dateStr] || 0);
      trendDates.push(dateStr);
      curr = curr.add(1, 'day');
    }
    
    return { dates: trendDates, counts: trendCounts };
  }

  getDataForHtml() {
      const summary = this.getSummary();
      const timeDist = this.getTimeDistribution();
      
      // Prepare authors map but serializable
      const authors = {};
      Object.entries(this.authorStats).forEach(([key, stats]) => {
          authors[key] = {
              commits: stats.commits,
              additions: stats.additions,
              deletions: stats.deletions,
              filesChanged: stats.filesChanged,
              firstCommit: stats.firstCommit.format('YYYY-MM-DD HH:mm:ss'),
              lastCommit: stats.lastCommit.format('YYYY-MM-DD HH:mm:ss')
          };
      });

      return {
          summary: {
              totalCommits: summary.totalCommits,
              totalAuthors: summary.totalAuthors,
              totalAdditions: summary.totalAdditions,
              totalDeletions: summary.totalDeletions
          },
          time_distribution: {
              by_hour: timeDist.hourStats,
              by_weekday: timeDist.weekdayStats
          },
          authors
      };
  }

  exportToJson(filepath) {
    const fs = require('fs');
    const exportData = this.getDataForHtml();
    fs.writeFileSync(filepath, JSON.stringify(exportData, null, 2));
  }
}

module.exports = { GitStats };
