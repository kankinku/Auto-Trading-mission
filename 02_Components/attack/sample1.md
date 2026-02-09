```
//@version=5
indicator("Tail-Support MA Finder (EMA Sweep 1-step) - Dynamic OK", overlay=true, max_labels_count=500)

//====================
// Inputs
//====================
mode    = input.string("Support", "Mode", options=["Support", "Resistance", "Both"])

minLen  = input.int(5,   "Min Length", minval=1)
maxLen  = input.int(200, "Max Length", minval=2)

atrLen     = input.int(14, "ATR Length", minval=1)
zoneMult   = input.float(0.20, "MA Zone (ATR)", minval=0.0, step=0.01)

lookahead  = input.int(5, "Outcome Window (bars)", minval=1, maxval=50)
rewardMult = input.float(0.80, "Outcome Threshold (ATR)", minval=0.0, step=0.05)
cooldownBars = input.int(3, "Cooldown after event (bars)", minval=0, maxval=50)

plotBestMA   = input.bool(true, "Plot Best EMA")
plotEvents   = input.bool(true, "Plot Events on Best EMA")
showStatsTbl = input.bool(true, "Show Stats Table")

//====================
// Helpers
//====================
bodyLow  = math.min(open, close)
bodyHigh = math.max(open, close)
atr      = ta.atr(atrLen)

f_touch(_ma) =>
    (low <= _ma) and (high >= _ma)

f_supportEvent(_ma, _atr) =>
    isTailTouch = (low <= _ma) and (_ma <= bodyLow)
    isReject    = close > _ma
    isInZone    = math.abs(_ma - low) <= (zoneMult * _atr)
    isTailTouch and isReject and isInZone

f_resistEvent(_ma, _atr) =>
    isTailTouch = (bodyHigh <= _ma) and (_ma <= high)
    isReject    = close < _ma
    isInZone    = math.abs(_ma - high) <= (zoneMult * _atr)
    isTailTouch and isReject and isInZone

//====================
// Arrays sized by sweep range
//====================
rangeN = math.max(maxLen - minLen + 1, 1)

// EMA state per length (dynamic EMA)
var emaPrev  = array.new_float()

// Stats per length
var touchCnt = array.new_int()
var eventCnt = array.new_int()
var winCnt   = array.new_int()

// Cooldown + pending outcome per length
var cdLeft   = array.new_int()

var pendLeft  = array.new_int()
var pendEntry = array.new_float()
var pendAtr   = array.new_float()
var pendMaxH  = array.new_float()
var pendMinL  = array.new_float()
var pendDir   = array.new_int() // +1 support, -1 resistance

f_init(_n) =>
    array.clear(emaPrev)

    array.clear(touchCnt), array.clear(eventCnt), array.clear(winCnt)
    array.clear(cdLeft)

    array.clear(pendLeft), array.clear(pendEntry), array.clear(pendAtr), array.clear(pendMaxH), array.clear(pendMinL), array.clear(pendDir)

    for _ = 0 to _n - 1
        array.push(emaPrev, na)

        array.push(touchCnt, 0)
        array.push(eventCnt, 0)
        array.push(winCnt,   0)

        array.push(cdLeft,   0)

        array.push(pendLeft, 0)
        array.push(pendEntry, na)
        array.push(pendAtr,   na)
        array.push(pendMaxH,  na)
        array.push(pendMinL,  na)
        array.push(pendDir,   0)

// init/resize when minLen/maxLen changes
var int _prevMin = na
var int _prevMax = na
if barstate.isfirst or _prevMin != minLen or _prevMax != maxLen
    _prevMin := minLen
    _prevMax := maxLen
    f_init(rangeN)

//====================
// Main sweep loop (EMA를 직접 계산)
//====================
int   bestLen     = na
float bestVal     = na
float bestMAValue = na

for L = minLen to maxLen
    idx = L - minLen

    // ---- Dynamic EMA (no ta.ema) ----
    prev = array.get(emaPrev, idx)
    alpha = 2.0 / (L + 1.0)
    ema = na(prev) ? close : (prev + alpha * (close - prev))
    array.set(emaPrev, idx, ema)

    // Touch count
    if f_touch(ema)
        array.set(touchCnt, idx, array.get(touchCnt, idx) + 1)

    // Cooldown tick
    cd = array.get(cdLeft, idx)
    if cd > 0
        array.set(cdLeft, idx, cd - 1)

    // Pending outcome update
    pLeft = array.get(pendLeft, idx)
    if pLeft > 0
        array.set(pendMaxH, idx, math.max(array.get(pendMaxH, idx), high))
        array.set(pendMinL, idx, math.min(array.get(pendMinL, idx), low))

        pLeft2 = pLeft - 1
        array.set(pendLeft, idx, pLeft2)

        if pLeft2 == 0
            entry = array.get(pendEntry, idx)
            aEnt  = array.get(pendAtr,   idx)
            dir   = array.get(pendDir,   idx)

            thr = aEnt * rewardMult
            ok = false
            if dir == 1
                ok := (array.get(pendMaxH, idx) - entry) >= thr
            else if dir == -1
                ok := (entry - array.get(pendMinL, idx)) >= thr

            if ok
                array.set(winCnt, idx, array.get(winCnt, idx) + 1)

            // reset pending
            array.set(pendEntry, idx, na)
            array.set(pendAtr,   idx, na)
            array.set(pendMaxH,  idx, na)
            array.set(pendMinL,  idx, na)
            array.set(pendDir,   idx, 0)

    // Fire new event only if not cooling down and not pending
    canFire = (array.get(cdLeft, idx) == 0) and (array.get(pendLeft, idx) == 0)
    if canFire
        sEv = (mode == "Support" or mode == "Both") ? f_supportEvent(ema, atr) : false
        rEv = (mode == "Resistance" or mode == "Both") ? f_resistEvent(ema, atr) : false

        if sEv or rEv
            array.set(eventCnt, idx, array.get(eventCnt, idx) + 1)

            array.set(pendLeft,  idx, lookahead)
            array.set(pendEntry, idx, close)
            array.set(pendAtr,   idx, atr)
            array.set(pendMaxH,  idx, high)
            array.set(pendMinL,  idx, low)
            array.set(pendDir,   idx, sEv ? 1 : -1)

            array.set(cdLeft, idx, cooldownBars)

    // Score: wins/touches
    tC = array.get(touchCnt, idx)
    eC = array.get(eventCnt, idx)
    wC = array.get(winCnt,   idx)

    fS = (tC > 0) ? (eC / tC) : na
    wR = (eC > 0) ? (wC / eC) : na
    fN = (not na(fS) and not na(wR)) ? (fS * wR) : na

    if not na(fN)
        if na(bestVal) or fN > bestVal
            bestVal := fN
            bestLen := L
            bestMAValue := ema

//====================
// Plot
//====================
plot(plotBestMA and not na(bestLen) ? bestMAValue : na, title="Best EMA", linewidth=2)

bestSupport = (mode == "Support" or mode == "Both") and not na(bestLen) ? f_supportEvent(bestMAValue, atr) : false
bestResist  = (mode == "Resistance" or mode == "Both") and not na(bestLen) ? f_resistEvent(bestMAValue, atr) : false

plotshape(plotEvents and bestSupport, style=shape.triangleup,   location=location.belowbar, size=size.tiny, title="Support Event")
plotshape(plotEvents and bestResist,  style=shape.triangledown, location=location.abovebar, size=size.tiny, title="Resistance Event")

//====================
// Stats table (update-only)
//====================
var table t = table.new(position.top_right, 5, 2, border_width=1)

if showStatsTbl and barstate.islast
    table.cell(t, 0, 0, "BestLen")
    table.cell(t, 1, 0, "Wins/Touches")
    table.cell(t, 2, 0, "Events/Touches")
    table.cell(t, 3, 0, "WinRate")
    table.cell(t, 4, 0, "Touches")

    if not na(bestLen)
        bIdx     = bestLen - minLen
        bTouches = array.get(touchCnt, bIdx)
        bEvents  = array.get(eventCnt, bIdx)
        bWins    = array.get(winCnt,   bIdx)

        fS2 = (bTouches > 0) ? (bEvents / bTouches) : na
        wR2 = (bEvents  > 0) ? (bWins   / bEvents)  : na

        table.cell(t, 0, 1, str.tostring(bestLen))
        table.cell(t, 1, 1, str.tostring(bestVal, format.mintick))
        table.cell(t, 2, 1, str.tostring(fS2, format.mintick))
        table.cell(t, 3, 1, str.tostring(wR2, format.mintick))
        table.cell(t, 4, 1, str.tostring(bTouches))
    else
        table.cell(t, 0, 1, "na")
        table.cell(t, 1, 1, "na")
        table.cell(t, 2, 1, "na")
        table.cell(t, 3, 1, "na")
        table.cell(t, 4, 1, "na")
```

