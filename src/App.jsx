import { useState } from 'react';
import DiaryForm from './components/DiaryForm';
import FeedbackModal from './components/FeedbackModal';

function App() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const handleSubmit = async (formData) => {
    setIsSubmitting(true);
    
    // GAS Web App URL이 배포되면 아래 주소를 교체해야 합니다.
    const GAS_URL = 'https://script.google.com/macros/s/AKfycby_REPLACE_WITH_YOUR_URL/exec';
    
    try {
      // Demo mode for when GAS URL is not real
      if (GAS_URL.includes('REPLACE_WITH_YOUR_URL')) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        setFeedback(`안녕 ${formData.name} 학생, 오늘 '${formData.emotion}' 감정을 느꼈구나. 일기를 읽어보니 선생님도 ${formData.name} 학생의 마음에 깊이 공감하게 되네. 항상 응원할게! 🌟`);
        setShowModal(true);
        setIsSubmitting(false);
        return;
      }

      const response = await fetch(GAS_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      
      if (result.success) {
        setFeedback(result.feedback);
        setShowModal(true);
      } else {
        alert('일기 제출 중 오류가 발생했습니다: ' + result.error);
      }
    } catch (error) {
      console.error('Submit Error:', error);
      alert('서버와 통신 중 문제가 발생했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setFeedback(null);
  };

  return (
    <div className="app-container">
      <div className="header">
        <h1>마음일기</h1>
        <p>오늘 하루, 나의 마음을 기록해보세요.</p>
      </div>

      <div className="glass-card">
        <DiaryForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
      </div>

      {showModal && (
        <FeedbackModal feedback={feedback} onClose={closeModal} />
      )}
    </div>
  );
}

export default App;
