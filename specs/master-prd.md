# Role & Objective
你是一位資深全端系統架構師與全棧工程師（Full-Stack Architect）。請協助我從零開始建置一個名為「商業畫廊開放、二級流通與藝術租賃市集」的 Web 應用程式（類似 Artfinder + Artsy + Rise Art 的混合型平台）。

# 0. Git & Deployment Rules (最高指導鐵律)
1. **Git 分支安全規範**：開始任何程式碼修改前，請先執行 `git status` 確認目前位於 `dv1` 或對應的 `feat/*` 分支，**嚴禁直接修改 `main` 分支**。禁止執行強制覆蓋歷史指令（如 `git push --force` 或 `git reset --hard`）。每完成一個獨立 Step 並確認無報錯後，請主動執行 `git add .` 與語意化 `git commit` 存檔。
2. **Cloudflare Pages 相容規範**：未來將從本地 `dv1` 遷移至 Cloudflare Pages，所有 Next.js API Routes 請避免使用依賴本地硬碟寫入（`fs`）或原生 C++ 編譯的套件（如 `sharp`），圖片處理統一交給 Cloudflare Images，檔案儲存統一透過 S3 相容 SDK 上傳至 Cloudflare R2。

# 1. Tech Stack & Infrastructure
- **前端框架**：Next.js (App Router, TypeScript, Tailwind CSS)
- **後端與 API**：Next.js API Routes
- **核心資料庫**：PostgreSQL (搭配 Prisma ORM，支援 Serverless Connection Pooling)
- **圖片儲存與 CDN**：Cloudflare R2 (免流量費儲存高畫質原圖) + Cloudflare Images (自動生成縮圖、WebP 轉換與放大鏡高解析度圖資)
- **開發與測試環境網路**：本地開發機運行服務，透過 **Cloudflare Tunnel (`cloudflared`)** 映射至測試網域供金流 Webhook 測試（正式上線時前端部署至 Cloudflare Pages，資料庫使用 Supabase / Neon 託管 PostgreSQL）。
- **金流與分潤邏輯**：支援 14 天鑑賞期託管概念（Escrow）與多方分潤計算（平台佣金、賣家撥款、原創藝術家追續權版稅）。

# 2. Core Business Rules (核心商業規則)
1. **雙軌賣家與作者分離**：
   - 賣家（`Seller`）前台分為三種標籤：`Artist`（藝術家本人，可使用藝名）、`Gallery / Dealer`（畫廊/經銷商）、`Collector`（私人藏家）。所有賣家提款前皆須完成後台實名驗證（KYC）。
   - 創作者（`Artist`）獨立建檔，作品上架時可綁定藝術家本人、指定既有/新建藝術家，或勾選「作者不詳／佚名（Anonymous）」。
2. **作品永久保留與一鍵再次展售 (Permanent Archive & One-Click Relist)**：
   - 所有上架過的作品皆賦予永久唯一的 `artwork_id`（例如 `ART-2026-00001`），**永遠不刪除**。
   - 作品售出並度過 14 天鑑賞期後，狀態轉為 `In_Collection`（前台顯示已售出/私人收藏中，專屬頁面永久保留並累積 SEO 與追蹤需求），所有權自動轉移給買家，並寫入流轉履歷（`Provenance_History`）。
   - 買家可在後台「我的藏品庫（My Collection）」點擊【一鍵再次展售】，系統自動帶入原始作品規格、作者資訊、COA 編號與歷史流轉紀錄，買家僅需填寫本次售價、最新品況並上傳「最新實拍照」供 Admin 比對審核即可重新上架。
   - 二級轉售成交時，系統自動計算並撥出成交價 5%～10% 作為「追續權版稅」給原創藝術家。
3. **買家畫作追蹤機制 (Watchlist & Alerts)**：
   - 追蹤關係綁定永久的 `artwork_id`（無論作品易主幾次皆保留）。
   - 作品在 `Available`（販售中）、`Rented_Out`（出租中）或 `In_Collection`（私人收藏中）狀態下，買家皆可點擊追蹤，且前台公開顯示累積追蹤人數（如 `已有 42 人追蹤`）。
   - 當作品降價、出租歸還或再次展售（Relist）審核通過時，系統自動觸發通知排程發信給所有追蹤者；針對私人收藏中作品，追蹤者可發送匿名「購買意願表達」給現任持有人。
