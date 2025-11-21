const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

class GitClient {
  constructor(repoPath) {
    this.repoPath = path.resolve(repoPath);
    if (!fs.existsSync(this.repoPath)) {
      throw new Error(`Path does not exist: ${this.repoPath}`);
    }
  }

  run(args) {
    try {
      // 使用 -C 指定工作目录
      const command = `git -C "${this.repoPath}" ${args.join(' ')}`;
      // maxBuffer 设置大一点，防止 log 输出过多导致报错 (10MB)
      return execSync(command, { 
        encoding: 'utf8',
        maxBuffer: 1024 * 1024 * 10 
      }).trim();
    } catch (error) {
      // 区分是否是 git 仓库的错误
      if (error.message.includes('not a git repository')) {
        throw new Error('Not a git repository');
      }
      throw error;
    }
  }

  getLog(since, until, branch) {
    // 构建 git log 命令
    // 格式: COMMIT_START%n%H%n%an%n%ae%n%at%n%s
    // %H: commit hash
    // %an: author name
    // %ae: author email
    // %at: author time (timestamp)
    // %s: subject
    const format = 'COMMIT_START%n%H%n%an%n%ae%n%at%n%s';
    let args = ['log', '--numstat', `--pretty=format:${format}`];

    if (branch) {
      args.splice(1, 0, branch); // 在 log 后面插入 branch
    } else {
        args.splice(1, 0, '--all'); // 默认查看所有分支
    }

    if (since) {
      args.push(`--since="${since}"`);
    }
    if (until) {
      args.push(`--until="${until}"`);
    }

    // 移除可能存在的空参数
    // args = args.filter(arg => arg);
    
    return this.run(args);
  }
}

module.exports = { GitClient };

