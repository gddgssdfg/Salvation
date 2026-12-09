# 0.4 素材来源

使用内置 imagegen 生成并复制到本项目；没有使用外部下载素材。参考图为已有 `hospital-menu.png`。

- `story-smoking.png`：写实像素医院夜间玻璃吸烟室，病号服成年男子站立抽烟，正常人体比例，冷青绿与暖色灯光，无文字。
- `story-doctor.png`：同一病房和主角，白大褂医生在床边翻病历，正常人体与细腻衣褶，无文字。
- `story-rescue.png`：同一主角躺在担架，两名医护沿医院走廊推行，无血腥，细腻写实像素。
- `combat-sprites.png`：三列两行图集，主角、细胞、快速病祟、厚壳病祟、小首领、肺部首领；透明背景，正常人体比例和有机疾病形态。经 imagegen 再次清理背景，实际 alpha 与游戏内显示已检查。
- `lung-ground.png`：俯视、低对比青绿肺部组织岩面纹理，细小孔隙和裂纹，无网格或符号。

共同提示约束：realistic detailed pixel art, normal adult anatomy, fine pixel clusters, teal hospital palette and amber highlights, no chibi, no abstract block figures, no text or logos。过场预留底部对话区。图集保留原图，代码按主体边界裁切绘制。

## 0.4.1 当前启用素材

内置 imagegen 生成，带 `-anime` 后缀。旧写实版保留为备选。

- `hospital-menu-anime.png`：二次元像素病号服男子卧床抽烟，右侧人物，上方和中央预留菜单位置。
- `story-smoking-anime.png`：医院透明吸烟室，同一主角，偏 JRPG 像素小人，雨夜青蓝与暖色光。
- `story-doctor-anime.png`：医生翻病历、主角躺床，带无奈表情和黑色幽默。
- `story-rescue-anime.png`：两名医护推担架，统一二次元像素小人形象。
- `combat-sprites-anime.png`：1536×1024 三列两行透明图集，约三头身主角、细胞史莱姆、迅捷病祟、甲壳病祟、肺灵和肺魇。
- `lung-ground-anime.png`：少色、低对比、粗像素簇的青蓝组织岩面；无密集写实孔隙。

共同提示词：anime-inspired 16-bit / 32-bit JRPG pixel little characters, expressive faces, crisp chunky pixel clusters, limited palette, teal and amber hospital lighting, no photorealism, no simple geometric block figures, no text or logos。图集要求真实透明背景、六个独立格子；地面要求无网格、无角色、低对比。

## 主角动作图集 · 0.7.0

- 文件：hero-animation-v1.png，1254×1254，RGBA透明背景。
- 来源：内置 imagegen，根据现有 combat-sprites-anime.png 的病号服主角生成；原素材保留。
- 20帧：待机、行走、攻击/施法、受击、倒下，各4帧。左右使用镜像；尚无独立背面或上下方向动作，攻击是共用身体动作而非六武器独立手部动作。
- 图集行距不等，禁止直接按5等分裁切；实测裁帧和脚底锚点见 src/animation.js。透明通道、帧边界已检查。
- 源图由 imagegen 生成，裁切后的图集在本目录。

## 病细胞动画 · 0.7.1

cell-animation-v1.png：1448×1086 RGBA透明图集，内置imagegen参考现有绿色病细胞生成，12帧覆盖蠕动、受击、消散。列边界实测为0/362/740/1086/1448，第二列消散碎片越过理想等分线，不能直接四等分。裁切配置见src/animation.js。旧敌人图集保留作为回退；没有替换其他敌人的素材。