## 장점
1. 독창적인 알고리즘 설계
    minLen ~ maxLen 범위의 모든 EMA를 실시간으로 스윕하여 최적 길이를 자동 탐색
    ta.ema() 대신 직접 EMA를 구현하여 루프 내 동적 계산 가능
2. 정교한 이벤트 감지
pine
```
    f_supportEvent(_ma, _atr) =>
        isTailTouch = (low <= _ma) and (_ma <= bodyLow)  // 꼬리만 터치
        isReject    = close > _ma                         // 반등 확인
        isInZone    = math.abs(_ma - low) <= (zoneMult * _atr)  // ATR 기반 존
```
    캔들 **꼬리(wick)**가 MA를 터치하고 **몸통(body)**은 MA 위에서 마감하는 패턴 감지
    ATR 기반 동적 존 설정으로 변동성 적응
3. 성과 측정 시스템
    Pending Outcome: lookahead 바 이후 결과 추적
    Win Rate: rewardMult * ATR 이상 움직임 시 성공으로 판정
    Cooldown: 연속 신호 방지로 노이즈 감소
4. 점수 산출 공식
pine
```
fS = (tC > 0) ? (eC / tC) : na      // 이벤트 비율 = 이벤트 수 / 터치 수
wR = (eC > 0) ? (wC / eC) : na      // 승률 = 승리 수 / 이벤트 수
fN = fS * wR                         // 최종 점수
```
### 개선 권장 사항
1. 성능 이슈
pine
```
for L = minLen to maxLen  // 최대 196회 반복 (5~200)
매 바마다 최대 196개 EMA 계산 및 배열 연산
권장: maxLen을 100 이하로 제한하거나, 바 간격을 두어 계산
```
2. 점수 공식의 한계
pine
```
fN = fS * wR  // 이벤트 비율 × 승률
문제: 터치가 적은 EMA가 우연히 높은 점수를 받을 수 있음
권장: 최소 이벤트 수 조건 추가
pine
```
fN = (eC >= 5 and not na(fS) and not na(wR)) ? (fS * wR) : na
```

3. 미완료 Pending 처리
    마지막 lookahead 바의 pending 결과는 평가되지 않음
    권장: barstate.islast 시점에서 현재 pending 상태 표시
4. 통계 테이블 확장
    현재 Best EMA만 표시됨. Top 3 또는 히트맵 형태로 확장하면 유용

📊 코드 품질 평가
항목	점수	비고
아이디어	⭐⭐⭐⭐⭐	매우 독창적, 실용적
코드 구조	⭐⭐⭐⭐	함수 분리 잘됨
성능	⭐⭐⭐	루프 최적화 필요
확장성	⭐⭐⭐⭐	파라미터 다양
가독성	⭐⭐⭐⭐	주석 추가 권장
🎯 총평
우수한 퀀트 트레이딩 인디케이터입니다.

지지/저항 MA를 자동으로 찾아내는 아이디어가 훌륭하며, 백테스트 결과를 실시간으로 반영하는 적응형 시스템입니다. 다만 대량 루프 연산으로 인한 성능 부담과 통계적 유의성 검증 부재가 보완되면 더 완성도 높은 도구가 될 것입니다.

추가 질문이나 특정 부분에 대한 심층 분석이 필요하시면 말씀해 주세요!

