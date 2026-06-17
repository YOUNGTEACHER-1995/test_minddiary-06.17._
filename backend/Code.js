/**
 * 마음일기 Backend (Google Apps Script)
 * 
 * 1. 이 코드를 복사하여 Google Apps Script (script.google.com) 편집기에 붙여넣습니다.
 * 2. [프로젝트 설정] > [스크립트 속성] (스크립트 속성 추가) 에서 다음을 설정합니다:
 *    - 속성: GEMINI_API_KEY
 *    - 값: (발급받은 구글 Gemini API Key)
 * 3. [배포] > [새 배포] > [웹 앱]으로 배포합니다.
 *    - 실행 권한: 나
 *    - 액세스 권한이 있는 사용자: 모든 사용자
 * 4. 생성된 웹 앱 URL을 프론트엔드의 App.jsx 내 GAS_URL 에 붙여넣습니다.
 */

// CORS 및 POST 요청 처리
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var studentId = data.studentId;
    var name = data.name;
    var emotion = data.emotion;
    var content = data.content;
    
    // Gemini 분석 및 피드백 생성
    var analysisResult = analyzeWithGemini(studentId, name, emotion, content);
    
    // Google Sheets 기록
    saveToSheet(studentId, name, emotion, content, analysisResult);
    
    // React로 응답 (학생용 피드백만 전달)
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      feedback: analysisResult.studentFeedback
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// OPTIONS 요청 처리 (CORS preflight)
function doOptions(e) {
  var headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400"
  };
  return ContentService.createTextOutput("")
    .setMimeType(ContentService.MimeType.TEXT)
    .setHeaders(headers);
}

// Gemini API 호출 함수
function analyzeWithGemini(studentId, name, emotion, content) {
  var apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY가 스크립트 속성에 설정되지 않았습니다.");
  }
  
  var url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=" + apiKey;
  
  var prompt = `
다음은 ${name} 학생(${studentId})의 마음일기입니다.
오늘의 주요 감정: ${emotion}
일기 내용: "${content}"

당신은 학생의 마음을 이해하고 따뜻하게 보듬어주는 다정하고 전문적인 초등학교/중학교 선생님입니다.
아래의 항목들을 정확히 분석하여 JSON 형식으로만 응답해주세요. 마크다운(\`\`\`json)은 제외하세요.

{
  "keywords": "주요 감정 키워드 3가지 (예: 기대감, 친구관계, 불안)",
  "pattern": "감정 패턴 분석 결과 (1문장)",
  "potentialIssue": "잠재적 문제 파악 (없으면 '특이사항 없음')",
  "teacherSuggestion": "교사를 위한 지도 제안 및 코멘트",
  "studentFeedback": "학생에게 보여줄 따뜻한 선생님의 피드백 (2~3문장으로 다정하게, 이름 포함)"
}
`;

  var payload = {
    "contents": [{
      "parts": [{
        "text": prompt
      }]
    }],
    "generationConfig": {
      "temperature": 0.7,
      "responseMimeType": "application/json"
    }
  };
  
  var options = {
    "method": "post",
    "contentType": "application/json",
    "payload": JSON.stringify(payload)
  };
  
  var response = UrlFetchApp.fetch(url, options);
  var jsonResponse = JSON.parse(response.getContentText());
  
  var resultText = jsonResponse.candidates[0].content.parts[0].text;
  var parsedResult = JSON.parse(resultText);
  
  return parsedResult;
}

// Google Sheets 저장 로직
function saveToSheet(studentId, name, emotion, content, analysisResult) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheetName = studentId; // 예: "1번"
  var sheet = ss.getSheetByName(sheetName);
  
  // 시트가 없으면 생성 및 헤더 설정
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    var headers = [
      "타임스탬프", "이름", "선택 감정", "일기 내용", 
      "주요 감정 키워드", "감정 패턴", "잠재적 문제", 
      "교사 제안", "AI 생성 피드백(학생용)"
    ];
    sheet.appendRow(headers);
    sheet.getRange("A1:I1").setFontWeight("bold").setBackground("#f3f3f3");
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(4, 300); // 일기 내용 넓게
    sheet.setColumnWidth(8, 200); // 교사 제안 넓게
    sheet.setColumnWidth(9, 300); // 피드백 넓게
  }
  
  var timestamp = new Date();
  
  var rowData = [
    timestamp,
    name,
    emotion,
    content,
    analysisResult.keywords,
    analysisResult.pattern,
    analysisResult.potentialIssue,
    analysisResult.teacherSuggestion,
    analysisResult.studentFeedback
  ];
  
  sheet.appendRow(rowData);
}
