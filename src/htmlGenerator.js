const fs = require('fs');
const path = require('path');

class HtmlGenerator {
  constructor(statsData) {
    this.data = statsData;
  }

  generate(outputFile = 'git_stats_report.html') {
    const htmlContent = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Git 仓库统计报告 - 动态可视化</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
    <style>
        :root {
            --primary: #6366f1;
            --primary-light: #818cf8;
            --bg-dark: #0f172a;
            --card-bg: #1e293b;
            --text-main: #f1f5f9;
            --text-muted: #94a3b8;
            --accent: #38bdf8;
        }

        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background-color: var(--bg-dark);
            color: var(--text-main);
            min-height: 100vh;
            padding: 40px 20px;
            line-height: 1.6;
        }
        
        .container {
            max-width: 1280px;
            margin: 0 auto;
        }
        
        h1 {
            text-align: center;
            margin-bottom: 10px;
            font-size: 3rem;
            font-weight: 800;
            background: linear-gradient(to right, #818cf8, #38bdf8);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            letter-spacing: -0.05em;
        }
        
        .subtitle {
            text-align: center;
            color: var(--text-muted);
            margin-bottom: 60px;
            font-size: 1.1rem;
        }
        
        /* 总体统计卡片 */
        .summary {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
            gap: 24px;
            margin-bottom: 60px;
        }
        
        .stat-card {
            background: var(--card-bg);
            border: 1px solid rgba(255,255,255,0.05);
            padding: 32px;
            border-radius: 20px;
            position: relative;
            overflow: hidden;
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        
        .stat-card::before {
            content: '';
            position: absolute;
            top: 0; left: 0; width: 100%; height: 4px;
            background: linear-gradient(to right, var(--primary), var(--accent));
            opacity: 0.8;
        }

        .stat-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 20px 40px -10px rgba(0,0,0,0.5);
        }
        
        .stat-card .number {
            font-size: 3.5rem;
            font-weight: 800;
            margin: 16px 0 8px;
            color: var(--text-main);
            letter-spacing: -0.05em;
            line-height: 1;
        }
        
        .stat-card .label {
            font-size: 0.9rem;
            color: var(--text-muted);
            text-transform: uppercase;
            letter-spacing: 0.1em;
            font-weight: 600;
        }

        /* 图表区域 */
        .chart-section {
            margin-bottom: 48px;
            background: var(--card-bg);
            border-radius: 24px;
            padding: 32px;
            border: 1px solid rgba(255,255,255,0.05);
        }
        
        .section-header {
            display: flex;
            align-items: center;
            margin-bottom: 32px;
            border-bottom: 1px solid rgba(255,255,255,0.05);
            padding-bottom: 20px;
        }

        .section-title {
            font-size: 1.5rem;
            font-weight: 700;
            color: var(--text-main);
            display: flex;
            align-items: center;
            gap: 12px;
        }
        
        .section-title span {
            color: var(--primary-light);
        }
        
        .chart-container {
            position: relative;
            width: 100%;
        }
        
        .chart-wrapper {
            position: relative;
            height: 400px;
            width: 100%;
        }
        
        .chart-wrapper.tall { height: 500px; }
        .chart-wrapper.short { height: 350px; }
        
        .grid-2 {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 24px;
            margin-bottom: 48px;
        }

        footer {
            text-align: center;
            margin-top: 80px;
            padding-top: 40px;
            border-top: 1px solid rgba(255,255,255,0.05);
            color: var(--text-muted);
            font-size: 0.9rem;
        }

        @media (max-width: 768px) {
            .grid-2 { grid-template-columns: 1fr; }
            h1 { font-size: 2rem; }
            .stat-card .number { font-size: 2.5rem; }
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Git Repository Analytics</h1>
        <div class="subtitle">Report generated on ${new Date().toLocaleString()}</div>
        
        <div class="summary">
            <div class="stat-card">
                <div class="label">Total Commits</div>
                <div class="number">${this.data.summary.totalCommits}</div>
            </div>
            <div class="stat-card">
                <div class="label">Contributors</div>
                <div class="number">${this.data.summary.totalAuthors}</div>
            </div>
            <div class="stat-card">
                <div class="label">Additions</div>
                <div class="number" style="color: #4ade80">+${this.data.summary.totalAdditions.toLocaleString()}</div>
            </div>
            <div class="stat-card">
                <div class="label">Deletions</div>
                <div class="number" style="color: #f87171">-${this.data.summary.totalDeletions.toLocaleString()}</div>
            </div>
        </div>
        
        <div class="chart-section">
            <div class="section-header">
                <h2 class="section-title"><span>🏆</span> Top Contributors by Commits</h2>
            </div>
            <div class="chart-container">
                <div class="chart-wrapper tall">
                    <canvas id="commitRankingChart"></canvas>
                </div>
            </div>
        </div>
        
        <div class="chart-section">
            <div class="section-header">
                <h2 class="section-title"><span>📝</span> Code Changes Distribution</h2>
            </div>
            <div class="chart-container">
                <div class="chart-wrapper">
                    <canvas id="codeChangesChart"></canvas>
                </div>
            </div>
        </div>
        
        <div class="grid-2">
            <div class="chart-section" style="margin-bottom: 0;">
                <div class="section-header">
                    <h2 class="section-title"><span>⏰</span> Hourly Activity</h2>
                </div>
                <div class="chart-container">
                    <div class="chart-wrapper short">
                        <canvas id="hourDistChart"></canvas>
                    </div>
                </div>
            </div>
            
            <div class="chart-section" style="margin-bottom: 0;">
                <div class="section-header">
                    <h2 class="section-title"><span>📅</span> Weekly Activity</h2>
                </div>
                <div class="chart-container">
                    <div class="chart-wrapper short">
                        <canvas id="weekdayDistChart"></canvas>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="chart-section">
            <div class="section-header">
                <h2 class="section-title"><span>🎯</span> Contributor Radar (Top 5)</h2>
            </div>
            <div class="chart-container">
                <div class="chart-wrapper">
                    <canvas id="radarChart"></canvas>
                </div>
            </div>
        </div>
        
        <footer>
            <p>Generated by git-icu • Powered by Chart.js</p>
        </footer>
    </div>
    
    <script>
        // Chart.js defaults for dark mode
        Chart.defaults.color = '#94a3b8';
        Chart.defaults.borderColor = 'rgba(255,255,255,0.05)';
        Chart.defaults.font.family = "'Inter', sans-serif";
        
        const statsData = ${JSON.stringify(this.data)};
        
        const commonOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { padding: 20, font: { size: 12 } }
                },
                tooltip: {
                    backgroundColor: '#1e293b',
                    titleColor: '#f1f5f9',
                    bodyColor: '#cbd5e1',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: true,
                    usePointStyle: true
                }
            },
            animation: { duration: 1000, easing: 'easeOutQuart' }
        };
        
        const colors = {
            primary: '#6366f1',
            primaryAlpha: 'rgba(99, 102, 241, 0.5)',
            secondary: '#38bdf8',
            success: '#4ade80',
            danger: '#f87171',
            gold: '#fbbf24',
            silver: '#94a3b8',
            bronze: '#b45309'
        };

        // 1. Commit Ranking
        const authors = Object.entries(statsData.authors)
            .sort((a, b) => b[1].commits - a[1].commits)
            .slice(0, 10);
            
        if (authors.length > 0) {
            new Chart(document.getElementById('commitRankingChart'), {
                type: 'bar',
                data: {
                    labels: authors.map(([name]) => name.split('<')[0].trim()),
                    datasets: [{
                        label: 'Commits',
                        data: authors.map(([_, s]) => s.commits),
                        backgroundColor: authors.map((_, i) => {
                            if(i===0) return colors.gold;
                            if(i===1) return colors.silver;
                            if(i===2) return colors.bronze;
                            return 'rgba(99, 102, 241, 0.7)';
                        }),
                        borderRadius: 4,
                        barPercentage: 0.6
                    }]
                },
                options: {
                    ...commonOptions,
                    indexAxis: 'y',
                    scales: {
                        x: { grid: { display: true, drawBorder: false, color: 'rgba(255,255,255,0.05)' } },
                        y: { grid: { display: false, drawBorder: false } }
                    }
                }
            });
        }

        // 2. Code Changes
        const topCoders = Object.entries(statsData.authors)
            .sort((a, b) => (b[1].additions + b[1].deletions) - (a[1].additions + a[1].deletions))
            .slice(0, 10);

        if (topCoders.length > 0) {
            new Chart(document.getElementById('codeChangesChart'), {
                type: 'bar',
                data: {
                    labels: topCoders.map(([name]) => name.split('<')[0].trim()),
                    datasets: [
                        {
                            label: 'Additions',
                            data: topCoders.map(([_, s]) => s.additions),
                            backgroundColor: colors.success,
                            borderRadius: 4
                        },
                        {
                            label: 'Deletions',
                            data: topCoders.map(([_, s]) => -s.deletions), // Show deletions as negative visual
                            backgroundColor: colors.danger,
                            borderRadius: 4
                        }
                    ]
                },
                options: {
                    ...commonOptions,
                    scales: {
                        x: { grid: { display: false }, stacked: true },
                        y: { 
                            grid: { color: 'rgba(255,255,255,0.05)' },
                            ticks: { callback: (v) => Math.abs(v) },
                            stacked: true
                        }
                    },
                    plugins: {
                        ...commonOptions.plugins,
                        tooltip: {
                            callbacks: {
                                label: (ctx) => \`\${ctx.dataset.label}: \${Math.abs(ctx.raw)}\`
                            }
                        }
                    }
                }
            });
        }

        // 3. Hourly Dist
        const hourData = statsData.time_distribution.by_hour;
        const hourLabels = Array.from({length: 24}, (_, i) => i + ':00');
        
        new Chart(document.getElementById('hourDistChart'), {
            type: 'line',
            data: {
                labels: hourLabels,
                datasets: [{
                    label: 'Commits',
                    data: hourData,
                    borderColor: colors.secondary,
                    backgroundColor: 'rgba(56, 189, 248, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 0,
                    pointHoverRadius: 4
                }]
            },
            options: {
                ...commonOptions,
                scales: {
                    x: { grid: { display: false } },
                    y: { grid: { display: true } }
                }
            }
        });

        // 4. Weekday Dist
        const weekdayData = statsData.time_distribution.by_weekday;
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const dayOrder = [1, 2, 3, 4, 5, 6, 0];
        
        new Chart(document.getElementById('weekdayDistChart'), {
            type: 'bar',
            data: {
                labels: days,
                datasets: [{
                    label: 'Commits',
                    data: dayOrder.map(i => weekdayData[i] || 0),
                    backgroundColor: 'rgba(99, 102, 241, 0.7)',
                    borderRadius: 6,
                    barPercentage: 0.6
                }]
            },
            options: {
                ...commonOptions,
                scales: {
                    x: { grid: { display: false } },
                    y: { grid: { display: true } }
                }
            }
        });

        // 5. Radar
        const topContributors = Object.entries(statsData.authors)
            .sort((a, b) => b[1].commits - a[1].commits)
            .slice(0, 5);
            
        if (topContributors.length > 0) {
            const maxes = {
                commits: Math.max(...topContributors.map(([_, s]) => s.commits)),
                additions: Math.max(...topContributors.map(([_, s]) => s.additions)),
                deletions: Math.max(...topContributors.map(([_, s]) => s.deletions)),
                files: Math.max(...topContributors.map(([_, s]) => s.filesChanged))
            };
            
            const radarColors = [
                'rgba(99, 102, 241, 1)', // Indigo
                'rgba(56, 189, 248, 1)', // Sky
                'rgba(45, 212, 191, 1)', // Teal
                'rgba(248, 113, 113, 1)', // Red
                'rgba(251, 191, 36, 1)'   // Amber
            ];

            new Chart(document.getElementById('radarChart'), {
                type: 'radar',
                data: {
                    labels: ['Commits', 'Additions', 'Deletions', 'Files'],
                    datasets: topContributors.map(([name, stats], i) => ({
                        label: name.split('<')[0].trim(),
                        data: [
                            (stats.commits / maxes.commits * 100),
                            (stats.additions / maxes.additions * 100),
                            (stats.deletions / maxes.deletions * 100),
                            (stats.filesChanged / maxes.files * 100)
                        ],
                        borderColor: radarColors[i],
                        backgroundColor: radarColors[i].replace('1)', '0.2)'),
                        borderWidth: 2,
                        pointRadius: 0
                    }))
                },
                options: {
                    ...commonOptions,
                    scales: {
                        r: {
                            beginAtZero: true,
                            grid: { color: 'rgba(255,255,255,0.1)' },
                            angleLines: { color: 'rgba(255,255,255,0.1)' },
                            pointLabels: { color: '#cbd5e1', font: { size: 12 } },
                            ticks: { display: false }
                        }
                    }
                }
            });
        }
    </script>
</body>
</html>`;

    fs.writeFileSync(outputFile, htmlContent);
  }
}

module.exports = { HtmlGenerator };
