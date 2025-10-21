# 产品破价看板 (Product Price Break Dashboard)

一个用于监控和分析产品破价情况的可视化看板系统。

## 功能特性

- **破价商品分析**: 展示产品破价趋势和统计数据
- **渠道分析**: 分析不同销售渠道的破价情况
- **破价产品排行**: 显示破价产品的排名和详细信息
- **响应式设计**: 支持桌面和移动设备访问

## 技术栈

- HTML5
- CSS3
- JavaScript (ES6+)
- Chart.js (图表库)
- PowerShell (本地服务器)

## 快速开始

1. 克隆项目到本地：
```bash
git clone https://github.com/merryjiajia-creator/pjkanban.git
cd pjkanban
```

2. 启动本地服务器：
```powershell
.\server.ps1
```

3. 在浏览器中访问：
```
http://localhost:8000
```

## 项目结构

```
├── index.html          # 主页面
├── script.js           # JavaScript 逻辑
├── styles.css          # 样式文件
├── server.ps1          # PowerShell 服务器脚本
├── 破价产品清单.xlsx    # 数据文件
└── README.md           # 项目说明
```

## 使用说明

1. 打开看板后，可以查看三个主要模块：
   - 左侧：破价商品分析图表
   - 中间：渠道分析数据
   - 右侧：破价产品排行榜

2. 所有图表支持交互操作，可以查看详细数据

3. 页面采用响应式设计，在不同设备上都能正常显示

## 贡献

欢迎提交 Issue 和 Pull Request 来改进项目。

## 许可证

MIT License