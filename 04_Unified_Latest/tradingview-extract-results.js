// ═══════════════════════════════════════════════════════════════════════════
//                  TradingView 백테스트 결과 자동 추출 스크립트
// ═══════════════════════════════════════════════════════════════════════════
// 사용법:
// 1. TradingView에서 백테스트 실행
// 2. F12 → Console 열기
// 3. 이 코드 전체 복사 → 붙여넣기 → Enter
// 4. 결과가 자동으로 클립보드에 복사됨!
// ═══════════════════════════════════════════════════════════════════════════

(function () {
    console.log('🚀 백테스트 결과 추출 시작...');

    // 결과 추출 함수
    function extractBacktestResults() {
        const results = {};

        // Strategy Tester 패널 찾기
        const strategyPanel = document.querySelector('[data-name="backtesting-content-wrapper"]');
        if (!strategyPanel) {
            console.error('❌ Strategy Tester 패널을 찾을 수 없습니다. 백테스트를 먼저 실행하세요.');
            return null;
        }

        // 모든 지표 추출
        const metrics = strategyPanel.querySelectorAll('[data-name]');

        metrics.forEach(metric => {
            const name = metric.getAttribute('data-name');
            const value = metric.textContent.trim();
            if (name && value) {
                results[name] = value;
            }
        });

        // 대체 방법: 테이블에서 직접 추출
        if (Object.keys(results).length === 0) {
            const rows = strategyPanel.querySelectorAll('tr');
            rows.forEach(row => {
                const cells = row.querySelectorAll('td, th');
                if (cells.length >= 2) {
                    const key = cells[0].textContent.trim();
                    const value = cells[1].textContent.trim();
                    if (key && value) {
                        results[key] = value;
                    }
                }
            });
        }

        return results;
    }

    // 결과 추출
    const results = extractBacktestResults();

    if (results && Object.keys(results).length > 0) {
        // JSON 포맷팅
        const formatted = JSON.stringify(results, null, 2);

        // 클립보드에 복사
        navigator.clipboard.writeText(formatted).then(() => {
            console.log('✅ 백테스트 결과가 클립보드에 복사되었습니다!');
            console.log('📊 추출된 데이터:');
            console.log(formatted);

            // 파일로 저장 옵션
            const blob = new Blob([formatted], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `backtest_${Date.now()}.json`;

            console.log('💾 파일로 저장하려면 아래 링크 클릭:');
            console.log(a);

            // 자동 다운로드 (선택사항)
            // a.click();
        }).catch(err => {
            console.error('❌ 클립보드 복사 실패:', err);
            console.log('📋 결과를 수동으로 복사하세요:');
            console.log(formatted);
        });
    } else {
        console.error('❌ 백테스트 결과를 찾을 수 없습니다.');
    }
})();
