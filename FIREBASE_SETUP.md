# 🔥 Firebase 设置指南

## 📋 步骤 1: 创建 Firebase 项目

1. **访问 Firebase Console**
   - 打开: https://console.firebase.google.com
   - 使用 Google 账号登录

2. **创建新项目**
   - 点击 **"Add project"** 或 **"添加项目"**
   - 项目名称输入: `AutoAssess`
   - 点击 **Continue**

3. **Google Analytics（可选）**
   - 可以关闭（学校项目不需要）
   - 或保持开启（免费的）
   - 点击 **Create project**

4. **等待创建完成**
   - 大约 30 秒
   - 完成后点击 **Continue**

---

## 📋 步骤 2: 设置 Firestore Database

1. **在左侧菜单点击 "Firestore Database"**

2. **点击 "Create database"**

3. **选择模式：**
   - 选择 **"Start in test mode"**（开发阶段）
   - 这样不需要登录就能测试
   - 点击 **Next**

4. **选择地区：**
   - 选择 `asia-southeast1` (新加坡) 或最近的地区
   - 点击 **Enable**

5. **等待创建完成** ✅

---

## 📋 步骤 3: 设置 Storage

1. **在左侧菜单点击 "Storage"**

2. **点击 "Get started"**

3. **选择安全规则：**
   - 选择 **"Start in test mode"**
   - 点击 **Next**

4. **选择地区：**
   - 使用与 Firestore 相同的地区
   - 点击 **Done**

5. **等待创建完成** ✅

---

## 📋 步骤 4: 获取 Firebase 配置

1. **点击左上角的齿轮图标 ⚙️ → "Project settings"**

2. **向下滚动到 "Your apps" 部分**

3. **点击 Web 图标 `</>`** 

4. **注册应用：**
   - App nickname: `AutoAssess Web`
   - 不需要勾选 Firebase Hosting
   - 点击 **Register app**

5. **复制配置代码：**
   ```javascript
   const firebaseConfig = {
     apiKey: "AIzaSy...",
     authDomain: "autoassess-xxx.firebaseapp.com",
     projectId: "autoassess-xxx",
     storageBucket: "autoassess-xxx.appspot.com",
     messagingSenderId: "123456789",
     appId: "1:123456789:web:xxxxx"
   };
   ```

6. **点击 "Continue to console"**

---

## 📋 步骤 5: 配置你的项目

1. **打开文件：** `frontend/js/firebase-config.js`

2. **替换配置：**
   ```json
   {
     "apiKey": "粘贴你的 API Key",
     "authDomain": "粘贴你的 Auth Domain",
     "projectId": "粘贴你的 Project ID",
     "storageBucket": "粘贴你的 Storage Bucket",
     "messagingSenderId": "粘贴你的 Sender ID",
     "appId": "粘贴你的 App ID"
   }
   ```

3. **保存文件** ✅

---

## 📋 步骤 6: 测试运行

1. **打开终端，运行：**
   ```powershell
   cd c:\Users\User\Documents\Project_Management_ass\frontend
   python -m http.server 8000
   ```

2. **打开浏览器：**
   - 访问: http://localhost:8000

3. **测试功能：**
   - 点击 "🔄 Sync Now" 按钮（现在是上传按钮）
   - 填写学生信息
   - 上传一个测试文件
   - 应该能看到文件出现在表格中！

4. **检查 Firebase Console：**
   - 回到 Firestore Database
   - 应该能看到 `submissions` collection
   - 点击可以看到上传的数据

   - 回到 Storage
   - 应该能看到上传的文件在 `submissions/` 文件夹

---

## 🎉 完成！

### ✅ 现在你的系统可以：
- ✅ 上传学生作业文件
- ✅ 自动保存到 Firebase Storage
- ✅ 数据存储在 Firestore
- ✅ 实时显示（不需要刷新！）
- ✅ 点击 "Evaluate" 自动评分
- ✅ 下载报告
- ✅ 导出 Excel/CSV

---

## 🔧 调试提示

如果遇到问题：

1. **检查浏览器控制台（F12）**
   - 应该看到: `🔥 Firebase initialized successfully!`
   - 如果有错误，检查配置是否正确

2. **检查 Firebase 规则：**
   - Firestore: 应该在 test mode（允许读写）
   - Storage: 应该在 test mode（允许上传）

3. **常见错误：**
   - `Permission denied`: 检查 Firestore/Storage 规则
   - `Firebase not initialized`: 检查 firebase-config.js 配置
   - `CORS error`: 使用 http-server，不要直接打开 HTML 文件

---

## 📱 联系我

完成设置后，测试一下并告诉我结果！

**遇到问题？** 发送截图给我，我会帮你解决！

---

## 🚀 下一步（可选）

### 部署到 Firebase Hosting（免费托管）

```powershell
# 安装 Firebase CLI
npm install -g firebase-tools

# 登录
firebase login

# 初始化
cd c:\Users\User\Documents\Project_Management_ass\frontend
firebase init hosting

# 选择：
# - 选择你的 Firebase 项目
# - Public directory: . (当前目录)
# - Configure as single-page app: No
# - Set up automatic builds: No

# 部署
firebase deploy --only hosting

# 完成后会给你一个网址，比如：
# https://autoassess-xxx.web.app
```

然后你的网站就在线了！🌐
