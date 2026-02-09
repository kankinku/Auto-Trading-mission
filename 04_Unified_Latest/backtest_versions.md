# 백테스트 버전 리스트

## Phase 2A (기준선)
- shortMinRisk = 4
- SL = 2.0 ATR
- TP = 4.0 ATR
- Chandelier = 2.5 ATR
- Pyramiding = 0
- **결과**: PF 1.059, 승률 43.48%, +0.60%

---

## Phase 3B (현재 파일)
- Vol Targeting 제거
- Max Loss Per Trade = 100 USD (비활성화 가능)
- **변경**: useVolTargeting = false
- **백테스트 대기**

---

## Phase 3C (SL 축소)
- SL = 1.5 ATR (2.0 → 1.5)
- 나머지 Phase 2A 동일
- **목표**: 손실 감소, 승률 향상
- **리스크**: 잦은 손절

---

## Phase 3D (TP 축소)
- TP = 3.0 ATR (4.0 → 3.0)
- 나머지 Phase 2A 동일
- **목표**: TP 도달 빈도 증가
- **리스크**: 큰 하락 놓침

---

## Phase 3E (Chandelier 강화)
- Chandelier = 3.0 ATR (2.5 → 3.0)
- 나머지 Phase 2A 동일
- **목표**: 더 큰 여유, 큰 하락 포착
- **리스크**: 반등 시 손실 확대

---

## Phase 3F (shortMinRisk 완화)
- shortMinRisk = 3 (4 → 3)
- 나머지 Phase 2A 동일
- **목표**: 거래 기회 증가
- **리스크**: 승률 하락 (Phase 2B-2 실패 경험)

---

## Phase 3G (ADX 임계값 상향)
- ADX Threshold = 25 (20 → 25)
- 나머지 Phase 2A 동일
- **목표**: 더 강한 추세만 진입
- **리스크**: 거래 기회 감소

---

## Phase 3H (복합 최적화)
- SL = 1.8 ATR
- TP = 3.5 ATR
- Chandelier = 2.8 ATR
- **목표**: 균형잡힌 설정

---

## 백테스트 순서 추천

1. **Phase 3B** (현재) - Vol Targeting 제거
2. **Phase 3C** - SL 축소
3. **Phase 3D** - TP 축소
4. **Phase 3E** - Chandelier 강화
5. **Phase 3G** - ADX 강화
6. **Phase 3H** - 복합 최적화

**Phase 3F는 스킵** (Phase 2B-2에서 실패 경험)
