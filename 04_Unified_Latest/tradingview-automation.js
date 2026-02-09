/**
 * TradingView 백테스트 자동화 스크립트 (Playwright)
 * 
 * 설치:
 * npm install playwright
 * npx playwright install chromium
 * 
 * 사용법:
 * node tradingview-automation.js
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

// 설정
const CONFIG = {
    tradingviewEmail: 'YOUR_EMAIL@example.com',  // TradingView 이메일
    tradingviewPassword: 'YOUR_PASSWORD',         // TradingView 비밀번호
    headless: false,                              // false = 브라우저 보이기
    slowMo: 100,                                  // 동작 속도 (ms)
};

// 백테스트 실행 함수
async function runBacktest(scriptPath, outputPath) {
    console.log('🚀 백테스트 자동화 시작...');

    const browser = await chromium.launch({
        headless: CONFIG.headless,
        slowMo: CONFIG.slowMo,
    });

    const context = await browser.newContext({
        viewport: { width: 1920, height: 1080 },
    });

    const page = await context.newPage();

    try {
        // 1. TradingView 로그인
        console.log('📝 TradingView 로그인 중...');
        await page.goto('https://www.tradingview.com/chart/');
        await page.waitForTimeout(2000);

        // 로그인 버튼 클릭
        await page.click('button[aria-label="Open user menu"]');
        await page.waitForTimeout(1000);

        // 이메일/비밀번호 입력 (실제 셀렉터는 TradingView UI에 따라 조정 필요)
        // await page.fill('input[name="username"]', CONFIG.tradingviewEmail);
        // await page.fill('input[name="password"]', CONFIG.tradingviewPassword);
        // await page.click('button[type="submit"]');

        console.log('⚠️  수동 로그인이 필요합니다. 로그인 후 Enter를 누르세요...');
        await page.pause(); // 수동 로그인 대기

        // 2. Pine Editor 열기
        console.log('📝 Pine Editor 열기...');
        await page.click('button[data-name="open-pine-editor"]');
        await page.waitForTimeout(2000);

        // 3. 스크립트 로드
        console.log('📄 스크립트 로드 중...');
        const scriptContent = fs.readFileSync(scriptPath, 'utf-8');

        // Monaco Editor에 코드 입력
        await page.evaluate((code) => {
            // Monaco Editor API 사용
            const editor = monaco.editor.getModels()[0];
            if (editor) {
                editor.setValue(code);
            }
        }, scriptContent);

        await page.waitForTimeout(1000);

        // 4. 차트에 추가 (백테스트 실행)
        console.log('▶️  백테스트 실행 중...');
        await page.click('button[data-name="submit-script"]');
        await page.waitForTimeout(5000); // 백테스트 완료 대기

        // 5. 결과 추출
        console.log('📊 결과 추출 중...');
        const results = await page.evaluate(() => {
            const data = {};

            // Strategy Tester 패널에서 데이터 추출
            const panel = document.querySelector('[data-name="backtesting-content-wrapper"]');
            if (!panel) return null;

            // 모든 지표 추출
            const rows = panel.querySelectorAll('tr');
            rows.forEach(row => {
                const cells = row.querySelectorAll('td');
                if (cells.length >= 2) {
                    const key = cells[0].textContent.trim();
                    const value = cells[1].textContent.trim();
                    if (key && value) {
                        data[key] = value;
                    }
                }
            });

            return data;
        });

        if (results) {
            // 6. 결과 저장
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const filename = `backtest_${timestamp}.json`;
            const fullPath = path.join(outputPath, filename);

            fs.writeFileSync(fullPath, JSON.stringify(results, null, 2));
            console.log(`✅ 결과 저장 완료: ${fullPath}`);
            console.log('📊 결과:');
            console.log(JSON.stringify(results, null, 2));
        } else {
            console.error('❌ 결과를 추출할 수 없습니다.');
        }

    } catch (error) {
        console.error('❌ 오류 발생:', error);
    } finally {
        await browser.close();
        console.log('🏁 완료!');
    }
}

// 배치 테스트 함수
async function batchBacktest(scripts, outputPath) {
    console.log(`🔄 ${scripts.length}개 스크립트 배치 테스트 시작...`);

    for (let i = 0; i < scripts.length; i++) {
        console.log(`\n[${i + 1}/${scripts.length}] ${scripts[i]}`);
        await runBacktest(scripts[i], outputPath);

        // 다음 테스트 전 대기
        if (i < scripts.length - 1) {
            console.log('⏳ 5초 대기...');
            await new Promise(resolve => setTimeout(resolve, 5000));
        }
    }

    console.log('\n✅ 모든 배치 테스트 완료!');
}

// 실행
if (require.main === module) {
    const scriptPath = process.argv[2] || './unified-alpha-v6.pine';
    const outputPath = process.argv[3] || './backtest-results';

    // 출력 디렉토리 생성
    if (!fs.existsSync(outputPath)) {
        fs.mkdirSync(outputPath, { recursive: true });
    }

    // 단일 테스트
    runBacktest(scriptPath, outputPath);

    // 배치 테스트 예시 (주석 해제하여 사용)
    /*
    const scripts = [
        './v6-short-phase2a.pine',
        './v6-short-phase3c.pine',
        './v6-short-phase3d.pine',
    ];
    batchBacktest(scripts, outputPath);
    */
}

module.exports = { runBacktest, batchBacktest };
