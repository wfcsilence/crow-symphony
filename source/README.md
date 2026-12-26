# 全景版源码

从仓库根目录运行 `node source/build.cjs`，将当前源码、压缩视觉素材和内嵌字体重新打包至根目录的 `index.html`。仅需 Node.js，无需安装第三方依赖；直接浏览也无需构建。

- `app.js`、`score.js`、`city.js`：状态、音位及乐章。
- `landscape.js`、`weatherfx.js`、`paint.js`、`motion.js`、`street.js`：城市、天气、鸟类及公交绘制。
- `sound.js`、`soundscape.js`：Web Audio 合成、环境音、WAV/MIDI 导出。
- `panorama.js`、`seek.js`、`controls.js`：乐章镜头、电杆和公交起播。
- `actions.js`、`draft.js`：编曲、简谱、明信片及浏览器本地草稿。

字体：Ma Shan Zheng（马善政）及 Noto Serif SC，均遵循 SIL Open Font License 1.1，参见本目录的 OFL 文件。城市素材为艺术化的视觉表现，并非精确地理排列。
