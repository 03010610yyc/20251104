

// 全域變數
let table;           // 用來儲存從 CSV 載入的資料表
let quizQuestions = []; // 儲存所有題目的陣列
let selectedQuestions = []; // 儲存本次測驗選出的 3 題
let currentQuestionIndex = 0; // 當前回答的題目編號 (0, 1, 2)
let score = 0;           // 測驗成績
let quizState = 'loading'; // 測驗狀態: 'loading', 'quiz', 'finished'
const NUM_QUESTIONS = 3;   // 設定出題數量

// 顏色設定
const COLOR_BACKGROUND = 240;
const COLOR_TEXT = 30;
const COLOR_BUTTON = [0, 150, 200];
const COLOR_HOVER = [0, 180, 230];
const COLOR_FEEDBACK = [200, 50, 50]; // 紅色用於回饋

/**
 * preload() - 在 setup() 之前載入外部檔案
 * 確保 CSV 檔案載入完成後才開始執行程式
 */
function preload() {
    // 載入 questions.csv 檔案，header: 包含標題行
    table = loadTable('questions.csv', 'csv', 'header');
}

/**
 * setup() - 初始化設定
 */
function setup() {
    createCanvas(800, 600);
    textAlign(CENTER, CENTER);
    textSize(20);

    // 處理載入的資料表，將每一列轉換成題目物件
    if (table.getRowCount() > 0) {
        for (let r = 0; r < table.getRowCount(); r++) {
            let row = table.getRow(r);
            quizQuestions.push({
                question: row.getString('Question'),
                options: {
                    A: row.getString('OptionA'),
                    B: row.getString('OptionB'),
                    C: row.getString('OptionC')
                },
                answer: row.getString('Answer')
            });
        }
        
        // 亂數選取題目
        if (quizQuestions.length >= NUM_QUESTIONS) {
            // 隨機打亂題庫，然後取出前 NUM_QUESTIONS 題
            shuffle(quizQuestions, true); 
            selectedQuestions = quizQuestions.slice(0, NUM_QUESTIONS);
            quizState = 'quiz'; // 進入測驗狀態
        } else {
            // 題庫不足
            quizState = 'error';
        }
    } else {
        quizState = 'error'; // CSV 檔案為空或載入失敗
    }
}

/**
 * draw() - 繪製畫面
 */
function draw() {
    background(COLOR_BACKGROUND);
    fill(COLOR_TEXT);
    
    if (quizState === 'loading') {
        textSize(36);
        text('載入中...', width / 2, height / 2);
    } else if (quizState === 'error') {
        textSize(24);
        fill(COLOR_FEEDBACK);
        text('錯誤：無法載入題庫或題庫數量不足！', width / 2, height / 2);
        text('請檢查 questions.csv 檔案。', width / 2, height / 2 + 40);
    } else if (quizState === 'quiz') {
        drawQuizScreen();
    } else if (quizState === 'finished') {
        drawResultScreen();
    }
}

/**
 * 繪製測驗畫面
 */
function drawQuizScreen() {
    if (currentQuestionIndex < NUM_QUESTIONS) {
        let q = selectedQuestions[currentQuestionIndex];
        
        // 顯示題號
        textSize(24);
        text(`第 ${currentQuestionIndex + 1} / ${NUM_QUESTIONS} 題`, width / 2, 50);

        // 顯示題目
        textSize(28);
        text(q.question, width / 2, 120);

        // 繪製選項按鈕 (A, B, C)
        let optionsKeys = Object.keys(q.options);
        for (let i = 0; i < optionsKeys.length; i++) {
            let optionKey = optionsKeys[i]; // 'A', 'B', 'C'
            let optionText = `${optionKey}. ${q.options[optionKey]}`;
            let buttonY = 250 + i * 80;
            let buttonX = width / 2;
            let buttonW = 600;
            let buttonH = 60;
            
            // 檢查滑鼠是否在按鈕上 (用於 hover 效果)
            let isHover = mouseX > buttonX - buttonW / 2 && 
                          mouseX < buttonX + buttonW / 2 &&
                          mouseY > buttonY - buttonH / 2 && 
                          mouseY < buttonY + buttonH / 2;

            // 繪製按鈕背景
            fill(isHover ? COLOR_HOVER : COLOR_BUTTON);
            rectMode(CENTER);
            rect(buttonX, buttonY, buttonW, buttonH, 10); // 圓角矩形

            // 繪製按鈕文字
            fill(255); // 白色文字
            textSize(20);
            text(optionText, buttonX, buttonY);
        }
    }
}

/**
 * 繪製結果畫面
 */
function drawResultScreen() {
    let percentage = (score / NUM_QUESTIONS) * 100;
    
    // 計算回饋用語
    let feedback;
    if (percentage === 100) {
        feedback = '🌟 完美！您是程式碼大師！';
    } else if (percentage >= 66) { // 2/3
        feedback = '👍 表現優異！觀念掌握良好。';
    } else if (percentage >= 33) { // 1/3
        feedback = '💡 表現不錯，再接再厲！';
    } else {
        feedback = '💪 別灰心，多加練習會更好！';
    }

    // 顯示成績與回饋
    textSize(48);
    fill(COLOR_TEXT);
    text('測驗結果', width / 2, 100);

    textSize(72);
    fill(COLOR_FEEDBACK);
    text(`${score} / ${NUM_QUESTIONS} 題`, width / 2, 220);
    
    textSize(36);
    fill(COLOR_TEXT);
    text(`正確率：${nfc(percentage, 1)}%`, width / 2, 320);

    textSize(30);
    fill(0, 100, 50); // 綠色系回饋
    text(feedback, width / 2, 450);
}

/**
 * mousePressed() - 處理滑鼠點擊事件
 */
function mousePressed() {
    if (quizState === 'quiz' && currentQuestionIndex < NUM_QUESTIONS) {
        let q = selectedQuestions[currentQuestionIndex];
        let optionsKeys = Object.keys(q.options);
        
        // 檢查哪個選項按鈕被點擊
        for (let i = 0; i < optionsKeys.length; i++) {
            let optionKey = optionsKeys[i];
            let buttonY = 250 + i * 80;
            let buttonX = width / 2;
            let buttonW = 600;
            let buttonH = 60;
            
            // 判斷點擊是否在按鈕區域內
            if (mouseX > buttonX - buttonW / 2 && 
                mouseX < buttonX + buttonW / 2 &&
                mouseY > buttonY - buttonH / 2 && 
                mouseY < buttonY + buttonH / 2) {
                
                // 檢查答案
                if (optionKey === q.answer) {
                    score++; // 答對，分數增加
                }
                
                // 進入下一題或結束測驗
                currentQuestionIndex++;
                if (currentQuestionIndex >= NUM_QUESTIONS) {
                    quizState = 'finished';
                }
                
                // 點擊後跳出迴圈，防止重複處理
                return;
            }
        }
    }
}