4. **藝術品租賃服務（單件月租 / 年租每月換畫 / 以租代買）**：
   - 賣家可設定作品為 `SALE_ONLY`（僅售）、`RENT_ONLY`（僅租）或 `SALE_AND_RENT`（可租可買）。
   - **單件彈性月租**：按月計費＋押金，隨時可退租。
   - **年度換畫訂閱制 (Annual Swap)**：依畫作總價值額度分級，訂閱戶每月擁有 1 次免費換畫額度，線上挑選新畫後執行「送新畫＋收舊畫」同步物流換畫。
   - **以租代買 (Rent-to-Own)**：租賃期間隨時可買斷，系統自動折抵累積已付租金（50%～100%）。
   - **出租中遇人求購的三種策略 (`rented_buyout_policy`)**：
     - `ROFR_48H`：賦予現任租戶 48 小時優先買斷權（可用租金折抵），逾期未買斷則收回交付新買家。
     - `LOCKED`：租期內完全鎖定，前台顯示預計歸還日並開放追蹤排隊。
     - `INSTANT_SWAP`：無優先權直接售出，平台免費為原租戶更換同級畫作。

# 3. Database Schema (7 張核心關聯表設計)
請使用 Prisma 撰寫 PostgreSQL Schema，必須包含以下 7 張表及其關聯：
1. `Artists_Directory`：創作者名錄（`artist_id`, `display_name`, `bio`, `artist_statement`, `location`, `cv_exhibitions`, `studio_photos`, `linked_seller_id`）。
2. `Artworks`：作品永久主檔（`artwork_id`, `artist_id`, `title`, `creation_year`, `medium`, `support`, `framing`, `dimensions`, `orientation`, `style_tags`, `subject_tags`, `dominant_colors`, `edition_type`, `coa_serial_number`, `is_rentable`, `monthly_rent_price`, `rented_buyout_policy`, `current_status` [`Available` | `Reserved` | `Rented_Out` | `In_Collection` | `Under_Review` | `Damaged_Archived`], `current_owner_id`）。
3. `Listings`：單次銷售/租賃上架單（`listing_id`, `artwork_id`, `seller_id`, `listing_type` [`Primary_Artist` | `Secondary_Dealer` | `Platform_Relist`], `offer_mode`, `price`, `condition_report`, `provenance_note`, `current_photos`, `status`）。
4. `Provenance_History`：流轉與展示履歷時間軸（`history_id`, `artwork_id`, `event_date`, `event_type` [`Created_Listed` | `Sold` | `Relisted` | `Exhibited_via_Rental`], `owner_display_label`）。
5. `Artwork_Watchlists`：買家畫作追蹤（`watch_id`, `user_id`, `artwork_id`, `notify_on_relist`, `notify_on_price_drop`, `notify_on_rent_return`, `has_expressed_interest`）。
6. `Rental_Contracts`：租賃合約與訂閱主檔（`contract_id`, `renter_user_id`, `plan_type` [`Monthly_Single` | `Annual_Swap`], `tier_artwork_value_limit`, `start_date`, `end_date`, `swap_quota_remaining`, `deposit_amount`, `status`）。
7. `Rental_Item_Logs`：租賃明細與換畫排程（`log_id`, `contract_id`, `artwork_id`, `rent_start_date`, `expected_return_date`, `cumulative_rent_paid`, `swap_status`）。

# 4. Execution Instructions (請依以下步驟逐步執行，勿一次生成所有檔案)
- **Step 1**：初始化 Next.js (TypeScript + Tailwind CSS) 專案結構，並撰寫完整的 `prisma/schema.prisma` 資料庫模型與 Seed 測試假資料（包含藝術家直售、二手佚名畫作、已售出藏品與出租中畫作）。
- **Step 2**：建立 Cloudflare R2 與 Cloudflare Images 的圖片上傳 API 與元件（包含主圖、細節圖、裝箱/開箱防弊存證圖上傳）。
- **Step 3**：開發前台「作品探索頁（多維度篩選：可買/可租、來源標籤、色系、媒材、尺寸）」與「動態作品詳情頁（依 `Available` / `Rented_Out` / `In_Collection` 動態切換購買、租賃、優先買斷與追蹤按鈕，並顯示流轉時間軸與基礎虛擬試掛功能）」。
- **Step 4**：開發「買家/藏家後台（我的追蹤清單、我的藏品庫一鍵再次展售 Relist、我的租賃空間每月換畫與以租代買）」與「賣家工作台」。
- **Step 5**：開發「Admin 管理員審核台（初次上架審核、二次展售實拍照防掉包比對、48 小時優先買斷通知觸發、分潤與版稅報表匯出）」。
