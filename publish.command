#!/bin/zsh
set -eu
cd -- "${0:A:h}"
python3 build.py --check
python3 tests/check.py
version=$(python3 -c 'from build import render; print(render()[0])')
[[ -z "$(git status --porcelain)" && "$(git branch --show-current)" == main ]] || { echo "请先检查 main 分支及未提交的修改"; exit 1; }
[[ "$(git rev-parse HEAD)" == "$(git rev-parse "refs/tags/$version^{commit}")" ]] || { echo "当前提交与版本标签不一致"; exit 1; }
python3 build.py --release
echo "推送 main 和 $version 到 $(git remote get-url origin)"
git -c credential.helper= push --atomic origin main "refs/tags/$version"
echo "推送成功。离线包在 dist 文件夹，可在 GitHub Releases 上传。"
