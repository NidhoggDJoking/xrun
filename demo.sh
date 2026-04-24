#!/bin/bash

# xrun 演示脚本
# 此脚本演示 xrun 的所有核心功能

echo "=========================================="
echo "xrun CLI 工具演示"
echo "=========================================="
echo ""

# 清理之前的配置
rm -f ~/.xrunrc.json

echo "1. 查看帮助信息"
echo "命令: xrun --help"
echo "------------------------------------------"
node bin/xrun.js --help
echo ""
echo "按 Enter 继续..."
read

echo ""
echo "2. 查看版本信息"
echo "命令: xrun --version"
echo "------------------------------------------"
node bin/xrun.js --version
echo ""
echo "按 Enter 继续..."
read

echo ""
echo "3. 添加第一个项目 (oms)"
echo "命令: xrun add oms --command \"nvm use 10 && npm run dev\""
echo "------------------------------------------"
node bin/xrun.js add oms --command "nvm use 10 && npm run dev"
echo ""
echo "按 Enter 继续..."
read

echo ""
echo "4. 添加第二个项目 (admin)"
echo "命令: xrun add admin --command \"nvm use 14 && npm run serve\""
echo "------------------------------------------"
node bin/xrun.js add admin --command "nvm use 14 && npm run serve"
echo ""
echo "按 Enter 继续..."
read

echo ""
echo "5. 添加第三个项目 (demo)"
echo "命令: xrun add demo --command \"echo 'Hello from demo project!'\""
echo "------------------------------------------"
node bin/xrun.js add demo --command "echo 'Hello from demo project!'"
echo ""
echo "按 Enter 继续..."
read

echo ""
echo "6. 列出所有项目"
echo "命令: xrun list"
echo "------------------------------------------"
node bin/xrun.js list
echo ""
echo "按 Enter 继续..."
read

echo ""
echo "7. 运行 demo 项目"
echo "命令: xrun run demo"
echo "------------------------------------------"
node bin/xrun.js run demo
echo ""
echo "按 Enter 继续..."
read

echo ""
echo "8. 更新 demo 项目"
echo "命令: xrun add demo --command \"echo 'Updated demo project!'\""
echo "------------------------------------------"
node bin/xrun.js add demo --command "echo 'Updated demo project!'"
echo ""
echo "按 Enter 继续..."
read

echo ""
echo "9. 再次列出项目（查看更新）"
echo "命令: xrun list"
echo "------------------------------------------"
node bin/xrun.js list
echo ""
echo "按 Enter 继续..."
read

echo ""
echo "10. 运行更新后的 demo 项目"
echo "命令: xrun run demo"
echo "------------------------------------------"
node bin/xrun.js run demo
echo ""
echo "按 Enter 继续..."
read

echo ""
echo "11. 删除 demo 项目"
echo "命令: xrun del demo"
echo "------------------------------------------"
node bin/xrun.js del demo
echo ""
echo "按 Enter 继续..."
read

echo ""
echo "12. 再次列出项目（确认删除）"
echo "命令: xrun list"
echo "------------------------------------------"
node bin/xrun.js list
echo ""
echo "按 Enter 继续..."
read

echo ""
echo "13. 测试错误处理 - 运行不存在的项目"
echo "命令: xrun run nonexistent"
echo "------------------------------------------"
node bin/xrun.js run nonexistent || true
echo ""
echo "按 Enter 继续..."
read

echo ""
echo "14. 测试错误处理 - 无效的项目名称"
echo "命令: xrun add invalid/name --command \"echo test\""
echo "------------------------------------------"
node bin/xrun.js add "invalid/name" --command "echo test" || true
echo ""
echo "按 Enter 继续..."
read

echo ""
echo "=========================================="
echo "演示完成！"
echo "=========================================="
echo ""
echo "清理演示配置..."
rm -f ~/.xrunrc.json
echo "配置已清理"
echo ""
echo "感谢使用 xrun！"
