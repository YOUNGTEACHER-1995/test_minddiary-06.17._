import { useState } from 'react';

const EMOTIONS = [
  { id: 'happy', emoji: '😄', label: '기쁨' },
  { id: 'sad', emoji: '😢', label: '슬픔' },
  { id: 'angry', emoji: '😡', label: '화남' },
  { id: 'surprised', emoji: '😲', label: '놀람' },
  { id: 'excited', emoji: '🤩', label: '신남' },
  { id: 'anxious', emoji: '😰', label: '불안' },
  { id: 'tired', emoji: '😩', label: '피곤' },
  { id: 'proud', emoji: '😤', label: '뿌듯' },
  { id: 'lonely', emoji: '🥺', label: '외로움' },
  { id: 'relaxed', emoji: '😌', label: '편안' },
  { id: 'bored', emoji: '😑', label: '지루함' },
  { id: 'confused', emoji: '🤔', label: '혼란' },
  { id: 'scared', emoji: '😱', label: '무서움' },
  { id: 'grateful', emoji: '🥰', label: '감사함' },
  { id: 'guilty', emoji: '😓', label: '미안함' },
  { id: 'hopeful', emoji: '✨', label: '기대됨' },
  { id: 'frustrated', emoji: '😖', label: '답답함' },
  { id: 'shy', emoji: '😳', label: '부끄러움' },
  { id: 'annoyed', emoji: '😒', label: '짜증남' },
  { id: 'calm', emoji: '😇', label: '차분함' },
];

export default function DiaryForm({ onSubmit, isSubmitting }) {
  const [studentId, setStudentId] = useState('');
  const [name, setName] = useState('');
  const [selectedEmotion, setSelectedEmotion] = useState(null);
  const [diaryContent, setDiaryContent] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!studentId || !name || !selectedEmotion || !diaryContent.trim()) {
      alert('모든 항목을 입력해주세요!');
      return;
    }

    const emotionLabel = EMOTIONS.find(e => e.id === selectedEmotion)?.label;

    onSubmit({
      studentId,
      name,
      emotion: emotionLabel,
      content: diaryContent
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="studentId">학생 번호</label>
        <select 
          id="studentId" 
          className="select-field"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
        >
          <option value="">번호를 선택하세요</option>
          {[...Array(30)].map((_, i) => (
            <option key={i+1} value={`${i+1}번`}>{i+1}번</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="name">이름</label>
        <input 
          type="text" 
          id="name" 
          className="input-field" 
          placeholder="이름을 입력하세요"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label>오늘의 감정 (1개 선택)</label>
        <div className="emotions-grid">
          {EMOTIONS.map((emotion) => (
            <button
              key={emotion.id}
              type="button"
              className={`emotion-btn ${selectedEmotion === emotion.id ? 'selected' : ''}`}
              onClick={() => setSelectedEmotion(emotion.id)}
            >
              {emotion.emoji}
              <span>{emotion.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="diaryContent">오늘의 일기</label>
        <textarea 
          id="diaryContent" 
          className="textarea-field" 
          placeholder="오늘 어떤 일이 있었나요? 어떤 기분이 들었나요?"
          value={diaryContent}
          onChange={(e) => setDiaryContent(e.target.value)}
        ></textarea>
      </div>

      <button 
        type="submit" 
        className="submit-btn" 
        disabled={isSubmitting}
      >
        {isSubmitting ? <span className="loader"></span> : '선생님께 일기 보내기 💌'}
      </button>
    </form>
  );
}
