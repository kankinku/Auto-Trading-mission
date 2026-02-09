# 백테스트 파라미터 변경 가이드

현재 파일: `unified-alpha-v6-short-only.pine`

각 Phase를 테스트하려면 아래 파라미터만 변경하세요.

---

## Phase 2A (기준선) - 현재 최고 성능
```
shortMinRisk = 4
slShortATR = 2.0
tpShortATR = 4.0
chandelierK = 2.5
adxThresh = 20
useVolTargeting = false
```
**결과**: PF 1.059, 승률 43.48%, +0.60%

---

## Phase 3C (SL 축소)
```
slShortATR = 1.5  // 2.0 → 1.5
```
나머지 Phase 2A 동일

---

## Phase 3D (TP 축소)
```
tpShortATR = 3.0  // 4.0 → 3.0
```
나머지 Phase 2A 동일

---

## Phase 3E (Chandelier 강화)
```
chandelierK = 3.0  // 2.5 → 3.0
```
나머지 Phase 2A 동일

---

## Phase 3G (ADX 강화)
```
adxThresh = 25  // 20 → 25
```
나머지 Phase 2A 동일

---

## Phase 3H (복합 최적화)
```
slShortATR = 1.8
tpShortATR = 3.5
chandelierK = 2.8
```

---

## 백테스트 순서

1. Phase 2A (기준선 확인)
2. Phase 3C (SL 축소)
3. Phase 3D (TP 축소)
4. Phase 3E (Chandelier 강화)
5. Phase 3G (ADX 강화)
6. Phase 3H (복합 최적화)

각 테스트 후 결과를 알려주시면 다음 단계를 진행합니다.
