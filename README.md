# 📝 QuickNote / Ghi Chú

[![Version](https://img.shields.io/badge/version-1.1.0-blue.svg?style=for-the-badge)](https://github.com/yourusername/quicknote)
[![Manifest](https://img.shields.io/badge/Manifest-V3-orange.svg?style=for-the-badge)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![License](https://img.shields.io/badge/license-MIT-green.svg?style=for-the-badge)](LICENSE)

**🌐 Language / Ngôn ngữ:** [English](#-english) · [Tiếng Việt](#-tiếng-việt)

---

## 🇬🇧 English

**QuickNote** is a lightweight, high-performance note-taking extension for capturing ideas, tasks, and notes instantly. With a minimalist design and a modern indigo color palette, QuickNote turns your browser into a focused workspace.

### ✨ Features

- **🚀 Instant access**: Open with a click and start writing right away.
- **🎨 Modern UI**: Intuitive indigo/violet color palette, soft rounded corners, smooth transitions.
- **🌗 3 appearance modes**: **Light**, **Dark**, and **System**, switchable from Settings.
- **📝 Plain-text editor**: Pasting content from anywhere always inserts plain text — no more stray background colors or odd formatting leaking in from the source.
- **🌍 Bilingual**: Full support for **English** and **Vietnamese**, toggle in Settings.
- **💾 Auto-save**: Notes are saved automatically to your browser's local storage.
- **🔍 Fast search**: Find any note instantly by title or content.
- **📊 Real-time stats**: Live word and character counts while you write.
- **📋 Dedicated content copy**: The copy button copies only the note **content**, never the title.
- **⚙️ Unified Settings panel**: Adjust font size, appearance, and language all in one place.
- **📤 Flexible import/export**:
  - **Full backup**: Export all notes to `.json` or `.csv` (opens in Excel, Google Sheets), re-importable anytime.
  - **Single-note export**: Save the current note as `.md` (Markdown) or `.txt` (plain text).
  - **Bulk import**: Restore a `.json`/`.csv` backup, or import multiple `.txt`/`.md` files as new notes at once.

### 🛠️ Installation

#### For developers / manual loading
1. Clone this repository or download it as a ZIP.
2. Open your browser and go to `chrome://extensions/`.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the folder containing this extension.
5. Pin **QuickNote** to your toolbar for the best experience!

### 🖥️ Usage

- **New note**: Click the `+` button in the sidebar.
- **Language / appearance / font size**: Click the ⚙️ (Settings) icon in the toolbar.
- **Search**: Use the search bar in the notes list.
- **Copy content**: Click the copy icon in the toolbar — only the content is copied, never the title.
- **Import / Export**: Click the arrow icon in the toolbar to choose an export format (`.json`, `.csv`, `.md`, `.txt`) or an import source (`.json`, `.csv`, `.txt`/`.md`).

### 🏗️ Tech stack

- **Core**: Vanilla JavaScript (ES6+), HTML5, CSS3.
- **Storage**: `chrome.storage.local` for persistent data.
- **Design system**: CSS variables for Light/Dark theming.
- **Typography**: [Be Vietnam Pro](https://fonts.google.com/specimen/Be+Vietnam+Pro) across the whole UI, [Playfair Display](https://fonts.google.com/specimen/Playfair+Display) for the logo.
- **Icons**: Hand-crafted SVG icons for maximum performance.

### 🩹 Fixes & improvements (v1.1.0)

- Removed the rich-text formatting toolbar (bold/italic/color…) — the editor is now plain text, lighter and more stable.
- Fixed pasted text carrying stray background colors / formatting — pasting now always yields plain text.
- Merged Language, Appearance, and Font size into a single **Settings** panel.
- Added a dedicated **Copy content** button (never copies the title).
- Added **CSV** import/export support.
- Refreshed the color palette with a modern indigo/violet tone.

### 📄 License

Released under the MIT License — see the [LICENSE](LICENSE) file for details.

<p align="center">
  Built by <strong>gnort67</strong> · with the help of AI <strong>Claude</strong> (Anthropic) ❤️
</p>

---

## 🇻🇳 Tiếng Việt

**QuickNote** là tiện ích ghi chú nhanh, gọn nhẹ, hiệu năng cao dành cho việc ghi lại ý tưởng, công việc, và ghi chú tức thì. Với thiết kế tối giản, gam màu indigo hiện đại và các tính năng thực dụng, QuickNote biến trình duyệt của bạn thành không gian làm việc tập trung.

### ✨ Tính năng

- **🚀 Truy cập tức thì**: Mở bằng một cú nhấp và bắt đầu viết ngay.
- **🎨 Giao diện hiện đại**: Bảng màu indigo/tím trực quan, bo góc mềm mại, chuyển động mượt.
- **🌗 3 chế độ giao diện**: **Sáng**, **Tối**, và **Theo hệ thống**, chọn nhanh trong mục Cài đặt.
- **📝 Soạn thảo văn bản thuần**: Dán (paste) nội dung từ bất kỳ đâu luôn hiển thị dạng văn bản thuần — không còn lỗi dính màu nền hay định dạng lạ từ nguồn dán vào.
- **🌍 Song ngữ**: Hỗ trợ đầy đủ **Tiếng Việt** và **English**, chuyển đổi trong mục Cài đặt.
- **💾 Tự động lưu**: Ghi chú được lưu tự động vào bộ nhớ cục bộ của trình duyệt.
- **🔍 Tìm kiếm nhanh**: Tìm ghi chú theo tiêu đề hoặc nội dung.
- **📊 Thống kê thời gian thực**: Theo dõi số từ và số ký tự khi soạn thảo.
- **📋 Sao chép nội dung riêng biệt**: Nút sao chép chỉ lấy **nội dung** ghi chú, không kèm tiêu đề.
- **⚙️ Mục Cài đặt tập trung**: Điều chỉnh cỡ chữ, giao diện và ngôn ngữ ở cùng một nơi.
- **📤 Nhập / Xuất linh hoạt**:
  - **Sao lưu đầy đủ**: Xuất toàn bộ ghi chú ra tệp `.json` hoặc `.csv` (mở được bằng Excel, Google Sheets), nhập lại bất cứ lúc nào.
  - **Xuất từng ghi chú**: Lưu ghi chú hiện tại dưới dạng `.md` (Markdown) hoặc `.txt` (văn bản thuần).
  - **Nhập hàng loạt**: Khôi phục bản sao lưu `.json`/`.csv`, hoặc nhập nhiều tệp `.txt`/`.md` cùng lúc thành các ghi chú mới.

### 🛠️ Cài đặt

#### Dành cho lập trình viên / Cài thủ công
1. Clone repository này hoặc tải về dưới dạng ZIP.
2. Mở trình duyệt và truy cập `chrome://extensions/`.
3. Bật **Chế độ nhà phát triển** (Developer mode, góc trên bên phải).
4. Nhấn **Load unpacked** (Tải tiện ích đã giải nén) và chọn thư mục chứa tiện ích này.
5. Ghim **QuickNote** lên thanh công cụ để truy cập nhanh nhất!

### 🖥️ Hướng dẫn sử dụng

- **Tạo ghi chú mới**: Nhấn nút `+` ở thanh bên.
- **Chuyển ngôn ngữ / giao diện / cỡ chữ**: Nhấn icon ⚙️ (Cài đặt) trên thanh công cụ.
- **Tìm kiếm**: Dùng thanh tìm kiếm trong danh sách ghi chú.
- **Sao chép nội dung**: Nhấn icon sao chép trên thanh công cụ — chỉ nội dung được sao chép, không kèm tiêu đề.
- **Nhập / Xuất**: Nhấn icon mũi tên trên thanh công cụ để chọn định dạng xuất (`.json`, `.csv`, `.md`, `.txt`) hoặc nhập (`.json`, `.csv`, `.txt`/`.md`).

### 🏗️ Công nghệ sử dụng

- **Lõi**: Vanilla JavaScript (ES6+), HTML5, CSS3.
- **Lưu trữ**: `chrome.storage.local` để lưu dữ liệu bền vững.
- **Hệ thống thiết kế**: CSS Variables tuỳ biến cho từng chủ đề (Sáng/Tối).
- **Font chữ**: [Be Vietnam Pro](https://fonts.google.com/specimen/Be+Vietnam+Pro) cho toàn bộ giao diện, [Playfair Display](https://fonts.google.com/specimen/Playfair+Display) cho logo.
- **Biểu tượng**: SVG được vẽ thủ công để tối ưu hiệu năng.

### 🩹 Các bản sửa lỗi & cải tiến (v1.1.0)

- Bỏ thanh công cụ định dạng văn bản (bold/italic/màu chữ…) không cần thiết, chuyển ô soạn thảo sang văn bản thuần để nhẹ và ổn định hơn.
- Sửa lỗi dán văn bản bị dính màu nền / định dạng lạ từ nguồn khác — nay dán vào luôn là văn bản thuần.
- Gộp Ngôn ngữ, Giao diện, Cỡ chữ vào một mục **Cài đặt** duy nhất, gọn gàng hơn.
- Thêm nút **Sao chép nội dung** riêng biệt (không copy kèm tiêu đề).
- Hỗ trợ nhập/xuất thêm định dạng **CSV**.
- Làm mới bảng màu theo tông indigo/tím hiện đại, trực quan hơn.

### 📄 Giấy phép

Dự án được phát hành theo giấy phép MIT — xem tệp [LICENSE](LICENSE) để biết chi tiết.

<p align="center">
  Được phát triển bởi <strong>gnort67</strong> · cùng sự hỗ trợ của AI <strong>Claude</strong> (Anthropic) ❤️
</p>
