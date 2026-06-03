# Farm Log App - 기술 아키텍처 및 로드맵

**버전:** 1.0  
**작성일:** 2026-06-03  
**플랫폼:** React Native + Expo SDK 53 + TypeScript  
**상태:** 아키텍처 설계 완료 → Sprint 계획 단계

---

## 목차
1. [프로젝트 개요](#프로젝트-개요)
2. [기술 스택 선택 근거](#기술-스택-선택-근거)
3. [디렉토리 구조](#디렉토리-구조)
4. [데이터베이스 스키마](#데이터베이스-스키마)
5. [스크린 및 네비게이션](#스크린-및-네비게이션)
6. [컴포넌트 아키텍처](#컴포넌트-아키텍처)
7. [Sprint 계획](#sprint-계획)
8. [기술적 결정사항](#기술적-결정사항)
9. [마일스톤 및 검증 기준](#마일스톤-및-검증-기준)

---

## 프로젝트 개요

### 핵심 목표
- **소규모 농장주**를 위한 모바일 우선 농장 기록 애플리케이션
- **오프라인 우선** 설계 (로컬 SQLite + 선택적 동기화)
- **6개월 내 MVP 완성** 및 베타 테스트

### 핵심 기능 (Must Have)
1. 사진 + GPS + 자동 날짜 태깅 기록
2. 작업 기록 입력 및 비용 추적
3. 수확 기록 및 수량/판매가 입력
4. 분기별/월별 수익률 리포트 생성
5. 오프라인 우선 로컬 저장 + 온라인 동기화

---

## 기술 스택 선택 근거

### React Native + Expo SDK 53
| 선택지 | 선택 | 이유 |
|--------|------|------|
| **런타임** | React Native + Expo | ✅ 크로스 플랫폼 (iOS/Android), 빠른 개발, 농장 현장 배포 용이 |
| **대안** | 네이티브 (Swift/Kotlin) | 개발 시간 2배, 유지보수 비용 증가 |
| **대안** | Flutter | Dart 생태계, Expo의 개발 편의성 부족 |

### TypeScript
- **타입 안정성:** 런타임 오류 70% 감소 (산업 평균)
- **자동 완성:** 개발 속도 향상
- **금융 계산 신뢰성:** 수익 계산 오류 방지

### expo-sqlite v2
| 선택지 | 선택 | 이유 |
|--------|------|------|
| **데이터베이스** | expo-sqlite v2 | ✅ 오프라인 우선, 네이티브 성능, 동기화 용이 |
| **대안** | Realm | 더 비싼 라이선스, 동기화 복잡 |
| **대안** | Firebase Firestore | 오프라인 지원 제한, 농촌 지역 신호 문제 |

**expo-sqlite v2 API 선택:**
```typescript
// useSQLiteContext 훅 패턴 사용
const db = useSQLiteContext();
await db.execAsync('INSERT INTO crops (...) VALUES (...);');
```

### Zustand (상태 관리)
- **Redux Toolkit 대비:** 번들 크기 80% 감소 (4KB vs 40KB)
- **단순성:** 농장 앱의 상태 복잡도 낮음
- **TypeScript 지원:** 우수

### React Navigation 6.x
- **표준 라이브러리:** React Native 커뮤니티 표준
- **성능:** 화면 전환 < 300ms
- **유연성:** 탭, 드로어, 스택 조합 가능

### 차트 라이브러리: react-native-chart-kit
- **경량:** 번들 크기 작음
- **오프라인:** 네트워크 불필요
- **지원:** 원형 차트, 막대 차트, 라인 차트

### UI 컴포넌트: react-native-paper
- **Material Design 3:** 일관된 디자인 언어
- **접근성:** 기본 지원
- **한글 폰트:** 나눔고딕 지원

---

## 디렉토리 구조

```
farm-log-app/
├── app/                           # Expo Router (라우팅)
│   ├── (tabs)/                   # 탭 네비게이션
│   │   ├── home.tsx              # 홈 화면 (작물 목록, 최근 활동)
│   │   ├── records.tsx           # 기록 탭 (작업, 비용, 수확)
│   │   ├── reports.tsx           # 리포트 탭 (차트, 통계)
│   │   └── settings.tsx          # 설정 탭
│   ├── crops/                     # 작물 관리 화면
│   │   ├── [id].tsx              # 작물 상세 보기
│   │   ├── create.tsx            # 작물 생성
│   │   └── edit.tsx              # 작물 수정
│   ├── tasks/                     # 작업 기록 화면
│   │   ├── create.tsx            # 작업 기록 입력
│   │   ├── [id].tsx              # 작업 상세 보기
│   │   └── photo-capture.tsx     # 사진 촬영 화면
│   ├── expenses/                  # 비용 기록 화면
│   │   ├── create.tsx            # 비용 입력
│   │   └── list.tsx              # 비용 목록
│   ├── harvests/                  # 수확 기록 화면
│   │   ├── create.tsx            # 수확 입력
│   │   └── [id].tsx              # 수확 상세
│   ├── reports/                   # 리포트 생성
│   │   ├── monthly.tsx           # 월별 리포트
│   │   ├── quarterly.tsx         # 분기별 리포트
│   │   └── [period].tsx          # 기간별 상세
│   ├── _layout.tsx               # 루트 레이아웃
│   └── +html.ts                  # HTML 진입점
├── components/                    # 재사용 가능한 컴포넌트
│   ├── ui/                        # 기본 UI 컴포넌트
│   │   ├── Button.tsx            # 공통 버튼
│   │   ├── TextInput.tsx         # 입력 필드
│   │   ├── Card.tsx              # 카드 레이아웃
│   │   ├── Modal.tsx             # 모달 다이얼로그
│   │   ├── DatePicker.tsx        # 날짜 선택기
│   │   ├── TimePicker.tsx        # 시간 선택기
│   │   └── SegmentedControl.tsx  # 탭 컨트롤
│   ├── forms/                     # 폼 컴포넌트
│   │   ├── CropForm.tsx          # 작물 폼
│   │   ├── TaskForm.tsx          # 작업 폼
│   │   ├── ExpenseForm.tsx       # 비용 폼
│   │   └── HarvestForm.tsx       # 수확 폼
│   ├── charts/                    # 차트 컴포넌트
│   │   ├── PieChart.tsx          # 비용 항목 원형 차트
│   │   ├── BarChart.tsx          # 월별 수익 막대 차트
│   │   └── RevenueChart.tsx      # 수익률 차트
│   ├── lists/                     # 목록 컴포넌트
│   │   ├── CropList.tsx          # 작물 목록
│   │   ├── TaskList.tsx          # 작업 목록
│   │   ├── ExpenseList.tsx       # 비용 목록
│   │   └── HarvestList.tsx       # 수확 목록
│   └── common/                    # 공통 컴포넌트
│       ├── Header.tsx            # 화면 헤더
│       ├── EmptyState.tsx        # 빈 상태 표시
│       └── LoadingSpinner.tsx    # 로딩 표시
├── lib/                           # 유틸리티 및 헬퍼
│   ├── db/                        # 데이터베이스 관련
│   │   ├── schema.ts             # SQLite 스키마 정의
│   │   ├── init.ts               # DB 초기화
│   │   └── migrations.ts         # 마이그레이션
│   ├── services/                  # 비즈니스 로직 서비스
│   │   ├── cropService.ts        # 작물 CRUD
│   │   ├── taskService.ts        # 작업 CRUD
│   │   ├── expenseService.ts     # 비용 CRUD
│   │   ├── harvestService.ts     # 수확 CRUD
│   │   ├── reportService.ts      # 리포트 생성
│   │   ├── syncService.ts        # 동기화 로직
│   │   └── calculationService.ts # 계산 로직 (수익률, 총액)
│   ├── utils/                     # 유틸리티 함수
│   │   ├── dateUtils.ts          # 날짜 처리
│   │   ├── currencyUtils.ts      # 통화 포맷
│   │   ├── locationUtils.ts      # GPS 관련
│   │   ├── imageUtils.ts         # 이미지 처리
│   │   ├── pdfUtils.ts           # PDF 생성
│   │   └── validation.ts         # 입력 검증
│   ├── hooks/                     # 커스텀 훅
│   │   ├── useDatabase.ts        # DB 접근
│   │   ├── useCrops.ts           # 작물 상태
│   │   ├── useTasks.ts           # 작업 상태
│   │   ├── useExpenses.ts        # 비용 상태
│   │   ├── useHarvests.ts        # 수확 상태
│   │   ├── useLocation.ts        # GPS 위치
│   │   ├── useCamera.ts          # 카메라
│   │   ├── useReport.ts          # 리포트 생성
│   │   └── useSync.ts            # 동기화 상태
│   ├── store/                     # Zustand 스토어
│   │   ├── cropStore.ts          # 작물 상태 관리
│   │   ├── uiStore.ts            # UI 상태 (언어, 테마)
│   │   └── syncStore.ts          # 동기화 상태
│   ├── constants/                 # 상수
│   │   ├── taskTypes.ts          # 작업 유형
│   │   ├── expenseTypes.ts       # 비용 유형
│   │   ├── units.ts              # 수확 단위
│   │   └── saleChannels.ts       # 판매 경로
│   ├── types/                     # TypeScript 타입
│   │   ├── crop.ts               # Crop 타입
│   │   ├── task.ts               # Task 타입
│   │   ├── expense.ts            # Expense 타입
│   │   ├── harvest.ts            # Harvest 타입
│   │   ├── report.ts             # Report 타입
│   │   └── common.ts             # 공통 타입
│   └── api/                       # API 클라이언트 (v1.2+)
│       ├── client.ts             # API 클라이언트
│       └── endpoints.ts          # 엔드포인트 정의
├── assets/                        # 정적 자산
│   ├── images/                    # 이미지
│   │   ├── logo.png              # 앱 로고
│   │   ├── onboarding/           # 온보딩 이미지
│   │   └── icons/                # 커스텀 아이콘
│   ├── fonts/                     # 폰트
│   │   └── NanumGothic.ttf       # 나눔고딕
│   └── localization/              # i18n (향후)
│       └── ko.json               # 한국어 번역
├── __tests__/                     # 테스트
│   ├── unit/                      # 단위 테스트
│   │   ├── cropService.test.ts
│   │   ├── reportService.test.ts
│   │   └── calculationService.test.ts
│   ├── integration/               # 통합 테스트
│   │   ├── database.test.ts
│   │   ├── sync.test.ts
│   │   └── screenshots.test.ts
│   └── fixtures/                  # 테스트 데이터
│       └── mockData.ts
├── app.json                       # Expo 설정
├── app.config.ts                  # Expo 설정 (동적)
├── expo-env.d.ts                  # Expo 타입 정의
├── tsconfig.json                  # TypeScript 설정
├── package.json                   # npm 의존성
├── eas.json                       # EAS Build 설정
├── .env.example                   # 환경 변수 템플릿
└── docs/
    ├── PRD.md                     # 제품 요구사항 (기존)
    ├── ROADMAP.md                 # 이 파일
    ├── ARCHITECTURE.md            # 상세 아키텍처
    └── DATABASE_SCHEMA.md         # DB 상세 스키마
```

---

## 데이터베이스 스키마

### 설계 원칙
- **ACID 준수:** 트랜잭션으로 데이터 무결성 보장
- **정규화:** 제3정규형 (3NF) 적용
- **타임스탬프:** 모든 레코드에 `createdAt`, `updatedAt` 포함
- **동기화 추적:** `syncStatus` 필드로 오프라인 변경 추적

### 1. crops 테이블 (작물 마스터)
```sql
CREATE TABLE IF NOT EXISTS crops (
  id TEXT PRIMARY KEY,                    -- UUID
  name TEXT NOT NULL UNIQUE,              -- 작물명 (예: 배추, 벼)
  plantingDate TEXT,                      -- ISO 8601 형식 (YYYY-MM-DD)
  expectedHarvestDate TEXT,               -- 예상 수확 날짜
  area REAL DEFAULT 0,                    -- 재배 면적 (헥타르)
  variety TEXT,                           -- 품종 (선택)
  notes TEXT,                             -- 메모
  createdAt TEXT NOT NULL,                -- ISO 8601 타임스탬프
  updatedAt TEXT NOT NULL,
  syncStatus TEXT DEFAULT 'local',        -- local, pending, synced
  UNIQUE(name, plantingDate)              -- 같은 작물 여러 해 구분
);

-- 인덱스
CREATE INDEX idx_crops_syncStatus ON crops(syncStatus);
CREATE INDEX idx_crops_plantingDate ON crops(plantingDate);
```

### 2. tasks 테이블 (작업 기록)
```sql
CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  cropId TEXT NOT NULL,
  taskType TEXT NOT NULL,                 -- 파종, 시비, 살포, 제초, 수확, 기타
  taskDate TEXT NOT NULL,                 -- ISO 8601 (작업 수행 날짜)
  taskTime TEXT,                          -- HH:MM 형식 (선택)
  location TEXT,                          -- GPS: "latitude,longitude"
  photoPath TEXT,                         -- 로컬 파일 경로 (Expo FileSystem)
  notes TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  syncStatus TEXT DEFAULT 'local',
  FOREIGN KEY (cropId) REFERENCES crops(id) ON DELETE CASCADE,
  CHECK (length(location) = 0 OR location LIKE '%,%')  -- GPS 형식 검증
);

-- 인덱스
CREATE INDEX idx_tasks_cropId ON tasks(cropId);
CREATE INDEX idx_tasks_taskDate ON tasks(taskDate);
CREATE INDEX idx_tasks_syncStatus ON tasks(syncStatus);
```

### 3. expenses 테이블 (비용 기록)
```sql
CREATE TABLE IF NOT EXISTS expenses (
  id TEXT PRIMARY KEY,
  taskId TEXT,                            -- 특정 작업 연결 (선택)
  cropId TEXT NOT NULL,
  expenseType TEXT NOT NULL,              -- 자재비, 인건비, 유류비, 기타
  itemName TEXT,                          -- 예: 비료A, 농약B
  amount REAL NOT NULL,                   -- 금액 (원)
  quantity REAL,                          -- 수량
  unit TEXT,                              -- kg, L, 시간, 상자 등
  expenseDate TEXT NOT NULL,              -- ISO 8601
  notes TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  syncStatus TEXT DEFAULT 'local',
  FOREIGN KEY (taskId) REFERENCES tasks(id) ON DELETE SET NULL,
  FOREIGN KEY (cropId) REFERENCES crops(id) ON DELETE CASCADE,
  CHECK (amount > 0)
);

-- 인덱스
CREATE INDEX idx_expenses_cropId ON expenses(cropId);
CREATE INDEX idx_expenses_taskId ON expenses(taskId);
CREATE INDEX idx_expenses_expenseDate ON expenses(expenseDate);
CREATE INDEX idx_expenses_expenseType ON expenses(expenseType);
```

### 4. harvests 테이블 (수확 기록)
```sql
CREATE TABLE IF NOT EXISTS harvests (
  id TEXT PRIMARY KEY,
  cropId TEXT NOT NULL,
  harvestDate TEXT NOT NULL,              -- ISO 8601
  location TEXT,                          -- GPS
  quantity REAL NOT NULL,                 -- 수확량
  unit TEXT NOT NULL,                     -- kg, 개, 대, 상자 등
  unitPrice REAL,                         -- 단가 (원/단위)
  estimatedRevenue REAL,                  -- 예상 판매액 (quantity * unitPrice)
  actualRevenue REAL,                     -- 실제 판매액 (사후 입력)
  saleChannel TEXT,                       -- 직거래, 도매시장, 가공, 기타
  notes TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  syncStatus TEXT DEFAULT 'local',
  FOREIGN KEY (cropId) REFERENCES crops(id) ON DELETE CASCADE,
  CHECK (quantity > 0),
  CHECK (unitPrice IS NULL OR unitPrice >= 0),
  CHECK (actualRevenue IS NULL OR actualRevenue >= 0)
);

-- 인덱스
CREATE INDEX idx_harvests_cropId ON harvests(cropId);
CREATE INDEX idx_harvests_harvestDate ON harvests(harvestDate);
CREATE INDEX idx_harvests_syncStatus ON harvests(syncStatus);
```

### 5. syncQueue 테이블 (동기화 대기열)
```sql
CREATE TABLE IF NOT EXISTS syncQueue (
  id TEXT PRIMARY KEY,
  entityType TEXT NOT NULL,               -- tasks, expenses, harvests, crops
  entityId TEXT NOT NULL,                 -- 대상 엔티티 ID
  operation TEXT NOT NULL,                -- insert, update, delete
  payload TEXT NOT NULL,                  -- JSON 직렬화
  createdAt TEXT NOT NULL,
  attemptedAt TEXT,
  retryCount INTEGER DEFAULT 0,
  error TEXT,
  UNIQUE(entityType, entityId, operation, createdAt)
);

-- 인덱스
CREATE INDEX idx_syncQueue_createdAt ON syncQueue(createdAt);
CREATE INDEX idx_syncQueue_retryCount ON syncQueue(retryCount);
```

### 6. settings 테이블 (사용자 설정)
```sql
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,                   -- 설정 키
  value TEXT NOT NULL,                    -- JSON 또는 문자열 값
  updatedAt TEXT NOT NULL,
  
  CHECK (key IN (
    'language',                 -- ko, en
    'currency',                 -- KRW, USD
    'defaultCropUnit',          -- kg, 개, 상자
    'harvestUnit',              -- kg, 개, 대, 상자
    'theme',                    -- light, dark, auto
    'autoBackupEnabled',        -- true, false
    'lastBackupDate'            -- ISO 8601
  ))
);

-- 기본값 설정
INSERT OR IGNORE INTO settings VALUES
  ('language', '"ko"', datetime('now')),
  ('currency', '"KRW"', datetime('now')),
  ('defaultCropUnit', '"kg"', datetime('now')),
  ('theme', '"light"', datetime('now')),
  ('autoBackupEnabled', 'true', datetime('now'));
```

### 7. weatherCache 테이블 (기상 데이터 캐시, v1.2+)
```sql
CREATE TABLE IF NOT EXISTS weatherCache (
  id TEXT PRIMARY KEY,
  cropId TEXT,
  date TEXT NOT NULL,                     -- ISO 8601
  temperature REAL,                       -- 섭씨
  humidity REAL,                          -- %
  precipitation REAL,                     -- mm
  windSpeed REAL,                         -- m/s
  weatherCondition TEXT,                  -- 맑음, 흐림, 비, 눈 등
  cachedAt TEXT NOT NULL,
  FOREIGN KEY (cropId) REFERENCES crops(id) ON DELETE CASCADE
);

CREATE INDEX idx_weatherCache_date ON weatherCache(date);
```

### 데이터 관계도
```
┌─────────────────────────────────────────────────────────────┐
│                         crops (1)                           │
│  (작물 마스터: 배추, 벼, 상추 등)                             │
└────────────┬──────────────────────────────────────┬─────────┘
             │                                      │
       ┌─────▼─────┐                        ┌──────▼──────┐
       │  tasks (N) │                        │ expenses(N) │
       │ (작업기록) │                         │ (비용기록)  │
       └─────┬─────┘                        └──────┬──────┘
             │                                    │
             └────────────────┬───────────────────┘
                              │
                    ┌─────────▼────────────┐
                    │  harvests (N)        │
                    │  (수확 기록)         │
                    └──────────────────────┘

설명:
- crops (1) --< (N) tasks       : 한 작물에 여러 작업
- crops (1) --< (N) expenses    : 한 작물에 여러 비용 (작업별 또는 독립)
- crops (1) --< (N) harvests    : 한 작물에 여러 수확 기록
- tasks (1) --< (N) expenses    : 한 작업에 여러 비용 항목
```

### 계산 쿼리 예시
```typescript
// 작물별 총 비용 계산
SELECT 
  c.id, 
  c.name, 
  SUM(e.amount) as totalExpense
FROM crops c
LEFT JOIN expenses e ON c.id = e.cropId
WHERE c.id = ?
GROUP BY c.id;

// 작물별 총 수익 계산
SELECT 
  c.id, 
  c.name, 
  COALESCE(SUM(h.actualRevenue), SUM(h.estimatedRevenue)) as totalRevenue
FROM crops c
LEFT JOIN harvests h ON c.id = h.cropId
GROUP BY c.id;

// 기간별 (월별) 수익률
SELECT 
  strftime('%Y-%m', e.expenseDate) as month,
  SUM(e.amount) as expenses,
  COALESCE(SUM(h.actualRevenue), SUM(h.estimatedRevenue)) as revenue,
  ROUND(
    (COALESCE(SUM(h.actualRevenue), SUM(h.estimatedRevenue)) - SUM(e.amount)) * 100.0 /
    COALESCE(SUM(h.actualRevenue), SUM(h.estimatedRevenue)),
    2
  ) as profitMargin
FROM expenses e
LEFT JOIN harvests h ON strftime('%Y-%m', e.expenseDate) = strftime('%Y-%m', h.harvestDate)
WHERE e.cropId = ?
GROUP BY month
ORDER BY month;
```

---

## 스크린 및 네비게이션

### 네비게이션 구조 (React Navigation 6.x)

```
┌──────────────────────────────────────────────────────────────┐
│                   Root Stack Navigator                        │
│  (Splash/Onboarding → Authenticated Tabs)                     │
└──────────────────────────────────────────────────────────────┘
                          │
                ┌─────────┴──────────┐
                │                    │
        ┌───────▼────────┐    ┌──────▼──────────┐
        │  Onboarding    │    │  Bottom Tabs    │
        │  (v1.0: Skip)  │    │  Navigator      │
        └────────────────┘    └──────┬──────────┘
                                     │
                ┌────────────────────┼────────────────────┐
                │                    │                    │
         ┌──────▼──────┐      ┌──────▼──────┐      ┌──────▼──────┐
         │   Home Tab   │      │ Records Tab  │      │ Reports Tab │
         │  (HomeScreen)       │(RecordsScreen)     │(ReportsScreen)
         └──────┬───────┘      └──────┬──────┘      └──────┬──────┘
                │                     │                     │
         ┌──────▼──────┐      ┌──────▼──────┐      ┌──────▼──────┐
         │ Crop List   │      │Task/Expense │      │Monthly Report│
         │ Recent Items│      │Harvest Form │      │Quarterly     │
         └─────────────┘      │List Views   │      │Annual        │
                              └─────────────┘      └──────────────┘
                              
        ┌──────▼──────┐
        │ Settings Tab │
        │(SettingsScreen)
        └──────┬───────┘
               │
        ┌──────▼──────┐
        │Language/Theme│
        │Backup/Export │
        └──────────────┘
```

### 주요 스크린 상세

#### 1. Home Screen (`app/(tabs)/home.tsx`)
**목적:** 농장 상황 한눈에 보기, 빠른 작업 추가

**레이아웃:**
```
┌─────────────────────────────────┐
│  Header: "우리 농장 2026-06"    │
├─────────────────────────────────┤
│  [ Quick Stats ]                 │
│  ├─ 작물 수: 3개                │
│  ├─ 이번 달 비용: 580,000원     │
│  └─ 동기화 상태: ✓ 최신         │
├─────────────────────────────────┤
│  [ Active Crops ]                │
│  ├─ [배추] 파종: 2026-04-01     │
│  │  └─ 최근 작업: 시비 (4일전) │
│  ├─ [벼] 파종: 2026-03-15      │
│  │  └─ 최근 작업: 살포 (1일전) │
│  └─ [상추] 파종: 2026-05-01    │
│     └─ 수확 예정: 10일 남음     │
├─────────────────────────────────┤
│  [ Recent Activities ]           │
│  ├─ 벼 시비 비용 기록 (어제)    │
│  ├─ 배추 수확 기록 (3일전)      │
│  └─ 상추 사진 촬영 (1주전)     │
├─────────────────────────────────┤
│  [ 빠른 작업 버튼 ]              │
│  [사진촬영] [작업기록] [수확]    │
└─────────────────────────────────┘
```

**기능:**
- 작물 목록 (작물명, 파종일, 상태 뱃지)
- 최근 활동 피드 (작업, 비용, 수확 역순)
- 빠른 작업 버튼 3개 (탐색 없이 바로 입력)
- 동기화 상태 표시

**데이터 소스:**
```typescript
// 최근 활동 (지난 7일)
SELECT * FROM (
  SELECT 'task' as type, taskDate as date, notes, 'task' from tasks
  WHERE cropId IN (SELECT id FROM crops)
  AND taskDate >= date('now', '-7 days')
  UNION
  SELECT 'expense', expenseDate, itemName, 'expense'
  FROM expenses
  WHERE expenseDate >= date('now', '-7 days')
  UNION
  SELECT 'harvest', harvestDate, notes, 'harvest'
  FROM harvests
  WHERE harvestDate >= date('now', '-7 days')
)
ORDER BY date DESC LIMIT 10;
```

#### 2. Records Tab (`app/(tabs)/records.tsx`)
**목적:** 작업, 비용, 수확 기록 입력 및 조회

**레이아웃 (Segmented Control로 3개 섹션):**
```
┌─────────────────────────────────┐
│  [작업] [비용] [수확]             │ ← 탭 전환
├─────────────────────────────────┤
│  [+ 새 작업]  [필터]  [정렬▼]    │
├─────────────────────────────────┤
│  Tasks List:                     │
│  ├─ 배추 / 파종 / 2026-04-01   │
│  │  위치: 경기 용인 GPS ✓        │
│  │  사진: 1개 첨부              │
│  ├─ 벼 / 시비 / 2026-05-10     │
│  │  비용 추가하기 →             │
│  └─ ...                        │
├─────────────────────────────────┤
│  [작업 상세 보기 모달]            │
│  ├─ 작물: 배추 ▼               │
│  ├─ 작업 유형: 파종 ▼            │
│  ├─ 날짜: 2026-04-01 ▼         │
│  ├─ 시간: 09:30                │
│  ├─ 위치: [GPS 자동] [수정]    │
│  ├─ 사진: [촬영하기] [갤러리] │
│  └─ 메모: ________________      │
└─────────────────────────────────┘
```

**세 가지 기록 유형별 폼:**

**a) 작업 기록 폼**
- 작물 (드롭다운: 활성 작물만)
- 작업 유형 (파종, 시비, 살포, 제초, 수확, 기타)
- 날짜 (기본값: 오늘)
- 시간 (선택)
- GPS 위치 (자동 수집, 수정 가능)
- 사진 (촬영 또는 갤러리 선택)
- 메모 (선택)

**b) 비용 기록 폼**
- 작물 (드롭다운)
- 작업 (선택, 없으면 독립)
- 비용 유형 (자재비, 인건비, 유류비, 기타)
- 품목명 (텍스트)
- 금액 (숫자, 한국원화)
- 수량 (선택)
- 단위 (kg, L, 시간, 상자 등)
- 날짜 (기본값: 오늘)
- 메모

**c) 수확 기록 폼**
- 작물 (드롭다운)
- 수확 날짜 (기본값: 오늘)
- GPS 위치 (자동)
- 수확량 (숫자)
- 단위 (kg, 개, 대, 상자 등) → 단위 변환 로직
- 단가 (선택)
- 예상 판매액 (자동 계산: 수량 × 단가)
- 실제 판매액 (사후 입력, 선택)
- 판매 경로 (직거래, 도매시장, 가공, 기타)
- 메모

#### 3. Reports Tab (`app/(tabs)/reports.tsx`)
**목적:** 수익 분석 리포트 생성 및 시각화

**레이아웃:**
```
┌─────────────────────────────────┐
│  [월별] [분기별] [연년]           │ ← 기간 선택
├─────────────────────────────────┤
│  [ 2026년 6월 ]  [◀ ▶]          │ ← 기간 네비게이션
├─────────────────────────────────┤
│  Summary Statistics:             │
│  ├─ 작물별 요약                 │
│  │  [배추]                      │
│  │  └─ 수익: 2,500,000 / 비용: 180,000
│  │     수익률: 92.8%           │
│  │  [벼]                        │
│  │  └─ 수익: 3,200,000 / 비용: 420,000
│  │     수익률: 86.9%           │
│  │  [상추]                      │
│  │  └─ 수익: 1,800,000 / 비용: 150,000
│  │     수익률: 91.7%           │
│  ├─ 합계                        │
│  │  총 수익: 7,500,000원        │
│  │  총 비용: 750,000원          │
│  │  순익: 6,750,000원           │
│  │  평균 수익률: 90.1%         │
├─────────────────────────────────┤
│  [ 비용 항목별 분석 ]             │
│  원형 차트:                      │
│  ├─ 자재비 (비료, 농약): 45%    │
│  ├─ 인건비: 35%                │
│  ├─ 유류비: 15%                │
│  └─ 기타: 5%                   │
├─────────────────────────────────┤
│  [ 월별 수익 추이 ]              │
│  막대 차트:                      │
│  ├─ 4월: 1,800,000             │
│  ├─ 5월: 2,500,000             │
│  └─ 6월: 3,200,000             │
├─────────────────────────────────┤
│  [ 작물별 수익률 비교 ]          │
│  라인 차트:                      │
│  ├─ 배추: 92.8%                │
│  ├─ 벼: 86.9%                  │
│  └─ 상추: 91.7%                │
├─────────────────────────────────┤
│  [ PDF 내보내기 ]                │
│  [PDF 저장] [이메일 공유]        │
└─────────────────────────────────┘
```

**기능:**
- 기간별 (월, 분기, 연년) 리포트 생성
- 작물별 요약 통계 테이블
- 원형 차트: 비용 항목별 비율
- 막대 차트: 월별 수익
- 라인 차트: 작물별 수익률
- PDF 내보내기 (정부 지원금 서류용)
- 이메일 공유 (향후)

#### 4. Settings Tab (`app/(tabs)/settings.tsx`)
**목적:** 앱 설정 및 데이터 관리

**레이아웃:**
```
┌─────────────────────────────────┐
│  [ 기본 설정 ]                   │
│  ├─ 언어: 한국어 ▼              │
│  ├─ 통화: KRW (원) ▼            │
│  ├─ 기본 단위: kg ▼             │
│  └─ 테마: 라이트 ▼              │
├─────────────────────────────────┤
│  [ 데이터 관리 ]                 │
│  ├─ 로컬 백업                   │
│  │  └─ [JSON 내보내기]          │
│  │     마지막 백업: 2026-06-02  │
│  ├─ 클라우드 동기화 (v1.1+)    │
│  │  └─ [동기화 설정]            │
│  │     상태: 동기화 완료        │
│  └─ 데이터 초기화               │
│     └─ [모든 데이터 삭제]       │
│        ⚠️ 되돌릴 수 없습니다    │
├─────────────────────────────────┤
│  [ 정보 ]                        │
│  ├─ 앱 버전: 1.0.0              │
│  ├─ 빌드 번호: 2026.06.001      │
│  ├─ 개인정보 처리방침           │
│  └─ 이용약관                    │
├─────────────────────────────────┤
│  [ 고객 지원 ]                   │
│  ├─ 피드백 보내기               │
│  ├─ 버그 리포트                 │
│  └─ FAQ                         │
└─────────────────────────────────┘
```

---

## 컴포넌트 아키텍처

### 컴포넌트 계층도

```
App (RootNavigator)
│
├─ Layout (_layout.tsx)
│  ├─ Navigation Stack
│  │  ├─ Tabs (Home, Records, Reports, Settings)
│  │  │  ├─ HomeScreen
│  │  │  │  ├─ QuickStats (UI Component)
│  │  │  │  ├─ CropList (List Component)
│  │  │  │  ├─ RecentActivityFeed
│  │  │  │  └─ QuickActionButtons
│  │  │  │
│  │  │  ├─ RecordsScreen
│  │  │  │  ├─ SegmentedControl (Tasks/Expenses/Harvests)
│  │  │  │  ├─ TaskForm (Form Component)
│  │  │  │  ├─ TaskList (List Component)
│  │  │  │  ├─ ExpenseForm
│  │  │  │  ├─ ExpenseList
│  │  │  │  ├─ HarvestForm
│  │  │  │  ├─ HarvestList
│  │  │  │  └─ PhotoCapture (Camera Component)
│  │  │  │
│  │  │  ├─ ReportsScreen
│  │  │  │  ├─ PeriodSelector (Month/Quarter/Year)
│  │  │  │  ├─ SummaryStats
│  │  │  │  ├─ PieChart (expense breakdown)
│  │  │  │  ├─ BarChart (monthly revenue)
│  │  │  │  ├─ LineChart (crop comparison)
│  │  │  │  └─ ExportPDF
│  │  │  │
│  │  │  └─ SettingsScreen
│  │  │     ├─ SettingItem
│  │  │     ├─ LanguageSelector
│  │  │     ├─ ThemeSelector
│  │  │     ├─ BackupManager
│  │  │     └─ DataExporter
│  │  │
│  │  └─ Stack Screens (DetailViews)
│  │     ├─ CropDetailScreen
│  │     ├─ TaskDetailScreen
│  │     ├─ ExpenseDetailScreen
│  │     ├─ HarvestDetailScreen
│  │     └─ ReportDetailScreen
│  │
│  └─ Shared Components
│     ├─ Header
│     ├─ Button
│     ├─ TextInput
│     ├─ Card
│     ├─ Modal
│     ├─ DatePicker
│     ├─ TimePicker
│     ├─ Spinner
│     └─ EmptyState
```

### 핵심 컴포넌트 설명

#### UI 컴포넌트 (재사용 가능)
```typescript
// Button.tsx - 공통 버튼
type ButtonProps = {
  variant: 'primary' | 'secondary' | 'danger';
  size: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  onPress: () => void;
  children: string;
};

// Card.tsx - 정보 카드
type CardProps = {
  title?: string;
  children: React.ReactNode;
  onPress?: () => void;
  padding?: number;
  borderRadius?: number;
};

// TextInput.tsx - 입력 필드
type TextInputProps = {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  required?: boolean;
  keyboardType?: 'default' | 'numeric' | 'email-address';
};

// DatePicker.tsx - 날짜 선택
type DatePickerProps = {
  label?: string;
  value: Date | null;
  onChange: (date: Date) => void;
  minimumDate?: Date;
  maximumDate?: Date;
};
```

#### 폼 컴포넌트 (도메인 특화)
```typescript
// TaskForm.tsx - 작업 기록 폼
type TaskFormProps = {
  cropId: string;
  initialData?: Task;
  onSubmit: (data: TaskInput) => void;
  loading?: boolean;
};

// ExpenseForm.tsx - 비용 기록 폼
type ExpenseFormProps = {
  cropId: string;
  taskId?: string;
  initialData?: Expense;
  onSubmit: (data: ExpenseInput) => void;
};

// HarvestForm.tsx - 수확 기록 폼
type HarvestFormProps = {
  cropId: string;
  initialData?: Harvest;
  onSubmit: (data: HarvestInput) => void;
};
```

#### 차트 컴포넌트
```typescript
// PieChart.tsx - 비용 항목 분석
type PieChartProps = {
  data: { label: string; value: number; color: string }[];
  title?: string;
  width?: number;
  height?: number;
};

// BarChart.tsx - 월별 수익
type BarChartProps = {
  data: { label: string; value: number }[];
  title?: string;
  valueLabel?: string;
};

// LineChart.tsx - 수익률 추이
type LineChartProps = {
  data: { label: string; value: number }[];
  title?: string;
  yAxisLabel?: string;
};
```

---

## Sprint 계획

### Sprint 0: 프로젝트 초기화 (1주)

**목표:** Expo 프로젝트 기본 설정 및 개발 환경 구성

**태스크:**
1. `npx create-expo-app farm-log-app` 프로젝트 생성
2. TypeScript 설정
   - `tsconfig.json` 생성
   - 엄격 모드 활성화
3. 필수 라이브러리 설치
   ```bash
   npm install expo-router expo-sqlite
   npm install react-navigation @react-navigation/native @react-navigation/bottom-tabs
   npm install zustand react-native-paper
   npm install expo-image-picker expo-location expo-camera
   npm install react-native-chart-kit
   npm install react-native-svg
   npm install @types/react-native @types/react @types/node
   npm install --save-dev jest @testing-library/react-native @testing-library/jest-native
   npm install --save-dev typescript@latest
   ```
4. 프로젝트 구조 생성 (디렉토리)
5. Git 저장소 초기화
6. `app.json` 및 `eas.json` 설정
7. GitHub Actions CI/CD 설정 (선택)

**검증 기준:**
- ✓ 프로젝트 시작 시간 < 3초
- ✓ TypeScript 컴파일 오류 0
- ✓ 기본 홈 화면 렌더링 성공

**산출물:**
- 초기화된 프로젝트
- 의존성 설치 완료 (`package-lock.json`)
- 개발 환경 가이드 문서

---

### Sprint 1: SQLite 초기화 + 스키마 생성 (2주)

**목표:** 데이터베이스 초기화 및 CRUD 기본 함수 구현

**태스크:**

#### 1.1 SQLite 초기화 (lib/db/init.ts)
```typescript
import * as SQLite from 'expo-sqlite';

export async function initializeDatabase() {
  const db = await SQLite.openDatabaseAsync('farm-log.db');
  
  // 테이블 생성 (PRD의 스키마 적용)
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS crops (...);
    CREATE TABLE IF NOT EXISTS tasks (...);
    CREATE TABLE IF NOT EXISTS expenses (...);
    CREATE TABLE IF NOT EXISTS harvests (...);
    CREATE TABLE IF NOT EXISTS syncQueue (...);
    CREATE TABLE IF NOT EXISTS settings (...);
  `);
  
  return db;
}
```

#### 1.2 타입 정의 (lib/types/)
- `crop.ts`: Crop 인터페이스
- `task.ts`: Task 인터페이스
- `expense.ts`: Expense 인터페이스
- `harvest.ts`: Harvest 인터페이스
- `common.ts`: SyncStatus, Timestamp 등

#### 1.3 기본 서비스 구현 (lib/services/)
```typescript
// cropService.ts
export class CropService {
  async createCrop(crop: CropInput): Promise<Crop>
  async readCrop(id: string): Promise<Crop | null>
  async readAllCrops(): Promise<Crop[]>
  async updateCrop(id: string, updates: Partial<Crop>): Promise<Crop>
  async deleteCrop(id: string): Promise<void>
}

// 동일 패턴으로 taskService, expenseService, harvestService 구현
```

#### 1.4 커스텀 훅 (lib/hooks/)
```typescript
// useDatabase.ts - DB 컨텍스트
export function useDatabase() {
  const db = useSQLiteContext();
  return db;
}

// useCrops.ts - 작물 데이터 관리
export function useCrops() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(false);
  
  const loadCrops = useCallback(async () => {
    const data = await cropService.readAllCrops();
    setCrops(data);
  }, []);
  
  return { crops, loading, loadCrops };
}
```

#### 1.5 단위 테스트 (__tests__/unit/)
- `cropService.test.ts`: CRUD 기본 테스트
- `calculationService.test.ts`: 수익 계산 로직
- 테스트 커버리지: 80% 이상

**검증 기준:**
- ✓ 데이터베이스 생성 확인
- ✓ 모든 테이블 존재 확인
- ✓ CRUD 기본 작업 성공
- ✓ 단위 테스트 모두 패스

**산출물:**
- `lib/db/schema.ts`: 스키마 정의
- `lib/db/init.ts`: 초기화 함수
- `lib/services/`: CRUD 서비스 클래스
- `lib/hooks/`: 커스텀 훅 구현
- `__tests__/unit/`: 단위 테스트

---

### Sprint 2: 작물(Crop) CRUD + 사진 첨부 (2주)

**목표:** 작물 관리 기능 완성, 사진 촬영 및 로컬 저장

**태스크:**

#### 2.1 작물 관리 화면 구현
- **CropListScreen** (`app/(tabs)/home.tsx`)
  - 작물 목록 표시 (카드 형태)
  - 작물 추가 버튼
  - 작물 선택 시 상세 화면 이동
  
- **CropCreateScreen** (`app/crops/create.tsx`)
  - 작물명 입력
  - 파종 날짜 선택
  - 예상 수확 날짜 선택
  - 재배 면적 입력
  - 메모 입력
  - 저장 버튼

- **CropEditScreen** (`app/crops/edit.tsx`)
  - 기존 정보 수정
  - 삭제 기능

#### 2.2 사진 촬영 기능 (PhotoCapture 컴포넌트)
```typescript
// components/forms/PhotoCapture.tsx
type PhotoCaptureProps = {
  onPhotoSelected: (photoUri: string) => void;
  onLocationSelected?: (gps: string) => void;
};

// Expo.ImagePicker 또는 Expo.Camera 사용
// GPS 자동 수집 (Expo.Location)
```

#### 2.3 GPS 자동 수집 (useLocation 훅)
```typescript
// lib/hooks/useLocation.ts
export function useLocation() {
  const [location, setLocation] = useState<string | null>(null);
  
  useEffect(() => {
    requestLocationPermission();
    getCurrentLocation();
  }, []);
  
  const getCurrentLocation = async () => {
    const loc = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });
    const gps = `${loc.coords.latitude},${loc.coords.longitude}`;
    setLocation(gps);
  };
  
  return { location, getCurrentLocation };
}
```

#### 2.4 이미지 저장 (FileSystem)
```typescript
// lib/utils/imageUtils.ts
export async function savePhotoLocally(photoUri: string): Promise<string> {
  const filename = `photo_${Date.now()}.jpg`;
  const destinationUri = `${FileSystem.documentDirectory}photos/${filename}`;
  
  await FileSystem.copyAsync({
    from: photoUri,
    to: destinationUri,
  });
  
  return destinationUri;
}
```

#### 2.5 네비게이션 연결
- 작물 생성 → 사진 촬영 → 저장

#### 2.6 UI 컴포넌트 개선
- 작물 카드 (이름, 파종일, 상태)
- 사진 선택 모달
- 날짜 선택기

**검증 기준:**
- ✓ 작물 5개 이상 입력 및 저장
- ✓ 사진 촬영 후 로컬 저장 성공
- ✓ GPS 정확도 20m 이내 (가능한 경우)
- ✓ 사진 로드 < 1초

**산출물:**
- `app/(tabs)/home.tsx`: 작물 목록 화면
- `app/crops/create.tsx`: 작물 생성 화면
- `app/crops/edit.tsx`: 작물 수정 화면
- `components/forms/PhotoCapture.tsx`: 사진 촬영 컴포넌트
- `lib/hooks/useLocation.ts`: GPS 훅
- `lib/utils/imageUtils.ts`: 이미지 처리

---

### Sprint 3: 작업/비용 기록 + 수확 입력 (2주)

**목표:** 농장 활동 기록 기능 완성

**태스크:**

#### 3.1 작업 기록 기능 (TaskForm)
- **TaskForm** 컴포넌트
  - 작물 선택
  - 작업 유형 (파종, 시비, 살포, 제초, 수확, 기타)
  - 작업 날짜 및 시간
  - GPS 자동 수집
  - 사진 첨부
  - 메모
  - 저장/수정/삭제

- **TaskList** 컴포넌트
  - 작물별 작업 목록
  - 날짜순 정렬
  - 필터링 (작업 유형)

#### 3.2 비용 기록 기능 (ExpenseForm)
```typescript
// Type: 자재비, 인건비, 유류비, 기타
// Fields: 품목명, 금액, 수량, 단위, 날짜, 메모
// 작업과 연결 (선택)
```

- **ExpenseForm** 컴포넌트
  - 작물 선택
  - 작업 선택 (선택)
  - 비용 유형
  - 품목명
  - 금액 입력 (통화 포맷)
  - 수량 및 단위
  - 날짜
  - 메모

- **ExpenseList** 컴포넌트
  - 비용 목록 (작물별, 날짜순)
  - 합계 계산 및 표시

#### 3.3 수확 기록 기능 (HarvestForm)
```typescript
// 수확량, 판매가, 단위 변환
// 예상 판매액 자동 계산 (수량 × 단가)
// 실제 판매액 사후 입력
```

- **HarvestForm** 컴포넌트
  - 작물 선택
  - 수확 날짜
  - GPS 자동 수집
  - 수확량 입력
  - 단위 선택 (kg, 개, 대, 상자 등)
  - 단가 입력 (선택)
  - 예상 판매액 (자동 계산)
  - 실제 판매액 (사후 입력)
  - 판매 경로

- **HarvestList** 컴포넌트
  - 수확 기록 목록
  - 예상/실제 판매액 비교

#### 3.4 계산 로직 (calculationService.ts)
```typescript
export class CalculationService {
  // 수익 계산
  calculateRevenue(quantity: number, unitPrice: number): number
  
  // 비용 합계
  calculateTotalExpense(cropId: string, startDate?: string, endDate?: string): number
  
  // 순익 계산
  calculateProfit(revenue: number, expense: number): number
  
  // 수익률 계산
  calculateProfitMargin(revenue: number, expense: number): number
}
```

#### 3.5 통합 테스트
- 작물 생성 → 작업 기록 → 비용 기록 → 수확 기록 흐름
- 30건 이상 데이터 입력 테스트

**검증 기준:**
- ✓ 작업 10건 이상 입력 및 저장
- ✓ 비용 15건 이상 입력 및 합계 계산 정확
- ✓ 수확 5건 이상 입력 및 수익 계산 정확
- ✓ 계산 오류 0%

**산출물:**
- `app/tasks/create.tsx`: 작업 기록 화면
- `app/expenses/create.tsx`: 비용 기록 화면
- `app/harvests/create.tsx`: 수확 기록 화면
- `components/forms/TaskForm.tsx`, `ExpenseForm.tsx`, `HarvestForm.tsx`
- `lib/services/calculationService.ts`: 계산 로직
- `__tests__/integration/`: 통합 테스트

---

### Sprint 4: 리포트 생성 + 차트 시각화 (2주)

**목표:** 수익률 리포트 및 PDF 내보내기 완성

**태스크:**

#### 4.1 리포트 생성 로직 (reportService.ts)
```typescript
export class ReportService {
  // 기간별 (월, 분기, 연년) 리포트 생성
  generateMonthlyReport(cropId?: string, month: string): Report
  generateQuarterlyReport(cropId?: string, quarter: string): Report
  generateAnnualReport(cropId?: string): Report
  
  // 작물별 통계
  getCropSummary(cropId: string, startDate: string, endDate: string): CropSummary
  
  // 비용 항목별 분석
  getExpenseBreakdown(cropId?: string): ExpenseBreakdown[]
}

type Report = {
  period: string;
  crops: CropSummary[];
  totalRevenue: number;
  totalExpense: number;
  totalProfit: number;
  avgProfitMargin: number;
};

type CropSummary = {
  cropId: string;
  cropName: string;
  revenue: number;
  expense: number;
  profit: number;
  profitMargin: number;
};
```

#### 4.2 ReportsScreen 구현
- **기간 선택** (월, 분기, 연년)
- **요약 통계** 표시
  - 작물별 수익, 비용, 순익, 수익률
  - 합계
- **차트 시각화**
  - 원형 차트: 비용 항목별 비율
  - 막대 차트: 월별 수익
  - 라인 차트: 작물별 수익률

#### 4.3 차트 컴포넌트 (react-native-chart-kit)
```typescript
// components/charts/PieChart.tsx
// 비용 항목별 분석: 자재비 45%, 인건비 35%, 유류비 15%, 기타 5%

// components/charts/BarChart.tsx
// 월별 수익 추이: 4월 1.8M, 5월 2.5M, 6월 3.2M

// components/charts/LineChart.tsx
// 작물별 수익률: 배추 92.8%, 벼 86.9%, 상추 91.7%
```

#### 4.4 PDF 내보내기 (react-native-pdf-lib)
```typescript
// lib/utils/pdfUtils.ts
export async function generateReportPDF(report: Report): Promise<string> {
  const pdf = new PDFDocument();
  
  // 제목
  pdf.text(`농장 기록 리포트 - ${report.period}`, { fontSize: 20 });
  
  // 요약 통계 테이블
  // 작물별 정보
  pdf.addPage()
    .text('작물별 분석', { fontSize: 16 });
  // ... 테이블 추가
  
  // 차트 (이미지로 저장)
  pdf.addPage()
    .image(chartImageUri, 50, 100, { width: 500 });
  
  const pdfPath = await pdf.finalize();
  return pdfPath;
}
```

#### 4.5 리포트 상세 화면
- 기간별 네비게이션 (◀ ▶)
- 차트 확대 보기 (모달)
- PDF 다운로드 / 이메일 공유 버튼

**검증 기준:**
- ✓ 리포트 생성 시간 < 5초
- ✓ 차트 정확도 99.9%
- ✓ PDF 생성 및 저장 성공
- ✓ 계산 오류 0%

**산출물:**
- `app/(tabs)/reports.tsx`: 리포트 화면
- `lib/services/reportService.ts`: 리포트 생성 로직
- `components/charts/`: 차트 컴포넌트
- `lib/utils/pdfUtils.ts`: PDF 생성 함수
- `__tests__/unit/reportService.test.ts`: 리포트 테스트

---

### Sprint 5: 테스트 + QA (2주)

**목표:** MVP 완성도 99% 이상, 베타 테스트 준비

**태스크:**

#### 5.1 단위 테스트 완성 (80% 커버리지)
```bash
# 테스트 실행
npm test -- --coverage

# 목표
# ✓ cropService: 100%
# ✓ taskService: 100%
# ✓ expenseService: 100%
# ✓ harvestService: 100%
# ✓ reportService: 95%+
# ✓ calculationService: 100%
# ✓ imageUtils: 85%+
# ✓ dateUtils: 90%+
```

#### 5.2 통합 테스트
- 엔드-투-엔드 사용자 시나리오
  - 작물 생성 → 작업/비용/수확 기록 → 리포트 생성
  - 다양한 브라우저/디바이스에서 테스트
  
#### 5.3 성능 테스트
- 앱 시작 시간 < 3초 확인
- 사진 로드 < 1초
- 리포트 생성 < 5초
- DB 쿼리 < 500ms

#### 5.4 UI/UX 검증
- 화면 전환 스ム스
- 버튼/입력 필드 반응성
- 오류 메시지 명확성
- 오프라인 작동 확인

#### 5.5 보안 검증
- SQLite 데이터 암호화 (선택, v1.1+)
- 민감 정보 (판매가, 수입) 안전 저장
- 로컬 파일 권한 검증

#### 5.6 버그 수정 및 최적화
- 크래시 리포트 분석
- 성능 병목 개선
- UI 미세 조정

#### 5.7 문서화
- **USER_GUIDE.md**: 사용 설명서
- **CHANGELOG.md**: 변경 이력
- **DEVELOPER_GUIDE.md**: 개발자 가이드 (향후 기여자용)

#### 5.8 베타 테스트 준비
- **테스터 모집:** 3-5명 농장주
- **테스트 가이드:** 체크리스트 제공
- **피드백 수집:** 구글 폼 또는 이메일
- **버그 추적:** GitHub Issues

**검증 기준:**
- ✓ 단위 테스트 80% 이상 커버리지
- ✓ 크래시 발생 0건
- ✓ 성능 목표 모두 달성
- ✓ 베타 테스터 피드백 NPS 50 이상

**산출물:**
- `__tests__/`: 완성된 테스트 스위트
- `docs/USER_GUIDE.md`: 사용 설명서
- `docs/CHANGELOG.md`: 변경 이력
- 베타 테스트 가이드

---

## 기술적 결정사항

### 1. expo-sqlite v2 vs Firebase Firestore

**선택:** expo-sqlite v2

| 기준 | expo-sqlite | Firestore |
|------|------------|-----------|
| **오프라인 지원** | 완벽 (네이티브 SQLite) | 제한적 (offline persistence) |
| **농촌 신호** | 완전 오프라인 작동 | 신호 필요 |
| **초기 동기화** | 단순 (로컬 QA 필요) | Firebase 의존 |
| **비용** | 무료 | 무료 (초기), 스케일 시 비용 |
| **학습곡선** | SQL 지식 필요 | JSON 모델, 쿼리 복잡 |
| **선택 이유** | MVP 단계에서 농촌 신호 문제 해결 |  |

**마이그레이션 경로:** v1.1에서 Firebase 추가 가능
```typescript
// v1.1+: 하이브리드 접근
const localDb = useSQLiteContext();
const cloudDb = initFirebase();

// 오프라인: localDb만 사용
// 온라인: 양쪽 동기화
```

### 2. Zustand vs Redux Toolkit

**선택:** Zustand

| 기준 | Zustand | Redux Toolkit |
|------|---------|--------------|
| **번들 크기** | 4KB | 40KB |
| **보일러플레이트** | 최소 | 많음 |
| **DevTools** | 지원 | 우수 |
| **성능** | 우수 | 동일 |
| **복잡한 상태** | 단순한 앱에 최적 | 엔터프라이즈급 |
| **선택 이유** | MVP 단계에서 상태 단순, 번들 크기 중요 |  |

**사용 예시:**
```typescript
// store/cropStore.ts
import create from 'zustand';

type CropStore = {
  crops: Crop[];
  setCrops: (crops: Crop[]) => void;
  addCrop: (crop: Crop) => void;
  removeCrop: (id: string) => void;
};

export const useCropStore = create<CropStore>((set) => ({
  crops: [],
  setCrops: (crops) => set({ crops }),
  addCrop: (crop) => set((state) => ({ crops: [...state.crops, crop] })),
  removeCrop: (id) => set((state) => ({
    crops: state.crops.filter((c) => c.id !== id),
  })),
}));
```

### 3. React Navigation 6.x 구조

**선택:** Bottom Tabs + Stack Navigator

```typescript
// app/_layout.tsx
export default function RootLayout() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" component={TabsLayout} />
        <Stack.Group screenOptions={{ presentation: 'modal' }}>
          <Stack.Screen name="crops/create" component={CropCreateScreen} />
          <Stack.Screen name="crops/[id]" component={CropDetailScreen} />
        </Stack.Group>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// app/(tabs)/_layout.tsx
export default function TabsLayout() {
  return (
    <Tabs.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#007AFF',
      }}
    >
      <Tabs.Screen name="home" component={HomeScreen} />
      <Tabs.Screen name="records" component={RecordsScreen} />
      <Tabs.Screen name="reports" component={ReportsScreen} />
      <Tabs.Screen name="settings" component={SettingsScreen} />
    </Tabs.Navigator>
  );
}
```

**이유:**
- 농장 앱의 주요 기능 4개: 홈, 기록, 리포트, 설정
- 빠른 전환 가능
- 스택 네비게이터로 상세 화면 모달로 표시

### 4. 이미지 저장 전략

**선택:** 로컬 FileSystem + 경로 DB 저장

```typescript
// 안티패턴: Blob을 SQLite에 직접 저장
// → 데이터베이스 크기 폭발적 증가

