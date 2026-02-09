# TradingView 백테스트 자동화 가이드

## 🎯 3가지 방법

### 방법 1: DevTools Console (즉시 사용 ⭐⭐⭐⭐⭐)

**가장 빠르고 간단한 방법!**

#### 사용법:
1. TradingView에서 백테스트 실행
2. `F12` → Console 탭 열기
3. `tradingview-extract-results.js` 파일 내용 복사
4. Console에 붙여넣기 → Enter
5. 결과가 자동으로 클립보드에 복사됨!

#### 장점:
- 설정 불필요
- 즉시 사용 가능
- 안전 (TOS 위반 없음)

#### 단점:
- 매번 수동 실행 필요
- 한 번에 하나씩만 가능

---

### 방법 2: Playwright 자동화 (완전 자동화 ⭐⭐⭐⭐)

**여러 파라미터 조합을 자동으로 테스트!**

#### 설치:
```powershell
cd c:\Users\hanji\Documents\tools\tools\unified-alpha-v6
npm init -y
npm install playwright
npx playwright install chromium
```

#### 사용법:
```powershell
# 단일 테스트
node tradingview-automation.js ./unified-alpha-v6.pine ./results

# 배치 테스트 (스크립트 수정 필요)
# tradingview-automation.js 파일에서 scripts 배열 수정
```

#### 장점:
- 완전 자동화
- 여러 파라미터 조합 테스트 가능
- 결과 자동 저장

#### 단점:
- 초기 설정 필요 (30분)
- TradingView 로그인 필요
- UI 변경 시 스크립트 수정 필요

---

### 방법 3: Bookmarklet (중간 ⭐⭐⭐)

**북마크 클릭 한 번으로 결과 복사!**

#### 설정:
1. 브라우저 북마크바에 새 북마크 추가
2. 이름: "백테스트 복사"
3. URL에 아래 코드 붙여넣기:

```javascript
javascript:(function(){const r={};document.querySelectorAll('[data-name="backtesting-content-wrapper"] tr').forEach(row=>{const cells=row.querySelectorAll('td');if(cells.length>=2){r[cells[0].textContent.trim()]=cells[1].textContent.trim()}});navigator.clipboard.writeText(JSON.stringify(r,null,2));alert('결과 복사됨!')})();
```

#### 사용법:
1. TradingView에서 백테스트 실행
2. "백테스트 복사" 북마크 클릭
3. 결과가 클립보드에 복사됨!

---

## 📊 결과 포맷

모든 방법은 JSON 형식으로 결과를 반환합니다:

```json
{
  "순손익": "+0.60%",
  "수익지수": "1.059",
  "총 거래횟수": "46",
  "승률": "43.48%",
  "평균 손익": "1.30 USD",
  "최대 손실 거래": "237.00 USD",
  ...
}
```

---

## 🚀 추천 워크플로우

### 단기 (지금 바로):
1. **DevTools Console 스크립트 사용**
2. 백테스트 실행
3. F12 → Console → 스크립트 실행
4. 결과 복사 → 파일에 붙여넣기

### 중기 (여러 파라미터 테스트):
1. **Playwright 자동화 설정** (30분 투자)
2. 파라미터 조합 리스트 작성
3. 배치 실행
4. 결과 자동 수집 및 분석

---

## 📝 다음 단계

어떤 방법을 사용하시겠습니까?

1. **DevTools Console** - 지금 바로 테스트
2. **Playwright 자동화** - 완전 자동화 설정
3. **Bookmarklet** - 편리한 북마크 설정

선택하시면 상세 가이드를 제공하겠습니다!
