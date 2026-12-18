# PAWLO 独立站 \$0 免费云端部署指南（Supabase + Render，免海外手机验证）

这套方案 **完全免费（\$0/月）**、**不需要海外手机号验证码**，直接用 GitHub 账号即可上线，且数据与上传的商品图永久保存在云端。

---

## 第一步：创建免费云数据库与图片存储（Supabase）

1. 打开 [supabase.com](https://supabase.com)，点击 **Start your project** → 用 **GitHub 账号** 登录。
2. 新建一个项目（Region 选离你的目标买家近的节点，例如卖美国选 `US East`，卖欧洲选 `EU Central`），记下你设置的数据库密码。
3. **一键建表与初始化 6 款 PAWLO 宠物玩具**：
   - 进入左侧 **SQL Editor** → **New Query**；
   - 把本项目里的 [`supabase/schema.sql`](./supabase/schema.sql) 全部复制进去，点 **Run**（看到 `Success` 即完成）。
4. **获取数据库连接串 `DATABASE_URL`**：
   - 顶部点 **Connect** → 选择 **Transaction pooler**（端口 `6543`），复制整段 `postgresql://...` 连接串，把 `[YOUR-PASSWORD]` 替换成你的数据库密码。
5. **创建云端商品图存储桶**（用于后台上传真实 1688 样品图）：
   - 左侧 **Storage** → **New bucket** → 名称填 `product-images` → 勾选 **Public bucket** → 创建。
   - 左侧 **Project Settings** → **API**，复制 `Project URL`（填到 `SUPABASE_URL`）和 `service_role` 密钥（填到 `SUPABASE_SERVICE_ROLE_KEY`）。

---

## 第二步：把代码推送到 GitHub

在终端运行（把 `你的GitHub仓库地址` 换成你新建的空仓库）：

```bash
cd /Users/little/.gemini/antigravity/scratch/kova-store
git init
git add .
git commit -m "Initial PAWLO pet toys DTC store"
git branch -M main
git remote add origin https://github.com/你的用户名/pawlo-store.git
git push -u origin main
```

---

## 第三步：在 Render 免费部署上线（免手机验证）

1. 打开 [render.com](https://render.com) → 用 **GitHub 账号** 登录。
2. 点击 **New +** → **Blueprint**（或者 **Web Service**），选中刚才推上去的 `pawlo-store` 仓库（会自动识别本项目内置的 `render.yaml`）。
3. 填入 5 个环境变量：
   - `ADMIN_PASSWORD`：你自己设的后台登录密码（不要用默认密码）
   - `DATABASE_URL`：第一步复制的 Supabase Transaction Pooler 连接串
   - `SUPABASE_URL`：Supabase Project URL
   - `SUPABASE_SERVICE_ROLE_KEY`：Supabase `service_role` 密钥
   - `NEXT_PUBLIC_SITE_URL`：部署完成后 Render 给你的 `https://xxx.onrender.com`（或你绑定的域名）
4. 点击 **Apply / Deploy**，等待约 2–3 分钟即可正式对外访问！

> **小提示**：Render 免费套餐在 15 分钟无人访问后会休眠（首次打开约需唤醒 20–30 秒）；等以后正式投广告出单了，可以花 \$7/月 升级常驻实例，或者把同一个仓库直接导入 Vercel / Cloudflare。