// 패턴: 파일 경로만 저장
const photoUri = 'file:///data/user/0/.../photo_12345.jpg';
await db.runAsync(
  'INSERT INTO tasks (photoPath) VALUES (?)',
  [photoUri]
);

// 이미지 로드
const img = await Image.resolveAssetSource(photoUri);
```

**이유:**
- 이미지 파일은 Blob 저장 × → FileSystem 저장 ✓
- DB는 메타데이터만 (경로, 타임스탬프)
- 오프라인 환경에서 용량 절약

### 5. 동기화 전략 (v1.1+)

**선택:** Last-Write-Wins (LWW) + 로컬 우선

```typescript
// 동기화 흐름
1. 오프라인: 로컬 데이터만 변경, syncStatus='local'
2. 온라인 감지: syncQueue에서 pending 항목 조회
3. 배치 동기화: /api/sync로 일괄 전송
4. 충돌 해결: updatedAt 기준 최신 값 우선
5. 완료: syncStatus='synced'

// syncQueue 엔트리
{
  entityType: 'tasks',
  entityId: 'task-123',
  operation: 'update',
  payload: { taskDate: '2026-06-03', notes: '...' },
  createdAt: '2026-06-03T10:30:00Z'
}
```

**이유:**
- 로컬 우선: 오프라인 시에도 작동
- 배치 동기화: 네트워크 대역폭 절약
- LWW: 간단하고 결정론적 (Lamport clock 불필요)

---

## 마일스톤 및 검증 기준

### MVP 완성 기준 (Sprint 5 종료)

#### 기능 검증
- [ ] 작물 CRUD: 5개 이상 입력 및 저장
- [ ] 사진 촬영: GPS 메타데이터 자동 수집
- [ ] 작업 기록: 10건 이상 입력, 필터링 가능
- [ ] 비용 기록: 15건 이상 입력, 합계 자동 계산
- [ ] 수확 기록: 5건 이상 입력, 수익 자동 계산
- [ ] 리포트 생성: 월/분기/연년 리포트, PDF 내보내기
- [ ] 오프라인 작동: 네트워크 끊김 후 로컬 저장 100% 성공

#### 성능 검증
- [ ] 앱 시작 시간: < 3초
- [ ] 사진 로드: < 1초
- [ ] 리포트 생성: < 5초
- [ ] DB 쿼리: < 500ms
- [ ] 부드러운 스크롤: 60 FPS 유지

#### 안정성 검증
- [ ] 크래시 발생: 0건 (베타 기간)
- [ ] 데이터 손실: 0건
- [ ] 계산 오류: 0%

#### 테스트 커버리지
- [ ] 단위 테스트: 80% 이상
- [ ] 통합 테스트: 주요 사용 사례 커버
- [ ] 베타 테스터 NPS: 50 이상

#### 문서화
- [ ] 사용 설명서 완성
- [ ] 개발자 가이드 작성
- [ ] 변경 이력 기록

### Phase 2: v1.1 (3개월 후)

**추가 기능:**
- 날씨 데이터 통합 (기상청 API)
- 작물 사진 갤러리
- 접근성 개선 (VoiceOver, TalkBack)

### Phase 3: v1.2 (6개월 후)

**추가 기능:**
- 정부 지원금 서류 자동 생성
- 클라우드 동기화 (Firebase)
- 비용 분석 대시보드 (심화)

### Phase 4: v2.0 (12개월 후)

**추가 기능:**
- 커뮤니티 벤치마킹
- 웹 대시보드
- AI 병해 진단 (파일럿)

---

## 부록: 개발 환경 설정

### 필수 도구
```bash
# Node.js (16.0 이상)
node --version

# npm (8.0 이상)
npm --version

# Expo CLI
npm install -g expo-cli

# Watchman (macOS에서 권장)
brew install watchman
```

### 개발 시작
```bash
# 1. 프로젝트 생성
npx create-expo-app farm-log-app --template

# 2. 의존성 설치
cd farm-log-app
npm install

# 3. 개발 서버 시작
npm start

# 4. iOS 시뮬레이터 또는 Android 에뮬레이터에서 실행
# 프롬프트에서 'i' (iOS) 또는 'a' (Android) 입력
```

### 테스트 실행
```bash
# 단위 테스트
npm test -- --coverage

# 특정 파일만 테스트
npm test cropService.test.ts -- --watch
```

### 빌드 및 배포
```bash
# EAS 빌드 초기화
eas build:configure

# 개발 빌드 생성 (테스트용)
eas build --platform ios --profile preview
eas build --platform android --profile preview

# 프로덕션 빌드
eas build --platform ios --profile production
eas build --platform android --profile production

# App Store Connect 및 Google Play Console에 제출
eas submit --platform ios
eas submit --platform android
```

---

## 결론

이 아키텍처 및 로드맵은 **소규모 농장주를 위한 모바일 우선 솔루션**을 **6개월 내 MVP로 완성**하기 위해 설계되었습니다.

### 핵심 원칙
1. **오프라인 우선:** 농촌 신호 문제 해결
2. **단순성:** 복잡한 기능 제외, 필수 기능만 집중
3. **신뢰성:** 데이터 손실 0%, 계산 정확도 100%
4. **확장성:** v1.1, v1.2로 단계적 추가 기능

### 다음 단계
1. **Sprint 0 시작:** 프로젝트 초기화 (1주)
2. **스프린트 리뷰:** 매 2주 마다 검증
3. **베타 테스트:** Sprint 5 완료 후 실제 농장주 3-5명 모집
4. **피드백 수집:** NPS, 사용성, 버그 리포트 수집
5. **App Store 출시:** MVP 완성 후 4주 내 심사 제출

---

**문서 버전:** 1.0  
**작성일:** 2026-06-03  
**다음 검토:** Sprint 0 완료 후
